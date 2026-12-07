# 🚀 MediFlow - Servers Running

## ✅ Current Status

Both servers are running and ready!

---

## 🔧 Backend Server

**URL:** http://localhost:8000

### Available Endpoints:
- **API Root:** http://localhost:8000
- **API Docs (Swagger):** http://localhost:8000/api/docs
- **Alternative Docs (ReDoc):** http://localhost:8000/api/redoc
- **Health Check:** http://localhost:8000/health
- **Database Health:** http://localhost:8000/health/database

### Features Available:
- ✅ 40+ API endpoints
- ✅ JWT Authentication
- ✅ Role-based access control
- ✅ Dynamic slot generation
- ✅ Conflict detection
- ✅ Prescription PDF generation
- ✅ Nearby clinic search
- ✅ Analytics dashboard

---

## 🎨 Frontend Server

**URL:** http://localhost:5173

### What You'll See:
- ✅ Premium landing page
- ✅ Google Maps background
- ✅ Interactive iPhone mockup (4 auto-cycling screens)
- ✅ Navigation menu
- ✅ Login/Register pages

### Available Routes:
- `/` - Landing page
- `/login` - Login page
- `/register` - Register page
- `/dashboard` - Dashboard (after login)
- `/patients` - Patient management
- `/doctors` - Doctor management
- `/appointments` - Appointment booking
- `/prescriptions` - Prescription viewing
- `/analytics` - Analytics dashboard
- `/settings` - User settings

---

## 🎯 Test the Application

### 1. Open Frontend
```
http://localhost:5173
```

### 2. Register a New User

**Using Frontend:**
- Click "Sign In" or "Get Started"
- Click "Sign Up" link
- Fill in details:
  - Email: test@example.com
  - Password: Test1234
  - Full Name: Test User
  - Role: patient

**Using API Docs:**
- Go to http://localhost:8000/api/docs
- Find `POST /api/auth/register`
- Click "Try it out"
- Enter:
  ```json
  {
    "email": "patient@test.com",
    "password": "Test1234",
    "full_name": "John Patient",
    "phone": "1234567890",
    "role": "patient"
  }
  ```
- Click "Execute"

### 3. Login

**Frontend:**
- Use the email and password you registered
- You'll be redirected to the dashboard

**API:**
- Use `POST /api/auth/login` endpoint
- Copy the `access_token` from response
- Click "Authorize" button at top
- Enter: `Bearer <your-token>`

### 4. Explore Features

**As Patient:**
- View upcoming appointments
- Book new appointments
- View prescriptions
- Update profile

**As Doctor:**
- Register as doctor role
- View patient queue
- Create prescriptions
- Manage schedule

**As Admin:**
- Register as clinic_admin role
- View analytics
- Manage users
- View audit logs

---

## 🛑 Stop Servers

### Stop Backend:
Press `Ctrl+C` in the backend terminal

### Stop Frontend:
Press `Ctrl+C` in the frontend terminal

---

## 🔄 Restart Servers

### Restart Backend:
```bash
cd backend
.\venv\Scripts\activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Restart Frontend:
```bash
cd frontend
npm run dev
```

---

## 🐛 Troubleshooting

### Backend Issues

**"Module not found"**
```bash
cd backend
.\venv\Scripts\activate
pip install -r requirements.txt
```

**"Connection refused"**
- Check Supabase credentials in `backend/.env`
- Verify SUPABASE_URL and SUPABASE_KEY

**"401 Unauthorized"**
- Login again to get fresh token
- Check JWT_SECRET_KEY in backend/.env

### Frontend Issues

**"Cannot connect to backend"**
- Verify backend is running on port 8000
- Check VITE_API_URL in `frontend/.env`
- Should be: `http://localhost:8000/api`

**"CORS error"**
- Check CORS_ORIGINS in backend/.env
- Should include: `http://localhost:5173`

**Blank page**
- Open browser console (F12)
- Check for errors
- Verify backend is running

---

## 📊 Database

**Supabase Dashboard:** https://supabase.com/dashboard

### Tables Created:
- profiles (users)
- clinics (3 sample clinics)
- patients
- doctors
- doctor_availability
- appointments
- checkins
- medical_records
- prescriptions
- prescription_items
- documents
- notifications
- reviews
- audit_logs

### Storage Buckets:
- prescriptions (for PDF files)
- documents (for patient documents)

---

## 📚 Documentation

- **README.md** - Project overview
- **QUICK_START.md** - Setup guide
- **DEPLOYMENT_READY.md** - Deployment info
- **DATABASE_SETUP.md** - Database guide
- **CHECKLIST.md** - Setup checklist
- **backend/README.md** - Backend architecture

---

## 🎉 You're All Set!

Your MediFlow platform is fully operational with:
- ✅ Clean Architecture backend
- ✅ Modern React frontend
- ✅ Supabase database
- ✅ Complete authentication
- ✅ All features working

**Enjoy building your healthcare platform!** 🚀
