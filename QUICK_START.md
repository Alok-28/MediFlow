# MediFlow Quick Start Guide

## 🎯 Overview

MediFlow is a complete healthcare SaaS platform with:
- ✅ **Frontend**: React + TypeScript + Tailwind CSS
- ✅ **Backend**: FastAPI with Clean Architecture
- ✅ **Database**: Supabase PostgreSQL

## 📋 Prerequisites

Before starting:
- [ ] Node.js 18+ installed
- [ ] Python 3.10+ installed
- [ ] Supabase account created
- [ ] Git installed

## 🏗️ Step 1: Fix Project Structure (IMPORTANT!)

You currently have a **duplicate nested folder** that must be fixed first.

### Option A: Run Automated Script (Recommended)

1. Right-click on `fix_structure.ps1`
2. Select "Run with PowerShell"
3. Type `YES` when prompted
4. Close and reopen VSCode to `C:\Users\Alok\MediFlow`

### Option B: Manual Fix

```powershell
# 1. Copy frontend to root (if not already there)
xcopy /E /I "MediFlow\frontend" "frontend"

# 2. Delete the duplicate nested folder
rmdir /s /q "MediFlow"

# 3. Close and reopen VSCode to: C:\Users\Alok\MediFlow
```

**After cleanup, verify structure:**
```
C:\Users\Alok\MediFlow\
├── backend/              ✓
├── frontend/             ✓
├── database/             ✓
└── QUICK_START.md
```

## 🗄️ Step 2: Setup Database

### 2.1 Create Supabase Project

1. Go to https://supabase.com
2. Click "New Project"
3. Choose organization
4. Enter project name: `mediflow`
5. Create a strong database password
6. Select region closest to you
7. Click "Create new project"
8. Wait 2-3 minutes for provisioning

### 2.2 Get Credentials

1. Go to **Settings** → **API**
2. Copy these values:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: For frontend
   - **service_role key**: For backend (keep secret!)

### 2.3 Execute Database Schema

1. In Supabase dashboard, go to **SQL Editor**
2. Click **New Query**
3. Open `database/schema.sql` from your project
4. Copy ALL content and paste into SQL Editor
5. Click **Run** or press `Ctrl+Enter`
6. Wait for success message

This creates:
- ✅ 14 tables (profiles, clinics, patients, doctors, appointments, etc.)
- ✅ Indexes for performance
- ✅ Triggers for timestamps
- ✅ Row Level Security policies
- ✅ Sample clinic data

### 2.4 Create Storage Buckets

**For Prescriptions:**
1. Go to **Storage** in Supabase
2. Click **New Bucket**
3. Name: `prescriptions`
4. Make it **Public** ✓
5. Click **Create Bucket**

**For Documents:**
1. Click **New Bucket**
2. Name: `documents`
3. Make it **Public** ✓
4. Click **Create Bucket**

## 🔧 Step 3: Configure Backend

### 3.1 Setup Environment

```bash
cd backend

# Create .env file
copy .env.example .env

# Edit .env with your credentials
notepad .env
```

**Update these in .env:**
```env
# From Supabase Settings → API
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-service-role-key-here

# Generate new secret:
# python -c "import secrets; print(secrets.token_urlsafe(32))"
JWT_SECRET_KEY=generate-a-random-secret-key-here
```

### 3.2 Create Virtual Environment

```bash
# Create venv
python -m venv venv

# Activate it
# Windows:
venv\Scripts\activate

# Mac/Linux:
source venv/bin/activate
```

### 3.3 Install Dependencies

```bash
pip install -r requirements.txt
```

This installs:
- FastAPI + Uvicorn
- Supabase client
- JWT authentication
- ReportLab (PDF generation)
- Pydantic V2
- And more...

## 🎨 Step 4: Configure Frontend

```bash
cd frontend

# Install dependencies
npm install
```

**Update frontend/.env:**
```env
VITE_API_URL=http://localhost:8000/api
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key-here
VITE_GOOGLE_MAPS_API_KEY=AIzaSyA7BbOg23mnCbGIEXG25MvC0ZongQ80Zy0
```

## 🚀 Step 5: Run the Application

### Terminal 1: Run Backend

