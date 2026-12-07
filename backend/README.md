# MediFlow Backend

Production-grade healthcare SaaS backend built with Clean Architecture principles.

## Architecture

```
app/
├── api/           # API endpoints (Routes)
├── core/          # Configuration and security
├── database/      # Database layer
│   └── repositories/  # Data access layer
├── schemas/       # Pydantic models
├── services/      # Business logic layer
└── main.py        # Application entry point
```

**Flow**: Routes → Services → Repositories → Supabase

## Features

✅ Clean Architecture (separation of concerns)  
✅ JWT Authentication with RBAC  
✅ Dynamic slot generation engine  
✅ Real-time conflict detection  
✅ Prescription PDF generation  
✅ Nearby clinic search with geolocation  
✅ Comprehensive analytics  
✅ Request logging and error handling  
✅ Health check endpoints  
✅ OpenAPI documentation  

## Tech Stack

- **Framework**: FastAPI 0.109.0
- **Database**: Supabase PostgreSQL
- **Authentication**: JWT (python-jose)
- **Password Hashing**: Passlib + Bcrypt
- **PDF Generation**: ReportLab
- **Configuration**: Pydantic Settings

## Setup

### 1. Create Virtual Environment

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# Mac/Linux
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Environment

```bash
# Copy example env file
copy .env.example .env

# Edit .env with your credentials
notepad .env
```

**Required Variables:**
- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_KEY` - Your Supabase service role key
- `JWT_SECRET_KEY` - Generate with: `python -c "import secrets; print(secrets.token_urlsafe(32))"`

### 4. Setup Database

Follow `DATABASE_SETUP.md` to:
1. Create Supabase project
2. Execute `database/schema.sql`
3. Create storage buckets

### 5. Run Server

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Server will be available at:
- **API**: http://localhost:8000
- **Docs**: http://localhost:8000/api/docs
- **ReDoc**: http://localhost:8000/api/redoc

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Clinics
- `GET /api/clinics` - Get all clinics
- `GET /api/clinics/nearby` - Find nearby clinics
- `GET /api/clinics/{id}` - Get clinic details
- `GET /api/clinics/{id}/doctors` - Get clinic doctors
- `POST /api/clinics` - Create clinic (staff only)
- `PUT /api/clinics/{id}` - Update clinic (staff only)
- `DELETE /api/clinics/{id}` - Delete clinic (staff only)

### Doctors
- `GET /api/doctors` - Get all doctors
- `GET /api/doctors/{id}` - Get doctor details
- `GET /api/doctors/{id}/availability` - Get doctor availability
- `GET /api/doctors/{id}/available-slots?date=YYYY-MM-DD` - Get available slots
- `POST /api/doctors` - Create doctor (staff only)
- `PUT /api/doctors/{id}` - Update doctor (staff only)
- `DELETE /api/doctors/{id}` - Delete doctor (staff only)

### Patients
- `GET /api/patients/me` - Get my profile
- `PUT /api/patients/me` - Update my profile
- `GET /api/patients` - Get all patients (staff only)
- `GET /api/patients/{id}` - Get patient details (staff only)
- `GET /api/patients/{id}/appointments` - Get patient appointments
- `GET /api/patients/{id}/prescriptions` - Get patient prescriptions

### Appointments
- `POST /api/appointments` - Create appointment
- `GET /api/appointments` - Get appointments (role-filtered)
- `GET /api/appointments/{id}` - Get appointment details
- `PUT /api/appointments/{id}` - Update appointment
- `POST /api/appointments/{id}/cancel` - Cancel appointment
- `POST /api/appointments/{id}/reschedule` - Reschedule appointment
- `POST /api/appointments/{id}/checkin` - Check-in patient (staff only)

### Prescriptions
- `POST /api/prescriptions` - Create prescription with PDF (doctors only)
- `GET /api/prescriptions` - Get prescriptions (role-filtered)
- `GET /api/prescriptions/{id}` - Get prescription details

### Analytics
- `GET /api/analytics/dashboard` - Get dashboard analytics (staff only)
- `GET /api/analytics/doctor/{id}/performance` - Get doctor performance (staff only)

### Health
- `GET /health` - API health check
- `GET /health/database` - Database health check

## Role-Based Access Control

| Role | Permissions |
|------|-------------|
| **patient** | View own data, book appointments, view prescriptions |
| **doctor** | View assigned patients, create prescriptions, manage appointments |
| **receptionist** | Manage clinic appointments, check-in patients, view clinic data |
| **clinic_admin** | Full access to clinic management, analytics, user management |

## Key Features Implementation

### 1. Dynamic Slot Generation

No slots stored in database. Generated dynamically from:
- Doctor availability (day, start_time, end_time, slot_duration)
- Existing appointments (blocked slots)

```python
GET /api/doctors/{doctor_id}/available-slots?date=2024-01-15
```

### 2. Conflict Detection

Real-time validation before appointment creation:
- Checks for time overlaps
- Returns 409 Conflict if slot unavailable
- Excludes current appointment when rescheduling

### 3. Prescription PDF Generation

Auto-generates professional PDF with:
- Clinic header
- Patient information
- Medicines table
- Instructions
- Doctor signature
- Uploads to Supabase Storage
- Returns public URL

### 4. Nearby Clinic Search

Haversine formula for distance calculation:
- Filters by radius (default 10km)
- Filters by specialization
- Filters by minimum rating
- Sorts by distance then rating

## Development

### Generate Secret Key

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

### Run with Auto-reload

```bash
uvicorn app.main:app --reload
```

### View Logs

Request logging includes:
- Method and path
- Response status
- Request duration
- Validation errors
- Unhandled exceptions

## Testing

```bash
# Install test dependencies
pip install pytest pytest-asyncio httpx

# Run tests
pytest

# With coverage
pytest --cov=app --cov-report=html
```

## Production Deployment

Before deploying:

1. **Security**
   - Change `JWT_SECRET_KEY` to strong secret
   - Set `DEBUG=False`
   - Configure proper CORS origins
   - Use HTTPS only

2. **Database**
   - Enable Row Level Security (RLS)
   - Configure connection pooling
   - Set up backups

3. **Monitoring**
   - Set up application monitoring
   - Configure error tracking
   - Enable structured logging

4. **Performance**
   - Add caching layer (Redis)
   - Configure rate limiting
   - Optimize database queries

## Troubleshooting

### Import Errors
```bash
# Ensure virtual environment is activated
venv\Scripts\activate

# Reinstall dependencies
pip install -r requirements.txt
```

### Database Connection Issues
- Verify SUPABASE_URL and SUPABASE_KEY in `.env`
- Ensure using service_role key (not anon key)
- Check Supabase project is active

### CORS Errors
- Add frontend URL to CORS_ORIGINS in `.env`
- Restart server after env changes

## Support

For issues:
1. Check logs in console
2. Verify environment variables
3. Test health endpoints
4. Review API documentation at `/api/docs`

## License

Proprietary - MediFlow Healthcare Platform
