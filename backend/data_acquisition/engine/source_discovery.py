import re
import json
import urllib.parse
from typing import Dict, Any, List, Optional
import requests
from bs4 import BeautifulSoup
from backend.data_acquisition.config.settings import USER_AGENT, DEFAULT_REQUEST_TIMEOUT

class SourceDiscoveryEngine:
    """
    Automated Source Discovery:
    Inspects web targets, reads robots.txt, analyzes page DOM for structured metadata (JSON-LD),
    detects real estate schemas, determines permission status, and records technical limitations.
    """
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({"User-Agent": USER_AGENT})

    def inspect_url(self, target_url: str) -> Dict[str, Any]:
        parsed = urllib.parse.urlparse(target_url)
        domain = f"{parsed.scheme}://{parsed.netloc}"
        robots_url = f"{domain}/robots.txt"

        discovery_result = {
            "target_url": target_url,
            "domain": domain,
            "robots_status": None,
            "robots_permitted": False,
            "has_json_ld": False,
            "detected_schemas": [],
            "api_endpoints_detected": [],
            "permission_status": "BLOCKED",
            "block_reasons": [],
            "accessible_fields": [],
            "waf_signatures": []
        }

        # 1. Inspect robots.txt
        try:
            r_robots = self.session.get(robots_url, timeout=DEFAULT_REQUEST_TIMEOUT)
            discovery_result["robots_status"] = r_robots.status_code
            if r_robots.status_code == 200:
                body = r_robots.text
                if "Disallow: /" in body and "Allow: /" not in body:
                    discovery_result["block_reasons"].append("Robots.txt disallows root path")
                else:
                    discovery_result["robots_permitted"] = True
            elif r_robots.status_code in (401, 403, 406):
                discovery_result["block_reasons"].append(f"Robots.txt returned HTTP {r_robots.status_code} (WAF / Firewall restriction)")
        except Exception as e:
            discovery_result["block_reasons"].append(f"Could not connect to robots.txt: {str(e)}")

        # 2. Inspect Target Page Structure
        try:
            r_page = self.session.get(target_url, timeout=DEFAULT_REQUEST_TIMEOUT)
            
            # Detect WAF headers / signatures
            server_header = r_page.headers.get("Server", "").lower()
            if "cloudflare" in server_header or "cf-ray" in r_page.headers:
                discovery_result["waf_signatures"].append("Cloudflare Bot Management")
            if "akamai" in server_header or "edgesuite" in r_page.text.lower():
                discovery_result["waf_signatures"].append("Akamai EdgeSuite Firewall")
            if "incapsula" in r_page.text.lower() or "imperva" in r_page.text.lower():
                discovery_result["waf_signatures"].append("Imperva / Incapsula Anti-Bot")

            if r_page.status_code in (401, 403, 406):
                discovery_result["block_reasons"].append(f"Target page returned HTTP {r_page.status_code}")
                return discovery_result

            # Parse DOM
            soup = BeautifulSoup(r_page.text, "html.parser")

            # Check JSON-LD
            scripts = soup.find_all("script", type="application/ld+json")
            for s in scripts:
                try:
                    data = json.loads(s.string)
                    discovery_result["has_json_ld"] = True
                    schema_type = data.get("@type")
                    if schema_type:
                        discovery_result["detected_schemas"].append(schema_type)
                    if isinstance(data, list):
                        for item in data:
                            if isinstance(item, dict) and "@type" in item:
                                discovery_result["detected_schemas"].append(item["@type"])
                except Exception:
                    pass

            # Detect Documented APIs / Feeds
            links = soup.find_all("link", rel=re.compile(r"alternate|api|feed", re.I))
            for l in links:
                href = l.get("href")
                if href:
                    discovery_result["api_endpoints_detected"].append(href)

        except Exception as e:
            discovery_result["block_reasons"].append(f"Target request failed: {str(e)}")

        # Decision Logic
        if discovery_result["waf_signatures"] or not discovery_result["robots_permitted"]:
            discovery_result["permission_status"] = "BLOCKED"
        elif discovery_result["has_json_ld"] or discovery_result["api_endpoints_detected"]:
            discovery_result["permission_status"] = "PENDING_REVIEW"
            discovery_result["accessible_fields"] = ["title", "rent", "locality", "property_type"]
        else:
            discovery_result["permission_status"] = "BLOCKED"
            discovery_result["block_reasons"].append("No authorized API, JSON-LD or structured interface detected")

        return discovery_result

