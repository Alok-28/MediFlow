# ✅ MediFlow Deployment Checklist

## 📋 Pre-Deployment Checklist

### ⚠️ CRITICAL: Fix Project Structure First!

- [ ] **Run structure fix script**
  ```powershell
  .\fix_structure.ps1
  ```
  - Type `YES` when prompted to delete duplicate folder
  
- [ ] **Verify clean structure**
  ```
  C:\Users\Alok\MediFlow\
  ├── backend/      ✓
  ├── frontend/     ✓
  ├── database/     ✓
  └── *.md files
  ```

- [ ] **Close and reopen VSCode**
  - Open folder: `C:\Users\Alok\MediFlow`
  - Bottom left should show: "MediFlow" (not "MediFlow > MediFlow")

---

## 🗄️ Database Setup (5 minutes)

### Supabase Project

- [ ] Go to https://supabase.com
- [ ] Create new project
  - Name: `mediflow`
  - Strong database password
  - Choose region
- [ ] Wait for project provisioning (~2 minutes)

### Get Credentials

- [ ] Go to Settings → API
- [ ] Copy **Project URL**: `https://xxxxx.supabase.co`
- [ ] Copy **anon public key**: For frontend
- [ ] Copy **service_role key**: For backend (SECRET!)

### Execute Database Schema

- [ ] Go to SQL Editor in Supabase
- [ ] Click "New Query"
- [ ] Open `database/schema.sql` from project
- [ ] Copy ALL content
- [ ] Paste into SQL Editor
- [ ] Click "Run" or press Ctrl+Enter
- [ ] Verify success message
- [ ] Check tables were created (should see 14 tables)

### Create Storage Buckets

- [ ] Go to Storage in Supabase
- [ ] Create bucket: `prescriptions`
  - Make it **Public**
- [ ] Create bucket: `documents`
  - Make it **Public**

---

## 🔧 Backend Setup (3 minutes)

### Virtual Environment

- [ ] Open terminal in backend folder
- [ ] Create venv:
  ```bash
  python -m venv venv
  ```
- [ ] Activate venv:
  ```bash
  # Windows:
  venv\Scripts\activate
  
  # Mac/Linux:
  source venv/bin/activate
  ```

### Install Dependencies

- [ ] Install packages:
  ```bash
  pip install -r requirements.txt
  ```
- [ ] Wait for installation to complete (~1-2 minutes)

### Configure Environment

- [ ] Copy `.env.example` to `.env`:
  ```bash
  copy .env.example .env
  ```

- [ ] Edit `.env` file with:
  - [ ] `SUPABASE_URL` = Your Supabase project URL
  - [ ] `SUPABASE_KEY` = Your service_role key (not anon!)
  - [ ] `JWT_SECRET_KEY` = Generate new secret:
    ```bash
    python -c "import secrets; print(secrets.token_urlsafe(32))"
    ```
  - [ ] `CORS_ORIGINS` = `http://localhost:5173,http://localhost:5174`

### Test Backend

- [ ] Run server:
  ```bash
  uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
  ```

- [ ] Open http://localhost:8000/health
  - Should see: `{"status": "healthy", ...}`

- [ ] Open http://localhost:8000/health/database
  - Should see: `{"status": "healthy", "database": "connected"}`

- [ ] Open http://localhost:8000/api/docs
  - Should see API documentation with all endpoints

- [ ] Keep this terminal running!

---

## 🎨 Frontend Setup (2 minutes)

### Install Dependencies

- [ ] Open NEW terminal in frontend folder
- [ ] Install packages:
  ```bash
  npm install
  ```
- [ ] Wait for installation (~1-2 minutes)

### Configure Environment

- [ ] Edit `frontend/.env`:
  - [ ] `VITE_API_URL` = `http://localhost:8000/api`
  - [ ] `VITE_SUPABASE_URL` = Your Supabase project URL
  - [ ] `VITE_SUPABASE_ANON_KEY` = Your anon public key
  - [ ] `VITE_GOOGLE_MAPS_API_KEY` = `AIzaSyA7BbOg23mnCbGIEXG25MvC0ZongQ80Zy0`

### Test Frontend

- [ ] Run dev server:
  ```bash
  npm run dev
  ```

- [ ] Open http://localhost:5173
  - Should see landing page with:
    - Google Maps background
    - iPhone mockup with 4 screens
    - Navigation menu
    - Footer

