from typing import Dict, Any, List, Optional
from backend.data_acquisition.sources.base_adapter import BaseAdapter

class MagicbricksAdapter(BaseAdapter):
    def __init__(self):
        super().__init__(
            source_id="src-magicbricks",
            name="Magicbricks Portal Adapter",
            base_url="https://www.magicbricks.com"
        )

    def inspect_permissions(self) -> Dict[str, Any]:
        status_code, body = self.get_robots_txt()
        # Magicbricks robots.txt only allows specific AI crawlers (e.g. ClaudeBot, OAI-SearchBot)
        # General scraping is prohibited under Terms of Use Section 3.
        # Furthermore, phone numbers and contact details are gated behind mandatory OTP login.
        return {
            "source_id": self.source_id,
            "name": self.name,
            "status": "BLOCKED",
            "status_code": status_code,
            "block_reason": (
                "Terms of Use Section 3 strictly prohibits automated data collection and robot access. "
                "Imperva/Incapsula bot mitigation active. Landlord phone numbers require mandatory user OTP."
            ),
            "accessible_fields": [],
            "limitations": [
                "Disallowed for general bot crawlers in robots.txt",
                "Imperva bot challenge and rate-limiting blocks automated access",
                "Phone numbers protected behind mobile OTP verification",
                "Listing descriptions and photos protected under copyright"
            ]
        }

    def fetch_listings(self, region_filter: Optional[str] = None) -> List[Dict[str, Any]]:
        perm = self.inspect_permissions()
        if perm["status"] == "BLOCKED":
            raise PermissionError(f"{self.name} is BLOCKED: {perm['block_reason']}")
        return []

