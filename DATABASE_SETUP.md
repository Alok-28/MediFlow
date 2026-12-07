# MediFlow Database Setup Guide

## Prerequisites
- Supabase account (https://supabase.com)
- Project created in Supabase

## Step 1: Get Your Supabase Credentials

1. Go to your Supabase project dashboard
2. Navigate to **Settings** → **API**
3. Copy the following:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon/public key** (for frontend)
   - **service_role key** (for backend - keep this secret!)

## Step 2: Execute Database Schema

1. In your Supabase dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy the entire contents of `database/schema.sql`
4. Paste into the SQL Editor
5. Click **Run** or press `Ctrl+Enter`

This will create:
- ✅ All 14 tables (profiles, clinics, patients, doctors, appointments, etc.)
- ✅ All indexes for performance
- ✅ Triggers for automatic `updated_at` timestamps
- ✅ Row Level Security (RLS) policies
- ✅ Sample clinic data

## Step 3: Create Storage Buckets

### For Prescriptions:
1. Go to **Storage** in Supabase dashboard
2. Click **New Bucket**
3. Name: `prescriptions`
4. Make it **Public** ✓
5. Click **Create Bucket**

### For Documents:
1. Click **New Bucket**
2. Name: `documents`
3. Make it **Public** ✓
4. Click **Create Bucket**

## Step 4: Configure Backend Environment

1. Copy `.env.example` to `.env` in the backend folder
2. Update with your credentials:

```env
# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-service-role-key-here

# JWT Configuration  
JWT_SECRET_KEY=generate-a-random-secret-key-here
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# Email (Optional for now)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

### Generate JWT Secret Key:
Run this in Python:
```python
import secrets
print(secrets.token_urlsafe(32))
```

## Step 5: Configure Frontend Environment

Update `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000/api
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key-here
VITE_GOOGLE_MAPS_API_KEY=AIzaSyA7BbOg23mnCbGIEXG25MvC0ZongQ80Zy0
```

## Step 6: Install Backend Dependencies

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
# or
source venv/bin/activate  # Mac/Linux

pip install -r requirements.txt
```

## Step 7: Run Backend

```bash
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be available at: http://localhost:8000
API Docs: http://localhost:8000/api/docs

## Step 8: Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend will be available at: http://localhost:5173

## Database Tables Overview

| Table | Description |
|-------|-------------|
| `profiles` | Main user table linked to Supabase Auth |
| `clinics` | Hospital/clinic information |
| `patients` | Patient profiles and medical info |
| `doctors` | Doctor profiles and credentials |
| `doctor_availability` | Doctor working hours by day |
| `appointments` | Appointment bookings |
| `checkins` | Patient check-in records |
| `medical_records` | Consultation notes and diagnosis |
| `prescriptions` | Prescription PDFs and details |
| `prescription_items` | Individual medicines in prescriptions |
| `documents` | Patient uploaded documents |
| `notifications` | In-app notifications |
| `reviews` | Patient reviews for doctors/clinics |
| `audit_logs` | System activity tracking |

## Security Features Enabled

✅ **Row Level Security (RLS)** - Users can only access their own data
✅ **Role-Based Access Control** - Different permissions for patients, doctors, staff
✅ **JWT Authentication** - Secure token-based auth
✅ **Password Hashing** - Bcrypt hashing for passwords
✅ **Audit Logging** - Track all important actions

## Testing the Setup

### 1. Check Backend Health:
```bash
curl http://localhost:8000/health
```

### 2. Check Database Connection:
```bash
curl http://localhost:8000/health/database
```

### 3. Test Registration:
```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123",
    "full_name": "Test User",
    "role": "patient"
  }'
```

### 4. Test Login:
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123"
  }'
```

## Troubleshooting

### Backend won't start:
- Check `.env` file exists and has correct values
- Ensure virtual environment is activated
- Run `pip install -r requirements.txt` again

### Database connection errors:
- Verify SUPABASE_URL and SUPABASE_KEY in `.env`
- Check Supabase project is active
- Ensure service_role key is used (not anon key)

### Frontend API errors:
- Check VITE_API_URL points to backend
- Verify backend is running on port 8000
- Check browser console for CORS errors

### Authentication issues:
- Verify JWT_SECRET_KEY is set in backend `.env`
- Check Supabase Auth is enabled in dashboard
- Ensure email confirmation is disabled for testing

## Next Steps

1. ✅ Create test users with different roles
2. ✅ Test appointment booking flow
3. ✅ Upload sample documents
4. ✅ Test prescription generation
5. ✅ Configure email notifications (optional)

## Production Deployment Notes

Before deploying to production:
- [ ] Change JWT_SECRET_KEY to a strong secret
- [ ] Set DEBUG=False in backend
- [ ] Configure proper CORS origins
- [ ] Enable email confirmation in Supabase Auth
- [ ] Set up proper SSL certificates
- [ ] Configure production email SMTP
- [ ] Set up monitoring and logging
- [ ] Enable rate limiting
- [ ] Configure backup strategy

## Support

For issues or questions:
1. Check Supabase dashboard for errors
2. Review backend logs: `uvicorn` output
3. Check browser console for frontend errors
4. Verify all environment variables are set correctly
