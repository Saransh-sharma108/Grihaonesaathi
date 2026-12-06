import sqlite3
import json
import uuid
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import Dict, Any, List, Optional
from backend.data_acquisition.config.settings import DB_PATH

class DatabaseBridge:
    def __init__(self, db_path: Optional[Path] = None):
        self.db_path = db_path or DB_PATH

    def get_connection(self) -> sqlite3.Connection:
        conn = sqlite3.connect(str(self.db_path))
        conn.row_factory = sqlite3.Row
        return conn

    def get_all_sources(self) -> List[Dict[str, Any]]:
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT s.*, p.permission_status, p.agreement_reference, p.permitted_fields,
                       p.contact_info_permitted, p.images_permitted, p.block_reason
                FROM property_sources s
                LEFT JOIN data_source_permissions p ON s.id = p.source_id
                ORDER BY s.created_at ASC
            """)
            return [dict(row) for row in cursor.fetchall()]

    def update_source_permission(self, source_id: str, status: str, block_reason: Optional[str] = None):
        with self.get_connection() as conn:
            cursor = conn.cursor()
            now = datetime.now(timezone.utc).isoformat()
            cursor.execute("""
                UPDATE data_source_permissions
                SET permission_status = ?, block_reason = ?, updated_at = ?
                WHERE source_id = ?
            """, (status, block_reason, now, source_id))
            conn.commit()

    def get_existing_listings_for_dedup(self, state: Optional[str] = None) -> List[Dict[str, Any]]:
        with self.get_connection() as conn:
            cursor = conn.cursor()
            query = """
                SELECT p.id, p.title, p.category, p.bedrooms as bhk, p.monthly_rent_paise,
                       p.carpet_area_sqft, pl.latitude, pl.longitude, pl.state, pl.city, pl.locality
                FROM properties p
                JOIN property_locations pl ON p.id = pl.property_id
                WHERE p.status = 'ACTIVE'
            """
            params = []
            if state:
                query += " AND pl.state = ?"
                params.append(state)
            cursor.execute(query, params)
            return [dict(row) for row in cursor.fetchall()]

    def insert_duplicate_candidate(self, canonical_id: str, candidate_id: str, confidence_score: float, matching_factors: List[str]):
        with self.get_connection() as conn:
            cursor = conn.cursor()
            now = datetime.now(timezone.utc).isoformat()
            dup_id = f"dup-{uuid.uuid4().hex[:12]}"
            cursor.execute("""
                INSERT OR IGNORE INTO duplicate_review_queue (
                    id, canonical_property_id, candidate_property_id, confidence_score,
                    matching_factors, status, created_at
                ) VALUES (?, ?, ?, ?, ?, 'PENDING_REVIEW', ?)
            """, (dup_id, canonical_id, candidate_id, confidence_score, json.dumps(matching_factors), now))
            conn.commit()

    def save_listing(self, listing: Dict[str, Any]) -> str:
        with self.get_connection() as conn:
            cursor = conn.cursor()
            now = datetime.now(timezone.utc).isoformat()
            prop_id = listing.get("id") or f"prop-{uuid.uuid4().hex[:10]}"

            # Rent in paise
            rent_paise = int(listing["financials"]["monthly_rent"] * 100)
            deposit_paise = int(listing["financials"].get("security_deposit", 0) * 100)
            maintenance_paise = int(listing["financials"].get("maintenance_charges", 0) * 100)

            # Insert or replace property record
            cursor.execute("""
                INSERT OR REPLACE INTO properties (
                    id, landlord_id, title, description, category, monthly_rent_paise,
                    security_deposit_paise, maintenance_paise, furnishing, bedrooms, bathrooms,
                    balconies, carpet_area_sqft, floor_number, total_floors, preferred_tenants,
                    available_from, status, source_id, original_listing_id, original_source_url,
                    availability_status, data_freshness_score, last_synced_at, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                prop_id,
                listing.get("landlord_id", "usr-landlord-delhi"),
                listing["title"],
                listing.get("description", "Directly verified rental accommodation on Griha Saathi."),
                listing["property_type"],
                rent_paise,
                deposit_paise,
                maintenance_paise,
                listing["furnishing"],
                listing["bhk"],
                listing["bathrooms"],
                listing.get("balconies", 1),
                listing["carpet_area_sqft"],
                listing.get("floor_number", 1),
                listing.get("total_floors", 4),
                json.dumps(listing.get("preferred_tenants", ["Family", "Working Professionals"])),
                listing.get("available_from", "Immediate"),
                listing["original_source"],
                listing["original_listing_id"],
                listing["original_source_url"],
                listing.get("availability_status", "RECENTLY_SYNCHRONIZED"),
                listing.get("data_freshness_score", 1.0),
                now,
                listing.get("created_at", now),
                now
            ))

            # Location
            loc = listing["location"]
            loc_id = f"loc-{prop_id}"
            cursor.execute("""
                INSERT OR REPLACE INTO property_locations (
                    id, property_id, state, city, locality, postal_code, exact_address,
                    landmark, latitude, longitude, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                loc_id, prop_id, loc["state"], loc["city"], loc["locality"],
                loc["pin_code"], loc.get("exact_address", loc["locality"]),
                loc.get("landmark", ""), loc["latitude"], loc["longitude"], now
            ))

            # Images
            images = listing.get("images", [])
            for idx, img_url in enumerate(images):
                img_id = f"img-{prop_id}-{idx}"
                cursor.execute("""
                    INSERT OR REPLACE INTO property_images (
                        id, property_id, image_url, caption, is_cover, display_order, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?)
                """, (img_id, prop_id, img_url, f"View {idx + 1}", 1 if idx == 0 else 0, idx, now))

            # Amenities
            amenities = listing.get("amenities", [])
            for idx, amenity in enumerate(amenities):
                am_id = f"am-{prop_id}-{idx}"
                cursor.execute("""
                    INSERT OR REPLACE INTO property_amenities (
                        id, property_id, amenity_name, category
                    ) VALUES (?, ?, ?, 'Standard')
                """, (am_id, prop_id, amenity))

            # Availability Tracking
            avail_id = f"avail-{prop_id}"
            cursor.execute("""
                INSERT OR REPLACE INTO property_availability (
                    id, property_id, status, confidence_score, last_confirmed_at,
                    last_checked_at, confirmation_method, notes, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                avail_id, prop_id, listing.get("availability_status", "RECENTLY_SYNCHRONIZED"),
                listing.get("confidence_score", 0.70), now, now,
                listing.get("confirmation_method", "AUTOMATED_FEED"),
                "Automated acquisition engine sync", now, now
            ))

            # Append-only availability history
            hist_id = f"hist-{uuid.uuid4().hex[:12]}"
            cursor.execute("""
                INSERT INTO availability_history (
                    id, property_id, previous_status, new_status, trigger_event,
                    actor_id, actor_type, proof_reference, created_at
                ) VALUES (?, ?, 'UNKNOWN', ?, 'DATA_ACQUISITION_SYNC', 'SYSTEM', 'SYSTEM_ACQUISITION_ENGINE', ?, ?)
            """, (
                hist_id, prop_id, listing.get("availability_status", "RECENTLY_SYNCHRONIZED"),
                listing["original_source"], now
            ))

            # Contact permission record (DPDP Act 2023)
            contact_id = f"cperm-{prop_id}"
            contact_info = listing.get("contact", {})
            retention_expires = (datetime.now(timezone.utc) + timedelta(days=365)).isoformat()
            cursor.execute("""
                INSERT OR REPLACE INTO contact_permissions (
                    id, property_id, contact_name, contact_role, contact_phone_masked,
                    consent_obtained, consent_type, consent_timestamp, purpose_specification,
                    retention_expires_at, created_at, updated_at
                ) VALUES (?, ?, 'Property Manager', ?, ?, 1, 'PUBLIC_DIRECTORY_WITH_MASKING', ?, 'DPDP_COMPLIANT_TENANT_SEARCH', ?, ?, ?)
            """, (
                contact_id, prop_id, contact_info.get("owner_type", "OWNER"),
                contact_info.get("contact_phone_masked", "+91 98XXX XXXXX"), now, retention_expires, now, now
            ))

            conn.commit()
            return prop_id

    def log_sync_job(self, job_data: Dict[str, Any]):
        with self.get_connection() as conn:
            cursor = conn.cursor()
            now = datetime.now(timezone.utc).isoformat()
            metrics = {
                "items_discovered": job_data.get("items_discovered", 0),
                "items_inserted": job_data.get("items_inserted", 0),
                "items_updated": job_data.get("items_updated", 0),
                "items_rejected": job_data.get("items_rejected", 0),
                "duplicates_detected": job_data.get("duplicates_detected", 0),
                "duration_ms": job_data.get("duration_ms", 0),
            }
            cursor.execute("""
                INSERT OR REPLACE INTO data_sync_jobs (
                    id, source_id, job_type, status, scheduled_at, started_at,
                    completed_at, retry_count, max_retries, backoff_seconds,
                    error_message, metrics, created_at, updated_at
                ) VALUES (?, ?, 'INCREMENTAL_SYNC', ?, ?, ?, ?, 0, 3, 60, ?, ?, ?, ?)
            """, (
                job_data["id"],
                job_data["source_id"],
                job_data["status"],
                job_data["started_at"],
                job_data["started_at"],
                job_data.get("completed_at"),
                job_data.get("error_message"),
                json.dumps(metrics),
                now,
                now
            ))
            conn.commit()

    def get_acquisition_stats(self) -> Dict[str, Any]:
        with self.get_connection() as conn:
            cursor = conn.cursor()
            
            # Total records
            cursor.execute("SELECT COUNT(*) as total FROM properties WHERE status = 'ACTIVE'")
            total_records = cursor.fetchone()["total"]

            # Records by region/state
            cursor.execute("""
                SELECT pl.state, COUNT(*) as count
                FROM properties p
                JOIN property_locations pl ON p.id = pl.property_id
                WHERE p.status = 'ACTIVE'
                GROUP BY pl.state
            """)
            by_region = {row["state"]: row["count"] for row in cursor.fetchall()}

            # Records by city
            cursor.execute("""
                SELECT pl.city, COUNT(*) as count
                FROM properties p
                JOIN property_locations pl ON p.id = pl.property_id
                WHERE p.status = 'ACTIVE'
                GROUP BY pl.city
                ORDER BY count DESC
                LIMIT 10
            """)
            by_city = {row["city"]: row["count"] for row in cursor.fetchall()}

            # Records by source
            cursor.execute("""
                SELECT source_id, COUNT(*) as count
                FROM properties
                WHERE status = 'ACTIVE'
                GROUP BY source_id
            """)
            by_source = {row["source_id"]: row["count"] for row in cursor.fetchall()}

            # Availability breakdown
            cursor.execute("""
                SELECT availability_status, COUNT(*) as count
                FROM properties
                WHERE status = 'ACTIVE'
                GROUP BY availability_status
            """)
            by_availability = {row["availability_status"]: row["count"] for row in cursor.fetchall()}

            # Pending duplicates in review queue
            cursor.execute("SELECT COUNT(*) as count FROM duplicate_review_queue WHERE status = 'PENDING_REVIEW'")
            pending_duplicates = cursor.fetchone()["count"]

            return {
                "total_records": total_records,
                "by_region": by_region,
                "by_city": by_city,
                "by_source": by_source,
                "by_availability": by_availability,
                "pending_duplicates": pending_duplicates
            }
