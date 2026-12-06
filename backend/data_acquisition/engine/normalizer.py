import re
import hashlib
from typing import Optional, Tuple, Dict, Any
from backend.data_acquisition.config.settings import SALT_SECRET

STATE_ALIASES = {
    "delhi": "Delhi (NCT)",
    "nct of delhi": "Delhi (NCT)",
    "delhi (nct)": "Delhi (NCT)",
    "new delhi": "Delhi (NCT)",
    "dl": "Delhi (NCT)",
    "punjab": "Punjab",
    "pb": "Punjab",
    "haryana": "Haryana",
    "hr": "Haryana",
    "himachal pradesh": "Himachal Pradesh",
    "himachal": "Himachal Pradesh",
    "hp": "Himachal Pradesh",
    "jammu & kashmir": "Jammu & Kashmir",
    "jammu and kashmir": "Jammu & Kashmir",
    "j&k": "Jammu & Kashmir",
    "jk": "Jammu & Kashmir",
}

CATEGORY_MAP = {
    "flat": "APARTMENT",
    "apartment": "APARTMENT",
    "multi-storey apartment": "APARTMENT",
    "builder floor": "APARTMENT",
    "independent floor": "INDEPENDENT_HOUSE",
    "independent house": "INDEPENDENT_HOUSE",
    "kothi": "INDEPENDENT_HOUSE",
    "villa": "INDEPENDENT_HOUSE",
    "bungalow": "INDEPENDENT_HOUSE",
    "cottage": "INDEPENDENT_HOUSE",
    "pg": "PG",
    "paying guest": "PG",
    "hostel": "PG",
    "room": "ROOM",
    "single room": "ROOM",
    "shared room": "ROOM",
    "studio": "STUDIO",
    "1 rk": "STUDIO",
}

FURNISHING_MAP = {
    "furnished": "FULLY_FURNISHED",
    "fully furnished": "FULLY_FURNISHED",
    "fully-furnished": "FULLY_FURNISHED",
    "semi furnished": "SEMI_FURNISHED",
    "semi-furnished": "SEMI_FURNISHED",
    "unfurnished": "UNFURNISHED",
    "bare shell": "UNFURNISHED",
}

