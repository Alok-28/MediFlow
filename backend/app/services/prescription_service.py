"""
Prescription service - handles prescription creation and PDF generation
"""
from typing import Dict, Any, List, Optional
from datetime import datetime
from fastapi import HTTPException, status
from io import BytesIO
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT

from app.database.supabase_client import get_supabase_client
from app.schemas.prescription import PrescriptionCreate
from app.core.config import settings


class PrescriptionService:
    """Prescription service with PDF generation"""
    
    def __init__(self):
        self.supabase = get_supabase_client()
    
    async def create_prescription(self, data: PrescriptionCreate, doctor_id: str) -> Dict[str, Any]:
        """
        Create prescription with items and generate PDF
        """
        # Verify patient exists
        patient_response = self.supabase.table("patients").select(
            "*, profiles(*)"
        ).eq("id", data.patient_id).execute()
        
        if not patient_response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Patient not found"
            )
        
        patient = patient_response.data[0]
        
        # Verify doctor exists
        doctor_response = self.supabase.table("doctors").select(
            "*, profiles(*), clinics(*)"
        ).eq("id", data.doctor_id).execute()
        
        if not doctor_response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Doctor not found"
            )
        
        doctor = doctor_response.data[0]
        
        # Create prescription record
        prescription_data = {
            "patient_id": data.patient_id,
            "doctor_id": data.doctor_id,
            "appointment_id": data.appointment_id,
            "instructions": data.instructions
        }
        
        prescription_response = self.supabase.table("prescriptions").insert(prescription_data).execute()
        
        if not prescription_response.data:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to create prescription"
            )
        
        prescription = prescription_response.data[0]
        prescription_id = prescription["id"]
        
        # Create prescription items
        items = []
        for item in data.items:
            item_data = {
                "prescription_id": prescription_id,
                "medicine_name": item.medicine_name,
                "dosage": item.dosage,
                "frequency": item.frequency,
                "duration": item.duration
            }
            
            item_response = self.supabase.table("prescription_items").insert(item_data).execute()
            if item_response.data:
                items.append(item_response.data[0])
        
        # Generate PDF
        pdf_buffer = await self.generate_prescription_pdf(prescription, patient, doctor, items)
        
        # Upload to Supabase Storage
        filename = f"prescription_{prescription_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
        
        try:
            upload_response = self.supabase.storage.from_(settings.PRESCRIPTIONS_BUCKET).upload(
                filename,
                pdf_buffer.getvalue(),
                {"content-type": "application/pdf"}
            )
            
            # Get public URL
            pdf_url = self.supabase.storage.from_(settings.PRESCRIPTIONS_BUCKET).get_public_url(filename)
            
            # Update prescription with PDF URL
            self.supabase.table("prescriptions").update(
                {"pdf_url": pdf_url}
            ).eq("id", prescription_id).execute()
            
            prescription["pdf_url"] = pdf_url
            
        except Exception as e:
            print(f"Failed to upload PDF: {str(e)}")
            # Continue without PDF URL
        
        prescription["items"] = items
        
        return prescription
    
    async def generate_prescription_pdf(
        self,
        prescription: Dict[str, Any],
        patient: Dict[str, Any],
        doctor: Dict[str, Any],
        items: List[Dict[str, Any]]
    ) -> BytesIO:
        """
        Generate prescription PDF using ReportLab
        """
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=A4, rightMargin=0.5*inch, leftMargin=0.5*inch, 
                              topMargin=0.5*inch, bottomMargin=0.5*inch)
        
        elements = []
        styles = getSampleStyleSheet()
        
        # Custom styles
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=20,
            textColor=colors.HexColor('#2FA084'),
            alignment=TA_CENTER,
            spaceAfter=12
        )
        
        heading_style = ParagraphStyle(
            'CustomHeading',
            parent=styles['Heading2'],
            fontSize=14,
            textColor=colors.HexColor('#1F6F5F'),
            spaceAfter=10,
            spaceBefore=15
        )
        
        # Header - Clinic Info
        clinic = doctor.get("clinics", {})
        clinic_name = clinic.get("name", "Healthcare Clinic")
        clinic_address = clinic.get("address", "")
        clinic_phone = clinic.get("phone", "")
        
        elements.append(Paragraph(clinic_name, title_style))
        elements.append(Paragraph(clinic_address, styles['Normal']))
        elements.append(Paragraph(f"Phone: {clinic_phone}", styles['Normal']))
        elements.append(Spacer(1, 0.3*inch))
        
        # Prescription Title
        elements.append(Paragraph("PRESCRIPTION", heading_style))
        elements.append(Spacer(1, 0.2*inch))
        
        # Patient Information
        patient_profile = patient.get("profiles", {})
        patient_data = [
            ["Patient Name:", patient_profile.get("full_name", "N/A")],
            ["Patient ID:", patient.get("id", "N/A")[:8]],
            ["Date:", datetime.now().strftime("%B %d, %Y")],
            ["Age:", self._calculate_age(patient.get("dob", "")) if patient.get("dob") else "N/A"],
            ["Gender:", patient.get("gender", "N/A").capitalize()],
            ["Blood Group:", patient.get("blood_group", "N/A")]
        ]
        
        patient_table = Table(patient_data, colWidths=[2*inch, 4*inch])
        patient_table.setStyle(TableStyle([
            ('ALIGN', (0, 0), (0, -1), 'RIGHT'),
            ('ALIGN', (1, 0), (1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ]))
        
        elements.append(patient_table)
        elements.append(Spacer(1, 0.3*inch))
        
        # Medicines
        elements.append(Paragraph("Medications", heading_style))
        
        medicine_data = [["#", "Medicine", "Dosage", "Frequency", "Duration"]]
        
        for idx, item in enumerate(items, 1):
            medicine_data.append([
                str(idx),
                item["medicine_name"],
                item["dosage"],
                item["frequency"],
                item["duration"]
            ])
        
        medicine_table = Table(medicine_data, colWidths=[0.4*inch, 2.2*inch, 1.3*inch, 1.3*inch, 1*inch])
        medicine_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2FA084')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 11),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 1, colors.grey),
            ('FONTSIZE', (0, 1), (-1, -1), 9),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F5F5F5')])
        ]))
        
        elements.append(medicine_table)
        elements.append(Spacer(1, 0.3*inch))
        
        # Instructions
        if prescription.get("instructions"):
            elements.append(Paragraph("Instructions", heading_style))
            elements.append(Paragraph(prescription["instructions"], styles['Normal']))
            elements.append(Spacer(1, 0.3*inch))
        
        # Doctor Signature
        elements.append(Spacer(1, 0.5*inch))
        
        doctor_profile = doctor.get("profiles", {})
        signature_data = [
            ["", ""],
            ["", "____________________________"],
            ["", f"Dr. {doctor_profile.get('full_name', 'Unknown')}"],
            ["", f"{doctor.get('specialization', '')}"],
            ["", f"License: {doctor.get('qualification', 'N/A')}"]
        ]
        
        signature_table = Table(signature_data, colWidths=[4*inch, 2.5*inch])
        signature_table.setStyle(TableStyle([
            ('ALIGN', (1, 0), (1, -1), 'CENTER'),
            ('FONTSIZE', (1, 0), (1, -1), 10),
            ('FONTNAME', (1, 2), (1, 2), 'Helvetica-Bold'),
        ]))
        
        elements.append(signature_table)
        
        # Footer
        elements.append(Spacer(1, 0.3*inch))
        footer_style = ParagraphStyle('Footer', parent=styles['Normal'], fontSize=8, 
                                     textColor=colors.grey, alignment=TA_CENTER)
        elements.append(Paragraph("This is a computer-generated prescription", footer_style))
        
        # Build PDF
        doc.build(elements)
        buffer.seek(0)
        
        return buffer
    
    def _calculate_age(self, dob_str: str) -> str:
        """Calculate age from date of birth"""
        try:
            dob = datetime.strptime(dob_str, "%Y-%m-%d")
            today = datetime.now()
            age = today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
            return f"{age} years"
        except:
            return "N/A"
    
    async def get_prescriptions(self, filters: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """Get prescriptions with filters"""
        query = self.supabase.table("prescriptions").select(
            "*, patients(*, profiles(*)), doctors(*, profiles(*)), prescription_items(*)"
        )
        
        if filters:
            for key, value in filters.items():
                if value is not None:
                    query = query.eq(key, value)
        
        response = query.order("created_at", desc=True).execute()
        
        return response.data if response.data else []
    
    async def get_prescription_by_id(self, prescription_id: str) -> Dict[str, Any]:
        """Get single prescription with all details"""
        response = self.supabase.table("prescriptions").select(
            "*, patients(*, profiles(*)), doctors(*, profiles(*)), prescription_items(*)"
        ).eq("id", prescription_id).single().execute()
        
        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Prescription not found"
            )
        
        return response.data
