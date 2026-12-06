import time
import uuid
import logging
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional

from backend.data_acquisition.engine.db_bridge import DatabaseBridge
from backend.data_acquisition.engine.normalizer import Normalizer
from backend.data_acquisition.engine.deduplicator import Deduplicator
from backend.data_acquisition.engine.availability import AvailabilityEngine
from backend.data_acquisition.sources.regional_housing_board import RegionalHousingBoardAdapter
from backend.data_acquisition.sources.open_syndicate import OpenSyndicateAdapter
from backend.data_acquisition.sources.ninety_nine_acres import NinetyNineAcresAdapter
from backend.data_acquisition.sources.magicbricks import MagicbricksAdapter
from backend.data_acquisition.sources.housing import HousingAdapter
from backend.data_acquisition.sources.nobroker import NoBrokerAdapter

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("Synchronizer")

class Synchronizer:
    def __init__(self, db_bridge: Optional[DatabaseBridge] = None):
        self.db = db_bridge or DatabaseBridge()
        self.adapters = {
            "src-housing-board": RegionalHousingBoardAdapter(),
            "src-partner-feed": OpenSyndicateAdapter(),
            "src-99acres": NinetyNineAcresAdapter(),
            "src-magicbricks": MagicbricksAdapter(),
            "src-housing": HousingAdapter(),
            "src-nobroker": NoBrokerAdapter(),
        }

    def inspect_all_sources(self) -> List[Dict[str, Any]]:
        results = []
        logger.info("Inspecting all 6 target property sources for permissions & robot policies...")
        for source_id, adapter in self.adapters.items():
            perm = adapter.inspect_permissions()
            results.append(perm)
            # Update database status
            self.db.update_source_permission(
                source_id=source_id,
                status=perm["status"],
                block_reason=perm.get("block_reason")
            )
            logger.info(f"Source: {adapter.name} -> Status: {perm['status']}")
        return results

    def sync_source(self, source_id: str, region_filter: Optional[str] = None) -> Dict[str, Any]:
        adapter = self.adapters.get(source_id)
        if not adapter:
            raise ValueError(f"Unknown source adapter: {source_id}")

        perm = adapter.inspect_permissions()
        if perm["status"] == "BLOCKED":
            logger.warning(f"Skipping {adapter.name}: Source is marked BLOCKED ({perm.get('block_reason')})")
            return {
                "source_id": source_id,
                "status": "BLOCKED",
                "reason": perm.get("block_reason"),
                "processed": 0
            }

        job_id = f"job-{uuid.uuid4().hex[:12]}"
        start_time = time.time()
        now_iso = datetime.now(timezone.utc).isoformat()

        job_record = {
            "id": job_id,
            "source_id": source_id,
            "status": "RUNNING",
            "items_discovered": 0,
            "items_inserted": 0,
            "items_updated": 0,
            "items_rejected": 0,
            "duplicates_detected": 0,
            "started_at": now_iso
        }
        self.db.log_sync_job(job_record)

        try:
            raw_listings = adapter.fetch_listings(region_filter=region_filter)
            job_record["items_discovered"] = len(raw_listings)

            existing_db_listings = self.db.get_existing_listings_for_dedup()

            for item in raw_listings:
                # 1. Validation & Normalization
                try:
                    # Currency, area and geography checks
                    rent = Normalizer.normalize_money(item["financials"]["monthly_rent"])
                    item["financials"]["monthly_rent"] = rent
                    item["carpet_area_sqft"] = Normalizer.normalize_area_sqft(item.get("carpet_area_sqft", 1000))
                    item["property_type"] = Normalizer.normalize_category(item.get("property_type", "APARTMENT"))
                    item["furnishing"] = Normalizer.normalize_furnishing(item.get("furnishing", "SEMI_FURNISHED"))
                    item["location"]["state"] = Normalizer.normalize_state(item["location"]["state"])
                    
                    lat = float(item["location"]["latitude"])
                    lng = float(item["location"]["longitude"])
                    if not Normalizer.validate_coordinates(lat, lng):
                        job_record["items_rejected"] += 1
                        logger.warning(f"Rejected listing {item.get('title')}: Coordinates outside India ({lat}, {lng})")
                        continue

                    if not Normalizer.validate_pin_code(item["location"]["pin_code"]):
                        job_record["items_rejected"] += 1
                        logger.warning(f"Rejected listing {item.get('title')}: Invalid Indian PIN ({item['location']['pin_code']})")
                        continue

                    # Mask phone numbers strictly per DPDP Act 2023
                    raw_phone = item.get("contact", {}).get("contact_phone_masked", "")
                    item["contact"]["contact_phone_masked"] = Normalizer.mask_phone_number(raw_phone)

                    # 2. Duplicate Detection
                    candidate_dict = {
                        "latitude": lat,
                        "longitude": lng,
                        "bhk": item.get("bhk", 2),
                        "property_type": item["property_type"],
                        "monthly_rent": rent,
                        "carpet_area_sqft": item["carpet_area_sqft"]
                    }

                    is_dup = False
                    for existing in existing_db_listings:
                        # Skip comparing against itself
                        if existing.get("id") == item.get("id"):
                            continue

                        confidence, factors = Deduplicator.calculate_similarity(candidate_dict, existing)
                        if confidence >= 0.75:
                            is_dup = True
                            job_record["duplicates_detected"] += 1
                            logger.info(f"Duplicate detected ({int(confidence*100)}% match) between {item['title']} and {existing['title']}")
                            self.db.insert_duplicate_candidate(
                                canonical_id=existing["id"],
                                candidate_id=item["id"],
                                confidence_score=confidence,
                                matching_factors=factors
                            )
                            break

                    # 3. Save to database
                    saved_id = self.db.save_listing(item)
                    job_record["items_inserted"] += 1

                except Exception as err:
                    job_record["items_rejected"] += 1
                    logger.error(f"Error processing item: {err}")

            job_record["status"] = "COMPLETED"
            job_record["completed_at"] = datetime.now(timezone.utc).isoformat()
            job_record["duration_ms"] = int((time.time() - start_time) * 1000)
            self.db.log_sync_job(job_record)
            logger.info(f"Sync complete for {adapter.name}: {job_record['items_inserted']} saved, {job_record['duplicates_detected']} duplicates flagged.")
            return job_record

        except Exception as e:
            job_record["status"] = "FAILED"
            job_record["error_message"] = str(e)
            job_record["completed_at"] = datetime.now(timezone.utc).isoformat()
            job_record["duration_ms"] = int((time.time() - start_time) * 1000)
            self.db.log_sync_job(job_record)
            logger.error(f"Sync failed for {adapter.name}: {e}")
            raise e