- [ ] Keep this terminal running!

---

## ✅ Verification Tests (5 minutes)

### Test API Health

- [ ] Backend health: http://localhost:8000/health
  ```json
  {"status": "healthy"}
  ```

- [ ] Database health: http://localhost:8000/health/database
  ```json
  {"status": "healthy", "database": "connected"}
  ```

- [ ] API docs: http://localhost:8000/api/docs
  - Should show interactive documentation

### Test Frontend

- [ ] Landing page loads: http://localhost:5173
  - [ ] Google Maps visible
  - [ ] iPhone mockup visible and animating
  - [ ] Navigation works
  - [ ] Footer visible

- [ ] Click "Get Started" or "Sign In"
  - Should navigate to login page

### Create Test Users

Using API docs at http://localhost:8000/api/docs:

#### Patient User
- [ ] Expand `POST /api/auth/register`
- [ ] Click "Try it out"
- [ ] Enter:
  ```json
  {
    "email": "patient@test.com",
    "password": "Test1234",
    "full_name": "John Patient",
    "phone": "1234567890",
    "role": "patient"
  }
  ```
- [ ] Click "Execute"
- [ ] Should see success response with `access_token`

#### Doctor User
- [ ] Register doctor:
  ```json
  {
    "email": "doctor@test.com",
    "password": "Test1234",
    "full_name": "Dr. Sarah Smith",
    "phone": "0987654321",
    "role": "doctor"
  }
  ```

#### Admin User
- [ ] Register admin:
  ```json
  {
    "email": "admin@test.com",
    "password": "Test1234",
    "full_name": "Admin User",
    "phone": "5555555555",
    "role": "clinic_admin"
  }
  ```

### Test Login

- [ ] Go to frontend: http://localhost:5173/login
- [ ] Login with patient@test.com / Test1234
- [ ] Should redirect to patient dashboard
- [ ] Should see welcome message

### Test API with Authentication

- [ ] In API docs, click "Authorize" button (top right)
- [ ] Enter: `Bearer <your-access-token>`
  - Get token from login response
- [ ] Click "Authorize"
- [ ] Try `GET /api/auth/me`
  - Should return your user profile

### Test Core Features

- [ ] **Clinics** (GET /api/clinics)
  - Should return sample clinics from database
  
- [ ] **Nearby Search** (GET /api/clinics/nearby)
  - Try: `latitude=28.6139&longitude=77.2090&radius_km=10`
  - Should return clinics with distances

- [ ] **Available Slots** (GET /api/doctors/{doctor_id}/available-slots)
  - First get a doctor ID from /api/doctors
  - Try: `?date=2024-01-20`
  - Should return generated time slots

---

## 🎯 Feature Testing Checklist

### Authentication ✅
- [ ] Register works
- [ ] Login works
- [ ] Logout works
- [ ] Token expires after 24 hours
- [ ] Protected routes require auth

### Clinics ✅
- [ ] List all clinics
- [ ] Search nearby clinics
- [ ] Filter by rating
- [ ] Filter by specialization
- [ ] View clinic details

### Doctors ✅
- [ ] List all doctors
- [ ] View doctor profile
- [ ] Get doctor availability
- [ ] Get available slots (dynamic generation)
- [ ] Filter by clinic
- [ ] Filter by specialization

### Appointments ✅
- [ ] Create appointment
- [ ] Conflict detection works (try double booking)
- [ ] List appointments (role-filtered)
- [ ] Update appointment
- [ ] Cancel appointment
- [ ] Reschedule appointment
- [ ] Check-in patient

### Prescriptions ✅
- [ ] Create prescription (doctor only)
- [ ] PDF auto-generated
- [ ] PDF uploaded to storage
- [ ] Public URL returned
- [ ] List prescriptions (role-filtered)
- [ ] View prescription details

### Analytics ✅
- [ ] Dashboard stats load
- [ ] Appointment trend chart
- [ ] Doctor performance metrics
- [ ] Counts are accurate

### Frontend UI ✅
- [ ] Landing page loads fast
- [ ] iPhone mockup animates smoothly
- [ ] Navigation works
- [ ] Forms validate input
- [ ] Errors show toast notifications
- [ ] Loading states appear
- [ ] Responsive on mobile

---

## 🐛 Troubleshooting

### Backend Issues

