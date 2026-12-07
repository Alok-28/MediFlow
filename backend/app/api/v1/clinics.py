"""
Clinics API endpoints
"""
from fastapi import APIRouter, Depends, Query
from typing import Optional, List

from app.schemas.clinic import ClinicCreate, ClinicUpdate, ClinicResponse, NearbyClinicRequest
from app.services.clinic_service import ClinicService
from app.core.dependencies import get_current_user, require_staff

router = APIRouter()


@router.post("/", response_model=ClinicResponse)
async def create_clinic(
    data: ClinicCreate,
    current_user: dict = Depends(require_staff)
):
    """
    Create a new clinic (Staff only)
    """
    service = ClinicService()
    return await service.create_clinic(data)


@router.get("/", response_model=List[ClinicResponse])
async def get_clinics():
    """
    Get all clinics
    """
    service = ClinicService()
    return await service.get_clinics()


@router.get("/nearby", response_model=List[ClinicResponse])
async def get_nearby_clinics(
    latitude: float = Query(..., description="User's latitude"),
    longitude: float = Query(..., description="User's longitude"),
    radius_km: float = Query(10.0, description="Search radius in kilometers"),
    specialization: Optional[str] = Query(None, description="Filter by doctor specialization"),
    min_rating: Optional[float] = Query(None, description="Minimum clinic rating")
):
    """
    Find nearby clinics sorted by distance and rating
    """
    service = ClinicService()
    return await service.get_nearby_clinics(
        latitude=latitude,
        longitude=longitude,
        radius_km=radius_km,
        specialization=specialization,
        min_rating=min_rating
    )


@router.get("/{clinic_id}", response_model=ClinicResponse)
async def get_clinic(clinic_id: str):
    """
    Get clinic by ID
    """
    service = ClinicService()
    return await service.get_clinic_by_id(clinic_id)


@router.get("/{clinic_id}/doctors")
async def get_clinic_doctors(clinic_id: str):
    """
    Get all doctors for a clinic
    """
    service = ClinicService()
    return await service.get_clinic_doctors(clinic_id)


@router.put("/{clinic_id}", response_model=ClinicResponse)
async def update_clinic(
    clinic_id: str,
    data: ClinicUpdate,
    current_user: dict = Depends(require_staff)
):
    """
    Update clinic (Staff only)
    """
    service = ClinicService()
    return await service.update_clinic(clinic_id, data)


@router.delete("/{clinic_id}")
async def delete_clinic(
    clinic_id: str,
    current_user: dict = Depends(require_staff)
):
    """
    Delete clinic (Staff only)
    """
    service = ClinicService()
    await service.delete_clinic(clinic_id)
    return {"message": "Clinic deleted successfully"}
