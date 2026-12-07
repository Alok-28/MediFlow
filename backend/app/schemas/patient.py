"""
Patient schemas
"""
from pydantic import BaseModel
from typing import Optional
from datetime import date


class PatientBase(BaseModel):
    """Base patient fields"""
    dob: Optional[str] = None
    gender: Optional[str] = None
    blood_group: Optional[str] = None
    emergency_contact: Optional[str] = None


class PatientCreate(PatientBase):
    """Patient creation schema"""
    user_id: str


class PatientUpdate(BaseModel):
    """Patient update schema"""
    dob: Optional[str] = None
    gender: Optional[str] = None
    blood_group: Optional[str] = None
    emergency_contact: Optional[str] = None


class PatientResponse(PatientBase):
    """Patient response schema"""
    id: str
    user_id: str
    
    class Config:
        from_attributes = True
