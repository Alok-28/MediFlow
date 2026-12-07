"""
Doctor schemas
"""
from pydantic import BaseModel
from typing import Optional, List
from datetime import time


class DoctorBase(BaseModel):
    """Base doctor fields"""
    clinic_id: str
    specialization: str
    qualification: Optional[str] = None
    experience_years: int
    consultation_fee: float
    bio: Optional[str] = None


class DoctorCreate(DoctorBase):
    """Doctor creation schema"""
    user_id: str


class DoctorUpdate(BaseModel):
    """Doctor update schema"""
    clinic_id: Optional[str] = None
    specialization: Optional[str] = None
    qualification: Optional[str] = None
    experience_years: Optional[int] = None
    consultation_fee: Optional[float] = None
    bio: Optional[str] = None


class DoctorResponse(DoctorBase):
    """Doctor response schema"""
    id: str
    user_id: str
    
    class Config:
        from_attributes = True


class DoctorAvailabilityBase(BaseModel):
    """Base availability fields"""
    doctor_id: str
    day_of_week: int  # 0=Monday, 6=Sunday
    start_time: str
    end_time: str
    slot_duration: int = 30  # minutes


class DoctorAvailabilityCreate(DoctorAvailabilityBase):
    """Create doctor availability"""
    pass


class DoctorAvailabilityResponse(DoctorAvailabilityBase):
    """Doctor availability response"""
    id: str
    
    class Config:
        from_attributes = True


class AvailableSlot(BaseModel):
    """Available time slot"""
    start_time: str
    end_time: str
    is_available: bool


class AvailableSlotsResponse(BaseModel):
    """Response for available slots"""
    doctor_id: str
    date: str
    slots: List[AvailableSlot]
