from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class SourcePermission(BaseModel):
    source_id: str
    name: str
    source_type: str = Field(description="PUBLIC_PORTAL | HOUSING_BOARD | COMMERCIAL_LICENSE | DIRECT_USER")
    permission_status: str = Field(
        default="BLOCKED",
        description="APPROVED | PENDING_REVIEW | BLOCKED | RESTRICTED | REVOKED"
    )
    agreement_reference: Optional[str] = None
    permitted_fields: List[str] = Field(default_factory=list)
    rate_limit_per_minute: int = 30
    contact_info_permitted: bool = False
    images_permitted: bool = False
    block_reason: Optional[str] = None
    last_inspected_at: datetime = Field(default_factory=datetime.utcnow)
    reliability_score: float = Field(default=1.0, ge=0.0, le=1.0)

class SyncJobRecord(BaseModel):
    id: str
    source_id: str
    status: str = Field(default="PENDING", description="PENDING | RUNNING | COMPLETED | FAILED")
    items_discovered: int = 0
    items_inserted: int = 0
    items_updated: int = 0
    items_rejected: int = 0
    duplicates_detected: int = 0
    started_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = None
    error_message: Optional[str] = None
    duration_ms: Optional[int] = None

