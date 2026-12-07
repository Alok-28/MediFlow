"""
Appointments API endpoints
"""
from fastapi import APIRouter, Depends, Query
from typing import Optional, List

from app.schemas.appointment import (
    AppointmentCreate, AppointmentUpdate, AppointmentResponse,
    AppointmentRescheduleRequest, CheckInRequest
)
from app.schemas.doctor import AvailableSlotsResponse
from app.services.appointment_service import AppointmentService
from app.core.dependencies import get_current_user, require_staff

router = APIRouter()


@router.post("/", response_model=AppointmentResponse)
async def create_appointment(
    data: AppointmentCreate,
    current_user: dict = Depends(get_current_user)
):
    """
    Create a new appointment with conflict detection
    """
    service = AppointmentService()
    return await service.create_appointment(data, current_user["id"])


@router.get("/", response_model=List[AppointmentResponse])
async def get_appointments(
    status: Optional[str] = Query(None, description="Filter by status"),
    patient_id: Optional[str] = Query(None, description="Filter by patient ID"),
    doctor_id: Optional[str] = Query(None, description="Filter by doctor ID"),
    clinic_id: Optional[str] = Query(None, description="Filter by clinic ID"),
    current_user: dict = Depends(get_current_user)
):
    """
    Get appointments with role-based filtering
    """
    service = AppointmentService()
    
    filters = {}
    if status:
        filters["status"] = status
    if patient_id:
        filters["patient_id"] = patient_id
    if doctor_id:
        filters["doctor_id"] = doctor_id
    if clinic_id:
        filters["clinic_id"] = clinic_id
    
    return await service.get_appointments(
        filters=filters,
        user_role=current_user["role"],
        user_id=current_user["id"]
    )


@router.get("/{appointment_id}", response_model=AppointmentResponse)
async def get_appointment(
    appointment_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    Get appointment by ID
    """
    service = AppointmentService()
    # This would need implementation in service
    # For now, using get_appointments with filter
    appointments = await service.get_appointments(
        filters={"id": appointment_id},
        user_role=current_user["role"],
        user_id=current_user["id"]
    )
    
    if not appointments:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found")
    
    return appointments[0]


@router.put("/{appointment_id}", response_model=AppointmentResponse)
async def update_appointment(
    appointment_id: str,
    data: AppointmentUpdate,
    current_user: dict = Depends(get_current_user)
):
    """
    Update appointment
    """
    service = AppointmentService()
    return await service.update_appointment(appointment_id, data)


@router.post("/{appointment_id}/cancel", response_model=AppointmentResponse)
async def cancel_appointment(
    appointment_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    Cancel appointment
    """
    service = AppointmentService()
    return await service.cancel_appointment(appointment_id)


@router.post("/{appointment_id}/reschedule", response_model=AppointmentResponse)
async def reschedule_appointment(
    appointment_id: str,
    data: AppointmentRescheduleRequest,
    current_user: dict = Depends(get_current_user)
):
    """
    Reschedule appointment with conflict detection
    """
    service = AppointmentService()
    return await service.reschedule_appointment(
        appointment_id,
        data.appointment_date,
        data.start_time,
        data.end_time
    )


@router.post("/{appointment_id}/checkin")
async def checkin_appointment(
    appointment_id: str,
    current_user: dict = Depends(require_staff)
):
    """
    Check-in patient for appointment (Staff only)
    """
    service = AppointmentService()
    return await service.checkin(appointment_id, current_user["id"])
