"""
Prescriptions API endpoints
"""
from fastapi import APIRouter, Depends
from typing import List

from app.schemas.prescription import PrescriptionCreate, PrescriptionResponse
from app.services.prescription_service import PrescriptionService
from app.core.dependencies import get_current_user, require_doctor

router = APIRouter()


@router.post("/", response_model=PrescriptionResponse)
async def create_prescription(
    data: PrescriptionCreate,
    current_user: dict = Depends(require_doctor)
):
    """
    Create prescription with PDF generation (Doctors only)
    """
    service = PrescriptionService()
    
    # Get doctor_id from current user
    from app.database.supabase_client import get_supabase_client
    supabase = get_supabase_client()
    doctor_response = supabase.table("doctors").select("id").eq("user_id", current_user["id"]).single().execute()
    
    if not doctor_response.data:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Doctor profile not found")
    
    doctor_id = doctor_response.data["id"]
    
    return await service.create_prescription(data, doctor_id)


@router.get("/", response_model=List[PrescriptionResponse])
async def get_prescriptions(
    current_user: dict = Depends(get_current_user)
):
    """
    Get prescriptions (filtered by role)
    """
    service = PrescriptionService()
    
    filters = {}
    
    # Role-based filtering
    if current_user["role"] == "patient":
        from app.database.supabase_client import get_supabase_client
        supabase = get_supabase_client()
        patient_response = supabase.table("patients").select("id").eq("user_id", current_user["id"]).execute()
        
        if patient_response.data:
            filters["patient_id"] = patient_response.data[0]["id"]
        else:
            return []
    
    elif current_user["role"] == "doctor":
        from app.database.supabase_client import get_supabase_client
        supabase = get_supabase_client()
        doctor_response = supabase.table("doctors").select("id").eq("user_id", current_user["id"]).execute()
        
        if doctor_response.data:
            filters["doctor_id"] = doctor_response.data[0]["id"]
        else:
            return []
    
    return await service.get_prescriptions(filters)


@router.get("/{prescription_id}", response_model=PrescriptionResponse)
async def get_prescription(
    prescription_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    Get prescription by ID
    """
    service = PrescriptionService()
    return await service.get_prescription_by_id(prescription_id)
