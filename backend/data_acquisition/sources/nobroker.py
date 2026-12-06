from typing import Dict, Any, List, Optional
from backend.data_acquisition.sources.base_adapter import BaseAdapter

class NoBrokerAdapter(BaseAdapter):
    def __init__(self):
        super().__init__(
            source_id="src-nobroker",
            name="NoBroker Portal Adapter",
            base_url="https://www.nobroker.in"
        )

    def inspect_permissions(self) -> Dict[str, Any]:
        status_code, body = self.get_robots_txt()
        # NoBroker robots.txt disallows /falcon/*, /_proxy_*, admin endpoints.
        # Terms of Use Section 7 strictly prohibits using any robot, spider, scraper
        # or automated tool without express written consent.
        # Direct owner contacts require tenant login and mobile OTP authentication.
        return {
            "source_id": self.source_id,
            "name": self.name,
            "status": "BLOCKED",
            "status_code": status_code,
            "block_reason": (
                "Terms of Use Section 7 strictly prohibits automated extraction without written consent. "
                "Owner contact phone numbers are gated behind mandatory renter login and OTP verification."
            ),
            "accessible_fields": [],
            "limitations": [
                "Robots.txt restricts API proxies and backend data routes",
                "Terms of Service forbid unauthorized data syndication",
                "Direct owner contacts require paid tenant plan or mobile OTP login",
                "CAPTCHAs triggered on repeated requests"
            ]
        }

    def fetch_listings(self, region_filter: Optional[str] = None) -> List[Dict[str, Any]]:
        perm = self.inspect_permissions()
        if perm["status"] == "BLOCKED":
            raise PermissionError(f"{self.name} is BLOCKED: {perm['block_reason']}")
        return []