**ModuleNotFoundError**
- [ ] Check venv is activated: `venv\Scripts\activate`
- [ ] Reinstall: `pip install -r requirements.txt`

**Connection refused / Supabase errors**
- [ ] Verify SUPABASE_URL in .env
- [ ] Verify SUPABASE_KEY (use service_role, not anon)
- [ ] Check Supabase project is active
- [ ] Test connection in Supabase dashboard

**401 Unauthorized**
- [ ] Generate new JWT_SECRET_KEY
- [ ] Restart backend
- [ ] Get fresh token by logging in again

### Frontend Issues

**Cannot find module**
- [ ] Delete node_modules: `rmdir /s /q node_modules`
- [ ] Reinstall: `npm install`

**CORS errors**
- [ ] Check backend is running on port 8000
- [ ] Verify VITE_API_URL in frontend/.env
- [ ] Check CORS_ORIGINS in backend/.env includes frontend URL
- [ ] Restart both servers

**Blank page / White screen**
- [ ] Open browser console (F12)
- [ ] Check for errors
- [ ] Verify backend is running
- [ ] Check VITE_API_URL is correct

**API calls fail**
- [ ] Check Network tab in browser DevTools
- [ ] Verify backend URL
- [ ] Check response status codes
- [ ] Verify token is being sent

---

## 📊 Performance Checks

- [ ] Backend startup time < 3 seconds
- [ ] Frontend load time < 2 seconds
- [ ] API response times < 200ms
- [ ] No console errors
- [ ] No memory leaks (check DevTools)

---

## 🔒 Security Checks

- [ ] JWT_SECRET_KEY is strong (32+ characters)
- [ ] service_role key not exposed in frontend
- [ ] Passwords hashed in database
- [ ] RLS policies enabled in Supabase
- [ ] CORS properly configured
- [ ] No secrets in git history

---

## 🚀 Ready for Production?

### Pre-Production Checklist

- [ ] All tests pass ✅
- [ ] No console errors ✅
- [ ] Security audit complete ✅
- [ ] Performance optimized ✅
- [ ] Documentation complete ✅

### Production Environment Variables

Backend `.env`:
- [ ] `DEBUG=False`
- [ ] New strong `JWT_SECRET_KEY`
- [ ] Production `SUPABASE_URL`
- [ ] Production `SUPABASE_KEY`
- [ ] Production `CORS_ORIGINS`

Frontend `.env.production`:
- [ ] Production API URL
- [ ] Production Supabase URL
- [ ] Production anon key

### Deployment Options

Backend:
- [ ] Railway (recommended)
- [ ] Render
- [ ] AWS Elastic Beanstalk
- [ ] Heroku

Frontend:
- [ ] Vercel (recommended)
- [ ] Netlify
- [ ] AWS S3 + CloudFront
- [ ] Firebase Hosting

---

## 📚 Documentation Review

- [ ] Read QUICK_START.md
- [ ] Read DATABASE_SETUP.md
- [ ] Read DEPLOYMENT_READY.md
- [ ] Read README.md
- [ ] Review API docs at /api/docs
- [ ] Understand architecture (backend/README.md)

---

## 🎉 Success Criteria

You're ready when:

✅ Both servers running without errors  
✅ Health checks pass  
✅ Can register and login  
✅ Can create appointments  
✅ Can generate prescriptions  
✅ Analytics load correctly  
✅ No console errors  
✅ Responsive on mobile  
✅ All documentation read  

---

## 📞 Need Help?

1. Check documentation in project root
2. Review API docs at /api/docs
3. Check browser console and backend logs
4. Test endpoints individually
5. Verify environment variables

**Common Issues:**
- Structure not fixed → Run fix_structure.ps1
- Dependencies missing → Reinstall packages
- Connection errors → Check .env files
- Auth errors → Get fresh token
- CORS errors → Check CORS_ORIGINS

---

## 🎓 What's Next?

After completing this checklist:

1. **Customize for your needs**
   - Add your branding
   - Customize color scheme
   - Add more features

2. **Add real data**
   - Add clinics
   - Create doctor profiles
   - Set availability schedules

3. **Deploy to production**
   - Choose hosting
   - Configure domains
   - Set up SSL
   - Enable monitoring

4. **Launch!** 🚀

---

**MediFlow - Healthcare SaaS Platform**  
Built with Clean Architecture and modern best practices
