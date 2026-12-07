"""
Analytics service - provides dashboard statistics and insights
"""
from typing import Dict, Any, Optional
from datetime import datetime, timedelta

from app.database.supabase_client import get_supabase_client


class AnalyticsService:
    """Analytics and reporting service"""
    
    def __init__(self):
        self.supabase = get_supabase_client()
    
    async def get_dashboard_analytics(self, clinic_id: Optional[str] = None) -> Dict[str, Any]:
        """
        Get comprehensive dashboard analytics
        """
        today = datetime.now().date()
        month_start = today.replace(day=1)
        
        analytics = {}
        
        # Total counts
        clinics_response = self.supabase.table("clinics").select("id", count="exact").execute()
        analytics["total_clinics"] = clinics_response.count if hasattr(clinics_response, 'count') else 0
        
        doctors_query = self.supabase.table("doctors").select("id", count="exact")
        if clinic_id:
            doctors_query = doctors_query.eq("clinic_id", clinic_id)
        doctors_response = doctors_query.execute()
        analytics["total_doctors"] = doctors_response.count if hasattr(doctors_response, 'count') else 0
        
        patients_response = self.supabase.table("patients").select("id", count="exact").execute()
        analytics["total_patients"] = patients_response.count if hasattr(patients_response, 'count') else 0
        
        # Appointments today
        appts_today_query = self.supabase.table("appointments").select("id", count="exact").eq(
            "appointment_date", str(today)
        )
        if clinic_id:
            appts_today_query = appts_today_query.eq("clinic_id", clinic_id)
        appts_today_response = appts_today_query.execute()
        analytics["appointments_today"] = appts_today_response.count if hasattr(appts_today_response, 'count') else 0
        
        # Appointments this month
        appts_month_query = self.supabase.table("appointments").select("id", count="exact").gte(
            "appointment_date", str(month_start)
        )
        if clinic_id:
            appts_month_query = appts_month_query.eq("clinic_id", clinic_id)
        appts_month_response = appts_month_query.execute()
        analytics["appointments_this_month"] = appts_month_response.count if hasattr(appts_month_response, 'count') else 0
        
        # Completed appointments
        completed_query = self.supabase.table("appointments").select("id", count="exact").eq(
            "status", "completed"
        )
        if clinic_id:
            completed_query = completed_query.eq("clinic_id", clinic_id)
        completed_response = completed_query.execute()
        analytics["completed_appointments"] = completed_response.count if hasattr(completed_response, 'count') else 0
        
        # Cancelled appointments
        cancelled_query = self.supabase.table("appointments").select("id", count="exact").eq(
            "status", "cancelled"
        )
        if clinic_id:
            cancelled_query = cancelled_query.eq("clinic_id", clinic_id)
        cancelled_response = cancelled_query.execute()
        analytics["cancelled_appointments"] = cancelled_response.count if hasattr(cancelled_response, 'count') else 0
        
        # Doctor utilization rate
        if analytics["total_doctors"] > 0 and analytics["appointments_this_month"] > 0:
            # Assuming each doctor can handle ~100 appointments per month
            max_capacity = analytics["total_doctors"] * 100
            analytics["doctor_utilization_rate"] = round(
                (analytics["appointments_this_month"] / max_capacity) * 100, 2
            )
        else:
            analytics["doctor_utilization_rate"] = 0.0
        
        # Average rating
        ratings_response = self.supabase.table("clinics").select("rating").execute()
        if ratings_response.data:
            ratings = [c["rating"] for c in ratings_response.data if c.get("rating")]
            analytics["average_clinic_rating"] = round(sum(ratings) / len(ratings), 2) if ratings else 0.0
        else:
            analytics["average_clinic_rating"] = 0.0
        
        # Recent appointments trend (last 7 days)
        trend_data = []
        for i in range(6, -1, -1):
            date = today - timedelta(days=i)
            query = self.supabase.table("appointments").select("id", count="exact").eq(
                "appointment_date", str(date)
            )
            if clinic_id:
                query = query.eq("clinic_id", clinic_id)
            response = query.execute()
            count = response.count if hasattr(response, 'count') else 0
            trend_data.append({
                "date": str(date),
                "count": count
            })
        
        analytics["appointments_trend"] = trend_data
        
        return analytics
    
    async def get_doctor_performance(self, doctor_id: str) -> Dict[str, Any]:
        """Get performance metrics for a doctor"""
        # Total appointments
        total_response = self.supabase.table("appointments").select("id", count="exact").eq(
            "doctor_id", doctor_id
        ).execute()
        total_appointments = total_response.count if hasattr(total_response, 'count') else 0
        
        # Completed appointments
        completed_response = self.supabase.table("appointments").select("id", count="exact").eq(
            "doctor_id", doctor_id
        ).eq("status", "completed").execute()
        completed = completed_response.count if hasattr(completed_response, 'count') else 0
        
        # Cancelled appointments
        cancelled_response = self.supabase.table("appointments").select("id", count="exact").eq(
            "doctor_id", doctor_id
        ).eq("status", "cancelled").execute()
        cancelled = cancelled_response.count if hasattr(cancelled_response, 'count') else 0
        
        # Average rating from reviews
        reviews_response = self.supabase.table("reviews").select("rating").eq(
            "doctor_id", doctor_id
        ).execute()
        
        avg_rating = 0.0
        if reviews_response.data:
            ratings = [r["rating"] for r in reviews_response.data]
            avg_rating = round(sum(ratings) / len(ratings), 2) if ratings else 0.0
        
        return {
            "doctor_id": doctor_id,
            "total_appointments": total_appointments,
            "completed_appointments": completed,
            "cancelled_appointments": cancelled,
            "completion_rate": round((completed / total_appointments * 100), 2) if total_appointments > 0 else 0.0,
            "average_rating": avg_rating,
            "total_reviews": len(reviews_response.data) if reviews_response.data else 0
        }
