"""
Clinic service - handles clinic operations and nearby search
"""
from typing import List, Dict, Any, Optional
from fastapi import HTTPException, status
import math

from app.database.supabase_client import get_supabase_client
from app.schemas.clinic import ClinicCreate, ClinicUpdate


class ClinicService:
    """Clinic service with nearby search"""
    
    def __init__(self):
        self.supabase = get_supabase_client()
    
    def _calculate_distance(self, lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """
        Calculate distance between two coordinates using Haversine formula
        Returns distance in kilometers
        """
        R = 6371  # Earth's radius in kilometers
        
        lat1_rad = math.radians(lat1)
        lat2_rad = math.radians(lat2)
        delta_lat = math.radians(lat2 - lat1)
        delta_lon = math.radians(lon2 - lon1)
        
        a = math.sin(delta_lat / 2) ** 2 + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(delta_lon / 2) ** 2
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        
        distance = R * c
        return round(distance, 2)
    
    async def get_nearby_clinics(
        self,
        latitude: float,
        longitude: float,
        radius_km: float = 10.0,
        specialization: Optional[str] = None,
        min_rating: Optional[float] = None
    ) -> List[Dict[str, Any]]:
        """
        Find nearby clinics sorted by distance and rating
        """
        # Get all clinics (we'll filter by distance in Python)
        query = self.supabase.table("clinics").select("*")
        
        if min_rating:
            query = query.gte("rating", min_rating)
        
        response = query.execute()
        
        if not response.data:
            return []
        
        # Calculate distances and filter
        clinics_with_distance = []
        
        for clinic in response.data:
            if clinic.get("latitude") and clinic.get("longitude"):
                distance = self._calculate_distance(
                    latitude,
                    longitude,
                    clinic["latitude"],
                    clinic["longitude"]
                )
                
                if distance <= radius_km:
                    clinic["distance_km"] = distance
                    clinics_with_distance.append(clinic)
        
        # Filter by specialization if provided
        if specialization:
            # Get doctors with this specialization
            doctors_response = self.supabase.table("doctors").select("clinic_id").eq(
                "specialization", specialization
            ).execute()
            
            if doctors_response.data:
                clinic_ids = [d["clinic_id"] for d in doctors_response.data]
                clinics_with_distance = [
                    c for c in clinics_with_distance if c["id"] in clinic_ids
                ]
        
        # Sort by distance first, then by rating
        clinics_with_distance.sort(key=lambda x: (x["distance_km"], -x.get("rating", 0)))
        
        return clinics_with_distance
    
    async def create_clinic(self, data: ClinicCreate) -> Dict[str, Any]:
        """Create new clinic"""
        clinic_data = data.dict()
        
        response = self.supabase.table("clinics").insert(clinic_data).execute()
        
        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to create clinic"
            )
        
        return response.data[0]
    
    async def get_clinics(self, filters: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """Get all clinics with optional filters"""
        query = self.supabase.table("clinics").select("*")
        
        if filters:
            for key, value in filters.items():
                if value is not None:
                    query = query.eq(key, value)
        
        response = query.order("rating", desc=True).execute()
        
        return response.data if response.data else []
    
    async def get_clinic_by_id(self, clinic_id: str) -> Dict[str, Any]:
        """Get clinic by ID"""
        response = self.supabase.table("clinics").select("*").eq("id", clinic_id).single().execute()
        
        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Clinic not found"
            )
        
        return response.data
    
    async def get_clinic_doctors(self, clinic_id: str) -> List[Dict[str, Any]]:
        """Get all doctors for a clinic"""
        response = self.supabase.table("doctors").select(
            "*, profiles(*)"
        ).eq("clinic_id", clinic_id).execute()
        
        return response.data if response.data else []
    
    async def update_clinic(self, clinic_id: str, data: ClinicUpdate) -> Dict[str, Any]:
        """Update clinic"""
        update_data = {k: v for k, v in data.dict().items() if v is not None}
        
        if not update_data:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No fields to update"
            )
        
        response = self.supabase.table("clinics").update(update_data).eq("id", clinic_id).execute()
        
        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Clinic not found"
            )
        
        return response.data[0]
    
    async def delete_clinic(self, clinic_id: str) -> bool:
        """Delete clinic"""
        response = self.supabase.table("clinics").delete().eq("id", clinic_id).execute()
        
        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Clinic not found"
            )
        
        return True
