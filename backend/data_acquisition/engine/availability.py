import math
from datetime import datetime, timezone
from typing import Dict, Any, Optional

AVAILABILITY_TIERS = {
    "OWNER_CONFIRMED": {"confidence": 1.0, "requires_owner_action": True},
    "PARTNER_SUPPLIED": {"confidence": 0.85, "requires_owner_action": False},
    "RECENTLY_SYNCHRONIZED": {"confidence": 0.70, "requires_owner_action": False},
    "AVAILABILITY_UNCONFIRMED": {"confidence": 0.40, "requires_owner_action": False},
    "EXPIRED": {"confidence": 0.0, "requires_owner_action": False},
    "RENTED": {"confidence": 0.0, "requires_owner_action": True},
}

class AvailabilityEngine:
    @staticmethod
    def calculate_freshness_score(last_synced_at: Optional[Any]) -> float:
        """
        Calculates catalog freshness score using exponential decay with 30-day half-life.
        Accepts datetime or ISO 8601 string.
        """
        if not last_synced_at:
            return 0.4
        
        if isinstance(last_synced_at, str):
            try:
                last_synced_at = datetime.fromisoformat(last_synced_at.replace("Z", "+00:00"))
            except Exception:
                return 0.4
        
        now = datetime.now(timezone.utc)
        if last_synced_at.tzinfo is None:
            last_synced = last_synced_at.replace(tzinfo=timezone.utc)
        else:
            last_synced = last_synced_at

        days_elapsed = max(0, (now - last_synced).total_seconds() / 86400.0)
        # Half-life lambda for 30 days: ln(2) / 30 ~ 0.023105
        decay_constant = 0.023105
        score = math.exp(-decay_constant * days_elapsed)
        return round(max(0.1, min(1.0, score)), 2)

    @classmethod
    def evaluate_status(cls, source_id: str, last_confirmed_at: Optional[Any] = None, is_owner_verified: bool = False) -> str:
        """
        Helper method to evaluate status based on source and elapsed days.
        """
        days_since = 0
        if last_confirmed_at:
            if isinstance(last_confirmed_at, str):
                try:
                    last_dt = datetime.fromisoformat(last_confirmed_at.replace("Z", "+00:00"))
                    days_since = int((datetime.now(timezone.utc) - last_dt.replace(tzinfo=timezone.utc)).total_seconds() / 86400.0)
                except Exception:
                    days_since = 0
            elif isinstance(last_confirmed_at, datetime):
                days_since = int((datetime.now(timezone.utc) - last_confirmed_at.replace(tzinfo=timezone.utc)).total_seconds() / 86400.0)

        source_type = "PARTNER_FEED" if "partner" in source_id or "syndicate" in source_id else "DIRECT"
        tier_info = cls.assign_availability_tier(source_type, is_owner_verified=is_owner_verified, days_since_sync=days_since)
        return tier_info["status"]

    @classmethod
    def assign_availability_tier(cls, source_type: str, is_owner_verified: bool = False, days_since_sync: int = 0) -> Dict[str, Any]:
        """
        Assigns real availability status and confidence without assuming a scrape guarantees physical availability.
        """
        if is_owner_verified and days_since_sync <= 14:
            status = "OWNER_CONFIRMED"
        elif source_type in ("COMMERCIAL_LICENSE", "PARTNER_FEED") and days_since_sync <= 7:
            status = "PARTNER_SUPPLIED"
        elif days_since_sync <= 30:
            status = "RECENTLY_SYNCHRONIZED"
        elif days_since_sync > 60:
            status = "EXPIRED"
        else:
            status = "AVAILABILITY_UNCONFIRMED"

        tier = AVAILABILITY_TIERS.get(status, AVAILABILITY_TIERS["AVAILABILITY_UNCONFIRMED"])
        return {
            "status": status,
            "confidence_score": tier["confidence"]
        }
