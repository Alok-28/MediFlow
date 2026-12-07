"""
Clinic schemas
"""
from pydantic import BaseModel
from typing import Optional
from datetime import time


class ClinicBase(BaseModel):
    """Base clinic fields"""
    name: str
    address: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    rating: Optional[float] = 0.0
    opening_time: Optional[str] = None
    closing_time: Optional[str] = None


class ClinicCreate(ClinicBase):
    """Clinic creation schema"""
    pass


class ClinicUpdate(BaseModel):
    """Clinic update schema"""
    name: Optional[str] = None
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    opening_time: Optional[str] = None
    closing_time: Optional[str] = None


class ClinicResponse(ClinicBase):
    """Clinic response schema"""
    id: str
    
    class Config:
        from_attributes = True


class NearbyClinicRequest(BaseModel):
    """Request for finding nearby clinics"""
    latitude: float
    longitude: float
    radius_km: Optional[float] = 10.0
    specialization: Optional[str] = None
    min_rating: Optional[float] = None
