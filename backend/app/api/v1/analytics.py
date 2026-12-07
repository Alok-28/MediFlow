"""
Analytics API endpoints
"""
from fastapi import APIRouter, Depends, Query
from typing import Optional

from app.services.analytics_service import AnalyticsService
from app.core.dependencies import get_current_user, require_staff

router = APIRouter()


@router.get("/dashboard")
async def get_analytics_dashboard(
    clinic_id: Optional[str] = Query(None, description="Filter by clinic ID"),
    current_user: dict = Depends(require_staff)
):
    """
    Get comprehensive dashboard analytics (Staff only)
    
    Returns:
    - Total clinics, doctors, patients
    - Appointments today and this month
    - Completed and cancelled appointments
    - Doctor utilization rate
    - Appointments trend (last 7 days)
    """
    service = AnalyticsService()
    return await service.get_dashboard_analytics(clinic_id)


@router.get("/doctor/{doctor_id}/performance")
async def get_doctor_performance(
    doctor_id: str,
    current_user: dict = Depends(require_staff)
):
    """
    Get performance metrics for a specific doctor (Staff only)
    
    Returns:
    - Total appointments
    - Completed and cancelled appointments
    - Completion rate
    - Average rating
    - Total reviews
    """
    service = AnalyticsService()
    return await service.get_doctor_performance(doctor_id)
