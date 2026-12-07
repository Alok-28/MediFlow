"""
Doctors API endpoints
"""
from fastapi import APIRouter, Depends, Query
from typing import Optional, List

from app.schemas.doctor import DoctorCreate, DoctorUpdate, DoctorResponse, DoctorAvailabilityCreate
from app.schemas.doctor import AvailableSlotsResponse
from app.services.appointment_service import AppointmentService
from app.database.supabase_client import get_supabase_client
from app.core.dependencies import get_current_user, require_staff

router = APIRouter()


@router.post("/", response_model=DoctorResponse)
async def create_doctor(
    data: DoctorCreate,
    current_user: dict = Depends(require_staff)
):
    """
    Create a new doctor profile (Staff only)
    """
    supabase = get_supabase_client()
    doctor_data = data.dict()
    
    response = supabase.table("doctors").insert(doctor_data).execute()
    
    if not response.data:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Failed to create doctor")
    
    return response.data[0]


@router.get("/", response_model=List[DoctorResponse])
async def get_doctors(
    clinic_id: Optional[str] = Query(None, description="Filter by clinic"),
    specialization: Optional[str] = Query(None, description="Filter by specialization")
):
    """
    Get all doctors with optional filters - Public endpoint (no auth required)
    """
    supabase = get_supabase_client()
    query = supabase.table("doctors").select("*, profiles(*), clinics(*)")
    
    if clinic_id:
        query = query.eq("clinic_id", clinic_id)
    if specialization:
        query = query.eq("specialization", specialization)
    
    response = query.execute()
    
    return response.data if response.data else []


@router.get("/{doctor_id}", response_model=DoctorResponse)
async def get_doctor(doctor_id: str):
    """
    Get doctor by ID
    """
    supabase = get_supabase_client()
    response = supabase.table("doctors").select("*, profiles(*), clinics(*)").eq("id", doctor_id).single().execute()
    
    if not response.data:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found")
    
    return response.data


@router.put("/{doctor_id}", response_model=DoctorResponse)
async def update_doctor(
    doctor_id: str,
    data: DoctorUpdate,
    current_user: dict = Depends(require_staff)
):
    """
    Update doctor profile (Staff only)
    """
    supabase = get_supabase_client()
    update_data = {k: v for k, v in data.dict().items() if v is not None}
    
    if not update_data:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No fields to update")
    
    response = supabase.table("doctors").update(update_data).eq("id", doctor_id).execute()
    
    if not response.data:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found")
    
    return response.data[0]


@router.delete("/{doctor_id}")
async def delete_doctor(
    doctor_id: str,
    current_user: dict = Depends(require_staff)
):
    """
    Delete doctor (Staff only)
    """
    supabase = get_supabase_client()
    response = supabase.table("doctors").delete().eq("id", doctor_id).execute()
    
    if not response.data:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found")
    
    return {"message": "Doctor deleted successfully"}


@router.get("/{doctor_id}/availability")
async def get_doctor_availability(doctor_id: str):
    """
    Get doctor availability schedule
    """
    supabase = get_supabase_client()
    response = supabase.table("doctor_availability").select("*").eq("doctor_id", doctor_id).execute()
    
    return response.data if response.data else []


@router.post("/{doctor_id}/availability")
async def create_doctor_availability(
    doctor_id: str,
    data: DoctorAvailabilityCreate,
    current_user: dict = Depends(require_staff)
):
    """
    Create doctor availability (Staff only)
    """
    supabase = get_supabase_client()
    availability_data = data.dict()
    
    response = supabase.table("doctor_availability").insert(availability_data).execute()
    
    if not response.data:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Failed to create availability")
    
    return response.data[0]


@router.get("/{doctor_id}/available-slots")
async def get_available_slots(
    doctor_id: str,
    date: str = Query(..., description="Date in YYYY-MM-DD format")
):
    """
    Get available time slots for a doctor on a specific date
    Dynamic slot generation based on doctor availability and existing appointments
    """
    service = AppointmentService()
    slots = await service.get_available_slots(doctor_id, date)
    
    return {
        "doctor_id": doctor_id,
        "date": date,
        "slots": slots
    }
