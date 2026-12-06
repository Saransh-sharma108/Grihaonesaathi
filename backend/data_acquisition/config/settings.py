import os
from pathlib import Path

# Paths
BASE_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BASE_DIR.parent.parent
BACKEND_DIR = PROJECT_ROOT / "backend"
DB_PATH = Path(os.getenv("DB_FILE", str(BACKEND_DIR / "griha_saathi.sqlite")))

# Supported Target Regions (Northern India)
TARGET_REGIONS = [
    "Jammu & Kashmir",
    "Punjab",
    "Haryana",
    "Delhi",
    "Himachal Pradesh",
]

# Geographic Boundary Envelope (Survey of India Compliant)
INDIA_BOUNDS = {
    "min_lat": 8.0,
    "max_lat": 37.6,
    "min_lng": 68.0,
    "max_lng": 97.5,
}

# Collection Engine Configuration
USER_AGENT = "GrihaSaathiDataEngine/1.0 (+https://grihasaathi.in/data-policy; contact@grihasaathi.in)"
DEFAULT_REQUEST_TIMEOUT = 12
DEFAULT_RATE_LIMIT_PER_MINUTE = 30
MAX_RETRIES = 3
BACKOFF_FACTOR = 1.5

# Legal & Compliance Guardrails
RESPECT_ROBOTS_TXT = True
PROHIBIT_CAPTCHA_BYPASS = True
PROHIBIT_OTP_BYPASS = True
PROHIBIT_AUTHENTICATION_EVASION = True
MASK_CONTACT_NUMBERS = True
SALT_SECRET = os.getenv("DPDP_CONTACT_MASK_SALT", "griha_saathi_dpdp_2023")
