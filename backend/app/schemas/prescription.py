"""
Prescription schemas
"""
from pydantic import BaseModel
from typing import Optional, List


class PrescriptionItemBase(BaseModel):
    """Base prescription item fields"""
    medicine_name: str
    dosage: str
    frequency: str
    duration: str


class PrescriptionItemCreate(PrescriptionItemBase):
    """Create prescription item"""
    pass


class PrescriptionItemResponse(PrescriptionItemBase):
    """Prescription item response"""
    id: str
    prescription_id: str
    
    class Config:
        from_attributes = True


class PrescriptionBase(BaseModel):
    """Base prescription fields"""
    patient_id: str
    doctor_id: str
    appointment_id: Optional[str] = None
    instructions: Optional[str] = None


class PrescriptionCreate(PrescriptionBase):
    """Create prescription with items"""
    items: List[PrescriptionItemCreate]


class PrescriptionResponse(PrescriptionBase):
    """Prescription response"""
    id: str
    pdf_url: Optional[str] = None
    created_at: str
    items: Optional[List[PrescriptionItemResponse]] = []
    
    class Config:
        from_attributes = True
