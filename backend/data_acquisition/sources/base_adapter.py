from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional, Tuple
import time
import requests
from backend.data_acquisition.config.settings import (
    USER_AGENT, DEFAULT_REQUEST_TIMEOUT, DEFAULT_RATE_LIMIT_PER_MINUTE
)

class BaseAdapter(ABC):
    def __init__(self, source_id: str, name: str, base_url: str):
        self.source_id = source_id
        self.name = name
        self.base_url = base_url
        self.rate_limit = DEFAULT_RATE_LIMIT_PER_MINUTE
        self.last_request_time = 0.0
        self.session = requests.Session()
        self.session.headers.update({"User-Agent": USER_AGENT})

    def _apply_rate_limit(self):
        min_interval = 60.0 / float(self.rate_limit)
        elapsed = time.time() - self.last_request_time
        if elapsed < min_interval:
            time.sleep(min_interval - elapsed)
        self.last_request_time = time.time()

    def get_robots_txt(self) -> Tuple[int, str]:
        robots_url = f"{self.base_url.rstrip('/')}/robots.txt"
        try:
            self._apply_rate_limit()
            resp = self.session.get(robots_url, timeout=DEFAULT_REQUEST_TIMEOUT)
            return resp.status_code, resp.text
        except Exception as e:
            return 500, str(e)

    @abstractmethod
    def inspect_permissions(self) -> Dict[str, Any]:
        """
        Tests whether automated access is permitted via robots.txt and terms.
        Returns a dict with:
        {
            "status": "APPROVED" | "BLOCKED" | "PENDING_REVIEW",
            "block_reason": str,
            "rate_limit": int,
            "accessible_fields": List[str],
            "limitations": List[str]
        }
        """
        pass

    @abstractmethod
    def fetch_listings(self, region_filter: Optional[str] = None) -> List[Dict[str, Any]]:
        """
        Fetches and returns raw listing items from the source if permitted.
        """
        pass
