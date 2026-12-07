"""
Patients API endpoints
"""
from fastapi import APIRouter, Depends
from typing import List

from app.schemas.patient import PatientCreate, PatientUpdate, PatientResponse
from app.database.supabase_client import get_supabase_client
from app.core.dependencies import get_current_user, require_staff, require_patient

router = APIRouter()


@router.post("/", response_model=PatientResponse)
async def create_patient(
    data: PatientCreate,
    current_user: dict = Depends(get_current_user)
):
    """
    Create patient profile
    """
    supabase = get_supabase_client()
    patient_data = data.dict()
    
    response = supabase.table("patients").insert(patient_data).execute()
    
    if not response.data:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Failed to create patient")
    
    return response.data[0]


@router.get("/me", response_model=PatientResponse)
async def get_my_profile(current_user: dict = Depends(require_patient)):
    """
    Get current patient's profile
    """
    supabase = get_supabase_client()
    response = supabase.table("patients").select("*").eq("user_id", current_user["id"]).single().execute()
    
    if not response.data:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Patient profile not found")
    
    return response.data


@router.put("/me", response_model=PatientResponse)
async def update_my_profile(
    data: PatientUpdate,
    current_user: dict = Depends(require_patient)
):
    """
    Update current patient's profile
    """
    supabase = get_supabase_client()
    update_data = {k: v for k, v in data.dict().items() if v is not None}
    
    if not update_data:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No fields to update")
    
    response = supabase.table("patients").update(update_data).eq("user_id", current_user["id"]).execute()
    
    if not response.data:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Patient profile not found")
    
    return response.data[0]


@router.get("/", response_model=List[PatientResponse])
async def get_patients(current_user: dict = Depends(get_current_user)):
    """
    Get patients - Staff can see all, patients see only themselves
    """
    supabase = get_supabase_client()
    
    # If patient role, return only their own profile
    if current_user.get("role") == "patient":
        response = supabase.table("patients").select("*, profiles(*)").eq("user_id", current_user["id"]).execute()
    else:
        # Staff can see all patients
        response = supabase.table("patients").select("*, profiles(*)").execute()
    
    return response.data if response.data else []


@router.get("/{patient_id}", response_model=PatientResponse)
async def get_patient(
    patient_id: str,
    current_user: dict = Depends(require_staff)
):
    """
    Get patient by ID (Staff only)
    """
    supabase = get_supabase_client()
    response = supabase.table("patients").select("*, profiles(*)").eq("id", patient_id).single().execute()
    
    if not response.data:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Patient not found")
    
    return response.data


@router.get("/{patient_id}/appointments")
async def get_patient_appointments(
    patient_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    Get patient's appointments
    """
    # Patients can only view their own appointments
    if current_user["role"] == "patient":
        # Verify this patient belongs to current user
        supabase = get_supabase_client()
        patient = supabase.table("patients").select("user_id").eq("id", patient_id).single().execute()
        
        if not patient.data or patient.data["user_id"] != current_user["id"]:
            from fastapi import HTTPException, status
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")
    
    supabase = get_supabase_client()
    response = supabase.table("appointments").select(
        "*, doctors(*, profiles(*)), clinics(*)"
    ).eq("patient_id", patient_id).order("appointment_date", desc=True).execute()
    
    return response.data if response.data else []


@router.get("/{patient_id}/prescriptions")
async def get_patient_prescriptions(
    patient_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    Get patient's prescriptions
    """
    # Patients can only view their own prescriptions
    if current_user["role"] == "patient":
        supabase = get_supabase_client()
        patient = supabase.table("patients").select("user_id").eq("id", patient_id).single().execute()
        
        if not patient.data or patient.data["user_id"] != current_user["id"]:
            from fastapi import HTTPException, status
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")
    
    supabase = get_supabase_client()
    response = supabase.table("prescriptions").select(
        "*, doctors(*, profiles(*)), prescription_items(*)"
    ).eq("patient_id", patient_id).order("created_at", desc=True).execute()
    
    return response.data if response.data else []
