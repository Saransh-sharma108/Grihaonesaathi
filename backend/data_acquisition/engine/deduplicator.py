import math
from typing import Dict, Any, List, Optional, Tuple

class Deduplicator:
    @staticmethod
    def haversine_distance_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """
        Calculates great-circle distance between two points in meters using Haversine formula.
        """
        R = 6371000  # Radius of earth in meters
        phi1 = math.radians(lat1)
        phi2 = math.radians(lat2)
        delta_phi = math.radians(lat2 - lat1)
        delta_lambda = math.radians(lon2 - lon1)

        a = math.sin(delta_phi / 2.0) ** 2 + \
            math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0) ** 2
        c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
        return R * c

    @classmethod
    def calculate_similarity(cls, candidate: Dict[str, Any], existing: Dict[str, Any]) -> Tuple[float, List[str]]:
        """
        Computes multi-factor similarity confidence score between two property records.
        Returns: (confidence_score, list_of_matching_factors)
        """
        score = 0.0
        matching_factors = []

        # 1. Geographic Proximity (Max Weight: 0.40)
        c_lat = candidate.get("latitude") or candidate.get("location", {}).get("latitude")
        c_lng = candidate.get("longitude") or candidate.get("location", {}).get("longitude")
        e_lat = existing.get("latitude") or existing.get("location", {}).get("latitude")
        e_lng = existing.get("longitude") or existing.get("location", {}).get("longitude")

        if c_lat is not None and c_lng is not None and e_lat is not None and e_lng is not None:
            dist = cls.haversine_distance_meters(c_lat, c_lng, e_lat, e_lng)
            if dist <= 50:
                score += 0.40
                matching_factors.append(f"PROXIMITY_UNDER_50M ({int(dist)}m)")
            elif dist <= 150:
                score += 0.30
                matching_factors.append(f"PROXIMITY_UNDER_150M ({int(dist)}m)")
            elif dist <= 300:
                score += 0.15
                matching_factors.append(f"PROXIMITY_UNDER_300M ({int(dist)}m)")

        # 2. Exact BHK Match (Weight: 0.20)
        c_bhk = candidate.get("bhk") or candidate.get("bedrooms")
        e_bhk = existing.get("bhk") or existing.get("bedrooms")
        if c_bhk is not None and e_bhk is not None and int(c_bhk) == int(e_bhk):
            score += 0.20
            matching_factors.append("EXACT_BHK_MATCH")

        # 3. Property Category Match (Weight: 0.15)
        c_cat = (candidate.get("property_type") or candidate.get("category", "")).upper()
        e_cat = (existing.get("property_type") or existing.get("category", "")).upper()
        if c_cat and e_cat and c_cat == e_cat:
            score += 0.15
            matching_factors.append("SAME_CATEGORY")

        # 4. Rent Proximity (Weight: 0.15)
        c_rent = candidate.get("monthly_rent") or candidate.get("monthlyRentRupees") or (candidate.get("monthly_rent_paise", 0) / 100)
        e_rent = existing.get("monthly_rent") or existing.get("monthlyRentRupees") or (existing.get("monthly_rent_paise", 0) / 100)
        if c_rent > 0 and e_rent > 0:
            diff_ratio = abs(c_rent - e_rent) / max(c_rent, e_rent)
            if diff_ratio <= 0.05:  # Within 5%
                score += 0.15
                matching_factors.append("RENT_WITHIN_5_PCT")
            elif diff_ratio <= 0.10:  # Within 10%
                score += 0.10
                matching_factors.append("RENT_WITHIN_10_PCT")

        # 5. Carpet Area Proximity (Weight: 0.10)
        c_area = candidate.get("carpet_area_sqft") or candidate.get("carpetAreaSqft", 0)
        e_area = existing.get("carpet_area_sqft") or existing.get("carpetAreaSqft", 0)
        if c_area > 0 and e_area > 0:
            area_diff_ratio = abs(c_area - e_area) / max(c_area, e_area)
            if area_diff_ratio <= 0.10:  # Within 10%
                score += 0.10
                matching_factors.append("AREA_WITHIN_10_PCT")

        return round(score, 3), matching_factors