class Normalizer:
    @staticmethod
    def normalize_money(value: Any) -> int:
        """
        Parses Indian currency expressions into integer rupees.
        Examples:
        - "₹ 1.2 Lakh" -> 120000
        - "₹ 45k" -> 45000
        - "2.5 Cr" -> 25000000
        - "18,500" -> 18500
        - 1850000 (paise) -> 18500
        """
        if value is None:
            return 0
        if isinstance(value, (int, float)):
            # If value looks like paise (> 500,000 for rent), convert to rupees
            if value > 500000 and value % 100 == 0:
                return int(value // 100)
            return int(value)

        text = str(value).strip().lower()
        text = text.replace("₹", "").replace("rs.", "").replace("rs", "").replace("/mo", "").replace("/month", "").strip()

        # Lakh / Lac check
        if "lakh" in text or "lac" in text:
            num_part = re.sub(r"[^\d.]", "", text)
            try:
                return int(float(num_part) * 100000)
            except ValueError:
                return 0

        # Crore check
        if "cr" in text or "crore" in text:
            num_part = re.sub(r"[^\d.]", "", text)
            try:
                return int(float(num_part) * 10000000)
            except ValueError:
                return 0

        # Thousand (k) check
        if "k" in text:
            num_part = re.sub(r"[^\d.]", "", text)
            try:
                return int(float(num_part) * 1000)
            except ValueError:
                return 0

        # Standard numeric with commas
        clean_num = re.sub(r"[^\d.]", "", text)
        if clean_num:
            try:
                val = float(clean_num)
                # If parsed value is clearly in paise (> 500,000 and round)
                if val > 500000 and val % 100 == 0:
                    return int(val // 100)
                return int(val)
            except ValueError:
                return 0

        return 0

    @staticmethod
    def normalize_area_sqft(value: Any, unit: Optional[str] = None) -> float:
        """
        Converts diverse area expressions to square feet.
        Supports sq.yards, sq.meters, gaj, marla, and sq.ft.
        """
        if value is None:
            return 0.0

        if unit:
            u = unit.lower().strip()
            val = float(value)
            if "yard" in u or "yd" in u or "gaj" in u:
                return round(val * 9.0, 2)
            if "meter" in u or "sqm" in u:
                return round(val * 10.7639, 2)
            if "marla" in u:
                return round(val * 225.0, 2)
            return round(val, 2)

        if isinstance(value, (int, float)):
            return float(value)

        text = str(value).strip().lower()

        # Sq. Yards / Gaj (1 sq yard = 9 sq.ft)
        if "sq. yard" in text or "sq yard" in text or "sqyd" in text or "gaj" in text:
            num = re.sub(r"[^\d.]", "", text)
            return round(float(num) * 9.0, 2) if num else 0.0

        # Sq. Meters (1 sq meter = 10.7639 sq.ft)
        if "sq. meter" in text or "sq meter" in text or "sqm" in text:
            num = re.sub(r"[^\d.]", "", text)
            return round(float(num) * 10.7639, 2) if num else 0.0

        # Marla (1 marla = 225.0 sq.ft standard)
        if "marla" in text:
            num = re.sub(r"[^\d.]", "", text)
            return round(float(num) * 225.0, 2) if num else 0.0

        # Standard Sq.Ft
        num = re.sub(r"[^\d.]", "", text)
        return round(float(num), 2) if num else 0.0

    @staticmethod
    def normalize_category(category_str: str) -> str:
        if not category_str:
            return "APARTMENT"
        cleaned = category_str.strip().lower()
        if "independent" in cleaned or "kothi" in cleaned or "bungalow" in cleaned or "cottage" in cleaned:
            return "INDEPENDENT_HOUSE"
        if "villa" in cleaned:
            return "VILLA"
        if "pg" in cleaned or "paying guest" in cleaned or "hostel" in cleaned:
            return "PG"
        if "studio" in cleaned or "1 rk" in cleaned:
            return "STUDIO"
        if "room" in cleaned:
            return "ROOM"
        return CATEGORY_MAP.get(cleaned, "APARTMENT")

    @staticmethod
    def normalize_furnishing(furnishing_str: str) -> str:
        if not furnishing_str:
            return "SEMI_FURNISHED"
        cleaned = furnishing_str.strip().lower()
        return FURNISHING_MAP.get(cleaned, "SEMI_FURNISHED")

    @staticmethod
    def normalize_state(state_str: str) -> str:
        if not state_str:
            return "Delhi (NCT)"
        cleaned = state_str.strip().lower()
        return STATE_ALIASES.get(cleaned, state_str.strip())

    @staticmethod
    def validate_pin_code(pin: str) -> bool:
        if not pin:
            return False
        return bool(re.match(r"^[1-9][0-9]{5}$", str(pin).strip()))

    @staticmethod
    def validate_coordinates(lat: float, lng: float) -> bool:
        if lat is None or lng is None:
            return False
        return (8.0 <= lat <= 37.6) and (68.0 <= lng <= 97.5)

    @staticmethod
    def mask_phone_number(raw_phone: str) -> str:
        """
        Masks contact phone numbers to strictly comply with DPDP Act 2023.
        Transforms e.g. "+91 98110 12345" into "+91 98XXX XXXXX".
        """
        if not raw_phone:
            return "+91 98XXX XXXXX"
        digits = re.sub(r"\D", "", raw_phone)
        if len(digits) >= 10:
            last10 = digits[-10:]
            prefix = last10[:2]
            return f"+91 {prefix}XXX XXXXX"
        return "+91 98XXX XXXXX"

    @classmethod
    def mask_phone(cls, raw_phone: str) -> Tuple[str, str]:
        """
        Returns masked phone number and salt-keyed DPDP hash.
        """
        masked = cls.mask_phone_number(raw_phone)
        clean = re.sub(r"\D", "", str(raw_phone or ""))
        phone_hash = hashlib.sha256(f"{clean}:{SALT_SECRET}".encode()).hexdigest()
        return masked, phone_hash
