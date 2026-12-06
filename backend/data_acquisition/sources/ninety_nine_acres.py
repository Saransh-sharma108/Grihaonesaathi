from typing import Dict, Any, List, Optional
from backend.data_acquisition.sources.base_adapter import BaseAdapter

class NinetyNineAcresAdapter(BaseAdapter):
    def __init__(self):
        super().__init__(
            source_id="src-99acres",
            name="99acres Portal Adapter",
            base_url="https://www.99acres.com"
        )

    def inspect_permissions(self) -> Dict[str, Any]:
        status_code, body = self.get_robots_txt()
        # 99acres uses Akamai EdgeSuite firewall returning 403 Access Denied
        # and Terms of Service Section 4 strictly prohibits automated scraping.
        return {
            "source_id": self.source_id,
            "name": self.name,
            "status": "BLOCKED",
            "status_code": status_code,
            "block_reason": (
                "Akamai EdgeSuite WAF firewall (HTTP 403) and Terms of Service Section 4 "
                "strictly prohibiting automated extraction without explicit commercial agreement."
            ),
            "accessible_fields": [],
            "limitations": [
                "Automated requests blocked at Akamai edge CDN",
                "Landlord contact info protected behind mandatory login",
                "Images are copyrighted and prohibited from republication",
                "No public documented REST API available"
            ]
        }

    def fetch_listings(self, region_filter: Optional[str] = None) -> List[Dict[str, Any]]:
        # Enforce hard block: Never execute scraping against a blocked competitor
        perm = self.inspect_permissions()
        if perm["status"] == "BLOCKED":
            raise PermissionError(f"{self.name} is BLOCKED: {perm['block_reason']}")
        return []
