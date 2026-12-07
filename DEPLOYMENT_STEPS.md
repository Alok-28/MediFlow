# 🚀 MediFlow Deployment - Quick Start Guide

## ✅ Pre-Deployment Files Created

The following files have been created and are ready for deployment:
- ✅ `.gitignore` - Git ignore file
- ✅ `render.yaml` - Render deployment configuration
- ✅ `backend/runtime.txt` - Python version specification
- ✅ `frontend/.env.production` - Frontend production environment variables

---

## 📋 Step-by-Step Deployment Instructions

### STEP 1: Push Code to GitHub (5 minutes)

1. **Initialize Git Repository**:
   ```bash
   cd c:\Users\Alok\MediFlow
   git init
   git add .
   git commit -m "Initial commit - MediFlow Healthcare System"
   ```

2. **Create GitHub Repository**:
   - Go to: https://github.com/new
   - Repository name: `mediflow`
   - Description: `Healthcare Management System`
   - Set to **Private** (recommended for security)
   - Click **"Create repository"**

3. **Push to GitHub**:
   ```bash
   # Replace YOUR-USERNAME with your actual GitHub username
   git remote add origin https://github.com/YOUR-USERNAME/mediflow.git
   git branch -M main
   git push -u origin main
   ```

   **If you get authentication error**, use Personal Access Token:
   - Go to: https://github.com/settings/tokens
   - Generate new token (classic)
   - Select: `repo` scope
   - Copy token and use it as password when pushing

---

### STEP 2: Deploy Backend to Render (10 minutes)

1. **Go to Render**:
   - Visit: https://dashboard.render.com/
   - Sign up or log in with GitHub

2. **Create New Web Service**:
   - Click **"New +"** → **"Web Service"**
   - Click **"Connect GitHub"** and authorize Render
   - Select your `mediflow` repository

3. **Configure Service**:
   - **Name**: `mediflow-backend`
   - **Region**: `Oregon (US West)` or closest to you
   - **Branch**: `main`
   - **Root Directory**: Leave blank
   - **Runtime**: Auto-detected (Python)
   - **Build Command**: `pip install -r backend/requirements.txt`
   - **Start Command**: `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Plan**: Select **"Free"**

4. **Add Environment Variables**:
   Click **"Advanced"** → **"Add Environment Variable"**, add these:

   ```
   SUPABASE_URL = https://ngqffsohwozzcakczhom.supabase.co
   
   SUPABASE_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ncWZmc29od296emNha2N6aG9tIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5NjQwMzM5MiwiZXhwIjoyMTExOTc5MzkyfQ.AHBI-CtAOXerLQOyKGa5M5botXCBS2uNTDgnKLuLXcA
   
   SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ncWZmc29od296emNha2N6aG9tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0MDMzOTIsImV4cCI6MjExMTk3OTM5Mn0.y905SZLKpBIItxAoff5tqkwztjL-fnd0XQjRuob6TqI
   
   JWT_SECRET_KEY = cdhR2A0AdxTSBsiiwBCilFy8tnof0_GPDAYOF7T-llU
   
   JWT_ALGORITHM = HS256
   
   ACCESS_TOKEN_EXPIRE_MINUTES = 1440
   
   REFRESH_TOKEN_EXPIRE_DAYS = 7
   
   API_V1_PREFIX = /api
   
   PROJECT_NAME = MediFlow API
   
   VERSION = 1.0.0
   
   DEBUG = False
   
   CORS_ORIGINS = http://localhost:3000
   
   PRESCRIPTIONS_BUCKET = prescriptions
   
   DOCUMENTS_BUCKET = documents
   
   DEFAULT_PAGE_SIZE = 20
   
   MAX_PAGE_SIZE = 100
   ```

   **Note**: We'll update `CORS_ORIGINS` after deploying frontend

5. **Deploy**:
   - Click **"Create Web Service"**
   - Wait 3-5 minutes for deployment
   - Watch logs for any errors

6. **Get Your Backend URL**:
   - Once deployed, you'll see: **"Your service is live 🎉"**
   - Copy your backend URL (e.g., `https://mediflow-backend.onrender.com`)
   - **Save this URL - you need it for the next step!**

7. **Test Backend**:
   - Visit: `https://your-backend-url.onrender.com/health`
   - You should see:
     ```json
     {
       "status": "healthy",
       "service": "MediFlow API",
       "version": "1.0.0"
     }
     ```

---

### STEP 3: Deploy Frontend to Vercel (5 minutes)

1. **Update Production Environment File**:
   
   Open `frontend/.env.production` and replace the URL with your actual Render backend URL:
   
   ```bash
   VITE_API_URL=https://YOUR-ACTUAL-BACKEND-URL.onrender.com/api
   VITE_GOOGLE_MAPS_API_KEY=AIzaSyA7BbOg23mnCbGIEXG25MvC0ZongQ80Zy0
   ```

