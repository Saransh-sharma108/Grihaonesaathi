from typing import Dict, Any, List, Optional
from backend.data_acquisition.sources.base_adapter import BaseAdapter

class HousingAdapter(BaseAdapter):
    def __init__(self):
        super().__init__(
            source_id="src-housing",
            name="Housing.com Portal Adapter",
            base_url="https://housing.com"
        )

    def inspect_permissions(self) -> Dict[str, Any]:
        status_code, body = self.get_robots_txt()
        # Housing.com returns 406 Not Acceptable (Cloudflare Bot Management Security Alert)
        # and Terms of Use prohibit automated extraction and unauthorized commercial reuse.
        return {
            "source_id": self.source_id,
            "name": self.name,
            "status": "BLOCKED",
            "status_code": status_code,
            "block_reason": (
                "Cloudflare Bot Management WAF alert (HTTP 406) and Terms of Use "
                "prohibiting automated data extraction, indexing, and harvesting."
            ),
            "accessible_fields": [],
            "limitations": [
                "Cloudflare Bot Management WAF blocks non-browser automated requests",
                "Terms of Use restrict commercial use of property listings",
                "Contact numbers masked behind verified user session",
                "No open developer API provided"
            ]
        }

    def fetch_listings(self, region_filter: Optional[str] = None) -> List[Dict[str, Any]]:
        perm = self.inspect_permissions()
        if perm["status"] == "BLOCKED":
            raise PermissionError(f"{self.name} is BLOCKED: {perm['block_reason']}")
        return []
