from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field, field_validator
import re

class LocationSchema(BaseModel):
    state: str
    district: Optional[str] = None
    city: str
    locality: str
    pin_code: str
    latitude: float
    longitude: float
    exact_address: Optional[str] = None
    landmark: Optional[str] = None

    @field_validator("pin_code")
    def validate_pin(cls, v):
        if not re.match(r"^[1-9][0-9]{5}$", str(v).strip()):
            raise ValueError(f"Invalid 6-digit Indian PIN code: {v}")
        return str(v).strip()

    @field_validator("latitude")
    def validate_lat(cls, v):
        if not (8.0 <= v <= 37.6):
            raise ValueError(f"Latitude {v} is outside sovereign Indian territory")
        return v

    @field_validator("longitude")
    def validate_lng(cls, v):
        if not (68.0 <= v <= 97.5):
            raise ValueError(f"Longitude {v} is outside sovereign Indian territory")
        return v

class FinancialSchema(BaseModel):
    monthly_rent: int = Field(gt=0, description="Monthly rent in Indian Rupees (INR)")
    security_deposit: Optional[int] = Field(default=0, ge=0)
    maintenance_charges: Optional[int] = Field(default=0, ge=0)
    brokerage: Optional[int] = Field(default=0, ge=0)
    other_charges: Optional[int] = Field(default=0, ge=0)

class ContactSchema(BaseModel):
    contact_phone_masked: str = Field(description="Masked phone per DPDP Act 2023, e.g. +91 98XXX XXXXX")
    contact_permission_status: str = Field(default="MASKED_ONLY", description="MASKED_ONLY | EXPLICIT_CONSENT")
    owner_type: str = Field(default="OWNER", description="OWNER | AGENT | BUILDER | HOUSING_BOARD")

class PropertyListing(BaseModel):
    id: str
    title: str
    property_type: str = Field(description="APARTMENT | INDEPENDENT_HOUSE | PG | ROOM | STUDIO | VILLA")
    bhk: int = Field(ge=0, le=10)
    bedrooms: int = Field(ge=0, le=10)
    bathrooms: int = Field(ge=0, le=10)
    balconies: Optional[int] = Field(default=0, ge=0)
    furnishing: str = Field(description="FULLY_FURNISHED | SEMI_FURNISHED | UNFURNISHED")
    carpet_area_sqft: int = Field(gt=0)
    floor_number: Optional[int] = Field(default=1)
    total_floors: Optional[int] = Field(default=1)
    amenities: List[str] = Field(default_factory=list)
    parking_spaces: Optional[int] = Field(default=1, ge=0)
    images: List[str] = Field(default_factory=list)
    description: Optional[str] = None
    preferred_tenants: List[str] = Field(default_factory=lambda: ["Family", "Working Professionals"])
    available_from: Optional[str] = None

    financials: FinancialSchema
    location: LocationSchema
    contact: ContactSchema

    # Source metadata
    original_source: str
    original_listing_id: str
    original_source_url: str
    date_discovered: datetime = Field(default_factory=datetime.utcnow)
    last_updated_timestamp: datetime = Field(default_factory=datetime.utcnow)

    # Real Availability Engine fields
    availability_status: str = Field(
        default="AVAILABILITY_UNCONFIRMED",
        description="OWNER_CONFIRMED | PARTNER_SUPPLIED | RECENTLY_SYNCHRONIZED | AVAILABILITY_UNCONFIRMED | EXPIRED | RENTED"
    )
    confidence_score: float = Field(default=0.7, ge=0.0, le=1.0)
    data_freshness_score: float = Field(default=1.0, ge=0.0, le=1.0)

