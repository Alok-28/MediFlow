"""
Appointment schemas
"""
from pydantic import BaseModel
from typing import Optional
from datetime import date, time


class AppointmentBase(BaseModel):
    """Base appointment fields"""
    patient_id: str
    doctor_id: str
    clinic_id: str
    appointment_date: str
    start_time: str
    end_time: str


class AppointmentCreate(AppointmentBase):
    """Appointment creation schema"""
    pass


class AppointmentUpdate(BaseModel):
    """Appointment update schema"""
    appointment_date: Optional[str] = None
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    status: Optional[str] = None


class AppointmentResponse(AppointmentBase):
    """Appointment response schema"""
    id: str
    status: str
    created_at: str
    
    class Config:
        from_attributes = True


class AppointmentRescheduleRequest(BaseModel):
    """Reschedule appointment request"""
    appointment_date: str
    start_time: str
    end_time: str


class CheckInRequest(BaseModel):
    """Check-in request"""
    appointment_id: str
    checked_in_by: str
