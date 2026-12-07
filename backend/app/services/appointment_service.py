"""
Appointment service - handles booking, conflict detection, and slot generation
"""
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta, time
from fastapi import HTTPException, status

from app.database.supabase_client import get_supabase_client
from app.schemas.appointment import AppointmentCreate, AppointmentUpdate


class AppointmentService:
    """Appointment service with conflict detection and slot generation"""
    
    def __init__(self):
        self.supabase = get_supabase_client()
    
    async def get_available_slots(self, doctor_id: str, date: str) -> List[Dict[str, Any]]:
        """
        Generate available time slots for a doctor on a specific date
        Dynamic slot generation - no slots stored in database
        """
        try:
            # Parse date
            appointment_date = datetime.strptime(date, "%Y-%m-%d")
            day_of_week = appointment_date.weekday()  # 0=Monday, 6=Sunday
            
            # Get doctor availability for this day
            availability_response = self.supabase.table("doctor_availability").select("*").eq(
                "doctor_id", doctor_id
            ).eq("day_of_week", day_of_week).execute()
            
            if not availability_response.data:
                return []
            
            availability = availability_response.data[0]
            start_time_str = availability["start_time"]
            end_time_str = availability["end_time"]
            slot_duration = availability.get("slot_duration", 30)  # Default 30 minutes
            
            # Convert times
            start_time = datetime.strptime(start_time_str, "%H:%M:%S").time()
            end_time = datetime.strptime(end_time_str, "%H:%M:%S").time()
            
            # Generate all possible slots
            slots = []
            current_time = datetime.combine(appointment_date.date(), start_time)
            end_datetime = datetime.combine(appointment_date.date(), end_time)
            
            while current_time + timedelta(minutes=slot_duration) <= end_datetime:
                slot_start = current_time.time()
                slot_end = (current_time + timedelta(minutes=slot_duration)).time()
                
                slots.append({
                    "start_time": slot_start.strftime("%H:%M:%S"),
                    "end_time": slot_end.strftime("%H:%M:%S"),
                    "is_available": True
                })
                
                current_time += timedelta(minutes=slot_duration)
            
            # Get existing appointments for this date
            appointments_response = self.supabase.table("appointments").select("start_time, end_time").eq(
                "doctor_id", doctor_id
            ).eq("appointment_date", date).in_(
                "status", ["scheduled", "checked_in", "in_progress"]
            ).execute()
            
            # Mark booked slots as unavailable
            if appointments_response.data:
                for appointment in appointments_response.data:
                    appt_start = appointment["start_time"]
                    appt_end = appointment["end_time"]
                    
                    for slot in slots:
                        if slot["start_time"] == appt_start:
                            slot["is_available"] = False
            
            return slots
            
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Failed to generate slots: {str(e)}"
            )
    
    async def check_conflict(self, doctor_id: str, appointment_date: str, start_time: str, end_time: str, exclude_id: Optional[str] = None) -> bool:
        """
        Check if there's a time conflict for appointment booking
        Returns True if conflict exists
        """
        query = self.supabase.table("appointments").select("id").eq(
            "doctor_id", doctor_id
        ).eq("appointment_date", appointment_date).in_(
            "status", ["scheduled", "checked_in", "in_progress"]
        )
        
        # Exclude specific appointment (for rescheduling)
        if exclude_id:
            query = query.neq("id", exclude_id)
        
        # Check for time overlap
        # Conflict if: (new_start < existing_end AND new_end > existing_start)
        query = query.lt("start_time", end_time).gt("end_time", start_time)
        
        response = query.execute()
        
        return len(response.data) > 0 if response.data else False
    
    async def create_appointment(self, data: AppointmentCreate, created_by: str) -> Dict[str, Any]:
        """
        Create appointment with conflict detection
        """
        # Check for conflicts
        has_conflict = await self.check_conflict(
            data.doctor_id,
            data.appointment_date,
            data.start_time,
            data.end_time
        )
        
        if has_conflict:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Appointment slot unavailable - time conflict detected"
            )
        
        # Verify patient exists
        patient_response = self.supabase.table("patients").select("id").eq("id", data.patient_id).execute()
        if not patient_response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Patient not found"
            )
        
        # Verify doctor exists
        doctor_response = self.supabase.table("doctors").select("id").eq("id", data.doctor_id).execute()
        if not doctor_response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Doctor not found"
            )
        
        # Verify clinic exists
        clinic_response = self.supabase.table("clinics").select("id").eq("id", data.clinic_id).execute()
        if not clinic_response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Clinic not found"
            )
        
        # Create appointment
        appointment_data = {
            "patient_id": data.patient_id,
            "doctor_id": data.doctor_id,
            "clinic_id": data.clinic_id,
            "appointment_date": data.appointment_date,
            "start_time": data.start_time,
            "end_time": data.end_time,
            "status": "scheduled"
        }
        
        response = self.supabase.table("appointments").insert(appointment_data).execute()
        
        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to create appointment"
            )
        
        return response.data[0]
    
    async def get_appointments(self, filters: Optional[Dict[str, Any]] = None, user_role: str = None, user_id: str = None) -> List[Dict[str, Any]]:
        """Get appointments with role-based filtering"""
        query = self.supabase.table("appointments").select(
            "*, patients(*, profiles(*)), doctors(*, profiles(*)), clinics(*)"
        )
        
        # Apply role-based filters
        if user_role == "patient":
            # Find patient record for this user
            patient_response = self.supabase.table("patients").select("id").eq("user_id", user_id).execute()
            if patient_response.data:
                query = query.eq("patient_id", patient_response.data[0]["id"])
            else:
                return []
        
        elif user_role == "doctor":
            # Find doctor record for this user
            doctor_response = self.supabase.table("doctors").select("id").eq("user_id", user_id).execute()
            if doctor_response.data:
                query = query.eq("doctor_id", doctor_response.data[0]["id"])
            else:
                return []
        
        elif user_role == "receptionist":
            # Receptionists see appointments for their clinic
            # Get receptionist's clinic_id from profiles
            profile_response = self.supabase.table("profiles").select("clinic_id").eq("id", user_id).execute()
            if profile_response.data and profile_response.data[0].get("clinic_id"):
                query = query.eq("clinic_id", profile_response.data[0]["clinic_id"])
            else:
                return []
        
        # Apply additional filters
        if filters:
            for key, value in filters.items():
                if value is not None:
                    query = query.eq(key, value)
        
        response = query.order("appointment_date", desc=True).order("start_time", desc=True).execute()
        
        return response.data if response.data else []
    
    async def update_appointment(self, appointment_id: str, data: AppointmentUpdate) -> Dict[str, Any]:
        """Update appointment"""
        update_data = {k: v for k, v in data.dict().items() if v is not None}
        
        if not update_data:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No fields to update"
            )
        
        response = self.supabase.table("appointments").update(update_data).eq("id", appointment_id).execute()
        
        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Appointment not found"
            )
        
        return response.data[0]
    
    async def cancel_appointment(self, appointment_id: str) -> Dict[str, Any]:
        """Cancel appointment"""
        response = self.supabase.table("appointments").update(
            {"status": "cancelled"}
        ).eq("id", appointment_id).execute()
        
        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Appointment not found"
            )
        
        return response.data[0]
    
    async def reschedule_appointment(self, appointment_id: str, new_date: str, new_start_time: str, new_end_time: str) -> Dict[str, Any]:
        """
        Reschedule appointment with conflict detection
        """
        # Get existing appointment
        existing = self.supabase.table("appointments").select("*").eq("id", appointment_id).execute()
        
        if not existing.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Appointment not found"
            )
        
        appointment = existing.data[0]
        
        # Check for conflicts (excluding current appointment)
        has_conflict = await self.check_conflict(
            appointment["doctor_id"],
            new_date,
            new_start_time,
            new_end_time,
            exclude_id=appointment_id
        )
        
        if has_conflict:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="New time slot unavailable - conflict detected"
            )
        
        # Update appointment
        response = self.supabase.table("appointments").update({
            "appointment_date": new_date,
            "start_time": new_start_time,
            "end_time": new_end_time,
            "status": "rescheduled"
        }).eq("id", appointment_id).execute()
        
        return response.data[0]
    
    async def checkin(self, appointment_id: str, checked_in_by: str) -> Dict[str, Any]:
        """Check-in patient for appointment"""
        # Update appointment status
        appointment_response = self.supabase.table("appointments").update(
            {"status": "checked_in"}
        ).eq("id", appointment_id).execute()
        
        if not appointment_response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Appointment not found"
            )
        
        # Create check-in record
        checkin_data = {
            "appointment_id": appointment_id,
            "checked_in_by": checked_in_by
        }
        
        checkin_response = self.supabase.table("checkins").insert(checkin_data).execute()
        
        return appointment_response.data[0]