2. **Commit and Push Changes**:
   ```bash
   git add frontend/.env.production
   git commit -m "Update production API URL"
   git push
   ```

3. **Go to Vercel**:
   - Visit: https://vercel.com/new
   - Sign up or log in with GitHub

4. **Import Repository**:
   - Click **"Import Project"**
   - Select your GitHub repository: `mediflow`
   - Click **"Import"**

5. **Configure Project**:
   - **Framework Preset**: `Vite` (should auto-detect)
   - **Root Directory**: Click "Edit" → Enter `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

6. **Add Environment Variables**:
   Click **"Environment Variables"** and add:
   
   ```
   Name: VITE_API_URL
   Value: https://YOUR-BACKEND-URL.onrender.com/api
   
   Name: VITE_GOOGLE_MAPS_API_KEY
   Value: AIzaSyA7BbOg23mnCbGIEXG25MvC0ZongQ80Zy0
   ```

   **Important**: Replace `YOUR-BACKEND-URL` with your actual Render URL!

7. **Deploy**:
   - Click **"Deploy"**
   - Wait 1-2 minutes for deployment
   - Once done: **"Congratulations! 🎉"**

8. **Get Your Frontend URL**:
   - Copy your frontend URL (e.g., `https://mediflow.vercel.app`)
   - **Save this URL!**

---

### STEP 4: Update CORS in Backend (2 minutes)

1. **Go to Render Dashboard**:
   - Visit: https://dashboard.render.com
   - Click your `mediflow-backend` service

2. **Update CORS**:
   - Click **"Environment"** in left sidebar
   - Find `CORS_ORIGINS` variable
   - Click **"Edit"**
   - Update value to your Vercel URL:
     ```
     https://your-vercel-app.vercel.app
     ```
   - Click **"Save Changes"**

3. **Wait for Redeploy**:
   - Render will automatically redeploy (1-2 minutes)
   - Wait until status shows **"Live"**

---

### STEP 5: Test Production App (5 minutes)

1. **Open Your App**:
   - Visit: `https://your-vercel-app.vercel.app`

2. **Test Registration**:
   - Click **"Register"**
   - Fill in details:
     - Name: Test Patient
     - Email: patient@test.com
     - Phone: 1234567890
     - Role: Patient
     - Password: Test123!@#
   - Click **"Create Account"**
   - Should see: ✅ Success message

3. **Test Login**:
   - Login with the account you created
   - Should see: Patient dashboard

4. **Test Other Roles**:
   - Create a doctor account
   - Create a receptionist account
   - Verify each sees appropriate dashboard

5. **Test Features**:
   - ✅ Patient can view appointments
   - ✅ Patient can view prescriptions
   - ✅ Doctor can create prescriptions
   - ✅ Receptionist can manage appointments

---

## 🎉 Deployment Complete!

### Your Live URLs:

- **Frontend**: `https://your-app.vercel.app`
- **Backend**: `https://your-backend.onrender.com`
- **API Docs**: `https://your-backend.onrender.com/api/docs`
- **Database**: Supabase (already configured)

---

## 📱 Share Your App

Your MediFlow application is now live and accessible worldwide!

**Share these URLs**:
- Main App: `https://your-app.vercel.app`
- API Documentation: `https://your-backend.onrender.com/api/docs`

---

## ⚠️ Important Notes

### Render Free Tier:
- Backend **spins down after 15 minutes** of inactivity
- First request after spin-down takes ~30 seconds to wake up
- This is normal for free tier

### Vercel Free Tier:
- Frontend is **always on** and fast
- Global CDN ensures fast loading worldwide

### Cost:
- **Current**: $0/month (completely free!)
- **To remove spin-down**: Upgrade Render to $7/month

---

## 🆘 Troubleshooting

### "Cannot connect to backend"
**Fix**: Check that `VITE_API_URL` in Vercel matches your Render URL

### "CORS Error"
**Fix**: Make sure `CORS_ORIGINS` in Render includes your Vercel URL

### "Backend is slow"
**Reason**: Free tier spins down after 15 minutes. First request wakes it up (takes 30 seconds)

### "Authentication failed"
**Fix**: Make sure all environment variables are set correctly in Render

---

## 📞 Need Help?

- **Render Docs**: https://render.com/docs
- **Vercel Docs**: https://vercel.com/docs
- **Supabase Docs**: https://supabase.com/docs

---

## 🎊 Success Checklist

- [ ] Code pushed to GitHub
- [ ] Backend deployed to Render
- [ ] Backend health check passes
- [ ] Frontend deployed to Vercel
- [ ] CORS updated in backend
- [ ] Can register new account
- [ ] Can login successfully
- [ ] All dashboards working
- [ ] All features tested

**Once all checked**: 🎉 **Your app is live!**

---

*Last Updated: December 7, 2026*
*Deployment Platform: Vercel + Render + Supabase*