```bash
cd backend
venv\Scripts\activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Backend URLs:**
- API: http://localhost:8000
- Docs: http://localhost:8000/api/docs
- Health: http://localhost:8000/health

### Terminal 2: Run Frontend

```bash
cd frontend
npm run dev
```

**Frontend URL:**
- App: http://localhost:5173

## ✅ Step 6: Test the Application

### 6.1 Test Backend Health

Open browser: http://localhost:8000/health

Should see:
```json
{
  "status": "healthy",
  "service": "MediFlow API",
  "version": "1.0.0"
}
```

### 6.2 Test Database Connection

http://localhost:8000/health/database

Should see:
```json
{
  "status": "healthy",
  "database": "connected",
  "message": "Database connection successful"
}
```

### 6.3 Explore API Documentation

http://localhost:8000/api/docs

This shows all available endpoints with:
- Request/response schemas
- Try it out functionality
- Authentication setup

### 6.4 Test Frontend

1. Open http://localhost:5173
2. Should see landing page with:
   - Premium hero section
   - Google Maps background
   - iPhone mockup with 4 screens
   - Feature sections
   - Footer

3. Click "Get Started" → Should go to login page
4. Try registering a new user

## 🎭 Step 7: Create Test Users

### Using API Docs (http://localhost:8000/api/docs):

1. Expand `POST /api/auth/register`
2. Click "Try it out"
3. Enter test data:

**Patient:**
```json
{
  "email": "patient@test.com",
  "password": "Test1234",
  "full_name": "John Patient",
  "phone": "1234567890",
  "role": "patient"
}
```

**Doctor:**
```json
{
  "email": "doctor@test.com",
  "password": "Test1234",
  "full_name": "Dr. Sarah Smith",
  "phone": "0987654321",
  "role": "doctor"
}
```

**Admin:**
```json
{
  "email": "admin@test.com",
  "password": "Test1234",
  "full_name": "Admin User",
  "phone": "5555555555",
  "role": "clinic_admin"
}
```

4. Click "Execute"
5. Copy the `access_token` from response
6. Click "Authorize" button (top right)
7. Paste token: `Bearer <your-token>`
8. Now you can test protected endpoints!

## 📊 Test Key Features

### 1. Find Nearby Clinics

```
GET /api/clinics/nearby?latitude=28.6139&longitude=77.2090&radius_km=10
```

### 2. Get Available Slots

```
GET /api/doctors/{doctor_id}/available-slots?date=2024-01-20
```

### 3. Book Appointment

```
POST /api/appointments
{
  "patient_id": "...",
  "doctor_id": "...",
  "clinic_id": "...",
  "appointment_date": "2024-01-20",
  "start_time": "10:00:00",
  "end_time": "10:30:00"
}
```

### 4. Create Prescription (Doctors only)

```
POST /api/prescriptions
{
  "patient_id": "...",
  "doctor_id": "...",
  "appointment_id": "...",
  "instructions": "Take after meals",
  "items": [
    {
      "medicine_name": "Paracetamol",
      "dosage": "500mg",
      "frequency": "Twice daily",
      "duration": "5 days"
    }
  ]
}
```

### 5. View Analytics Dashboard

```
GET /api/analytics/dashboard
```

## 🐛 Troubleshooting

### Backend won't start

**Error: `ModuleNotFoundError`**
```bash
# Ensure venv is activated
venv\Scripts\activate

# Reinstall dependencies
pip install -r requirements.txt
```

**Error: `Connection refused`**
- Check SUPABASE_URL in .env
- Verify SUPABASE_KEY (use service_role, not anon)
- Check Supabase project is active

### Frontend won't start

**Error: `Cannot find module`**
```bash
# Delete and reinstall
rmdir /s /q node_modules
npm install
```

**Error: `CORS error in browser`**
- Verify backend is running on port 8000
- Check VITE_API_URL in frontend/.env
- Restart both servers

### Database connection errors

1. Go to Supabase dashboard
2. Settings → API
3. Verify Project URL is correct
4. Copy service_role key (not anon key)
5. Update backend/.env
6. Restart backend

### Authentication errors

1. Verify JWT_SECRET_KEY is set in backend/.env
2. Generate new one if needed:
   ```bash
   python -c "import secrets; print(secrets.token_urlsafe(32))"
   ```
3. Restart backend

## 📱 Frontend Features

- ✅ Landing page with Google Maps hero
- ✅ Interactive iPhone mockup (4 screens)
- ✅ Authentication (Login/Register)
- ✅ Role-based dashboards
- ✅ Patient management
- ✅ Doctor management
- ✅ Appointment booking with conflict detection
- ✅ Prescription viewing
- ✅ Analytics charts
- ✅ Notifications
- ✅ User settings

## 🔧 Backend Features

- ✅ Clean Architecture (Routes → Services → Repositories)
- ✅ JWT Authentication with RBAC
- ✅ Dynamic slot generation (no stored slots)
- ✅ Real-time conflict detection
- ✅ Prescription PDF generation with ReportLab
- ✅ Nearby clinic search with Haversine formula
- ✅ Comprehensive analytics
- ✅ Request logging and error handling
- ✅ OpenAPI documentation
- ✅ Health check endpoints

## 📚 Next Steps

1. **Customize Branding**
   - Update clinic name in database
   - Add your logo
   - Customize color scheme

2. **Add Real Data**
   - Add more clinics via API
   - Create doctor profiles
   - Set doctor availability

3. **Configure Email**
   - Get SMTP credentials
   - Update backend/.env
   - Test notification emails

4. **Deploy to Production**
   - Choose hosting (Vercel, AWS, etc.)
   - Configure environment variables
   - Set up SSL certificates
   - Enable monitoring

## 🆘 Support

**Common Issues:**

1. White screen on frontend
   - Check browser console
   - Verify backend is running
   - Check VITE_API_URL is correct

2. 401 Unauthorized errors
   - Re-login to get fresh token
   - Verify token in Authorization header

3. 404 errors
   - Check API endpoint URLs
   - Verify backend routes in /api/docs

4. Database errors
   - Check RLS policies in Supabase
   - Verify service_role key is used
   - Check table names match schema

**Still stuck?**
- Review backend logs in terminal
- Check Network tab in browser DevTools
- Test endpoints in /api/docs
- Verify all environment variables are set

## 🎉 You're Ready!

Your MediFlow platform is now running with:
- ✅ Professional landing page
- ✅ Complete authentication
- ✅ Healthcare management features
- ✅ Production-ready backend
- ✅ Clean architecture
- ✅ Full API documentation

Happy coding! 🚀
