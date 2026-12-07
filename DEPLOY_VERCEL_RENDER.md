# 🚀 Deploy MediFlow to Vercel + Render

## Overview
- **Frontend**: Vercel (Free tier)
- **Backend**: Render (Free tier)
- **Database**: Supabase (Already configured ✅)
- **Time**: ~20 minutes

---

## 📋 Prerequisites

Before starting:
- [ ] GitHub account
- [ ] Vercel account (sign up at vercel.com)
- [ ] Render account (sign up at render.com)
- [ ] Git installed
- [ ] Code pushed to GitHub

---

## Part 1: Push Code to GitHub

### Step 1: Initialize Git Repository

```bash
cd c:\Users\Alok\MediFlow

# Initialize git (if not already)
git init

# Create .gitignore
echo "node_modules/
.env
.env.local
*.log
.DS_Store
venv/
__pycache__/
*.pyc
.vite/
dist/
build/" > .gitignore

# Add all files
git add .

# Commit
git commit -m "Initial commit - MediFlow Healthcare System"
```

### Step 2: Create GitHub Repository

1. Go to: https://github.com/new
2. Repository name: `mediflow`
3. Description: `Healthcare Management System`
4. **Important**: Keep it **Private** (since it has sensitive config)
5. Don't initialize with README (we already have one)
6. Click **"Create repository"**

### Step 3: Push to GitHub

```bash
# Replace YOUR-USERNAME with your GitHub username
git remote add origin https://github.com/YOUR-USERNAME/mediflow.git
git branch -M main
git push -u origin main
```

✅ **Code is now on GitHub!**

---

## Part 2: Deploy Backend to Render

### Step 1: Prepare Backend Files

Create **render.yaml** in the root folder:

```yaml
services:
  - type: web
    name: mediflow-backend
    env: python
    region: oregon
    plan: free
    buildCommand: pip install -r backend/requirements.txt
    startCommand: cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT
    envVars:
      - key: PYTHON_VERSION
        value: 3.14.0
      - key: SUPABASE_URL
        sync: false
      - key: SUPABASE_KEY
        sync: false
      - key: SUPABASE_ANON_KEY
        sync: false
      - key: JWT_SECRET_KEY
        generateValue: true
      - key: JWT_ALGORITHM
        value: HS256
      - key: ACCESS_TOKEN_EXPIRE_MINUTES
        value: 1440
      - key: REFRESH_TOKEN_EXPIRE_DAYS
        value: 7
      - key: API_V1_PREFIX
        value: /api
      - key: PROJECT_NAME
        value: MediFlow API
      - key: VERSION
        value: 1.0.0
      - key: DEBUG
        value: False
      - key: CORS_ORIGINS
        value: https://your-vercel-app.vercel.app
      - key: PRESCRIPTIONS_BUCKET
        value: prescriptions
      - key: DOCUMENTS_BUCKET
        value: documents
      - key: DEFAULT_PAGE_SIZE
        value: 20
      - key: MAX_PAGE_SIZE
        value: 100
```

### Step 2: Generate JWT Secret Key

Run this command to generate a secure JWT secret:

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

**Save the output** - you'll need it!

### Step 3: Deploy to Render

1. **Go to**: https://dashboard.render.com/

2. **Click**: "New +" → "Web Service"

3. **Connect GitHub**: 
   - Click "Connect GitHub"
   - Authorize Render
   - Select your `mediflow` repository

4. **Configure Service**:
   - **Name**: `mediflow-backend`
   - **Region**: `Oregon (US West)` or closest to you
   - **Branch**: `main`
   - **Root Directory**: Leave blank
   - **Runtime**: `Python 3`
   - **Build Command**: `pip install -r backend/requirements.txt`
   - **Start Command**: `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT`

5. **Environment Variables** - Click "Advanced" and add:

   ```
   SUPABASE_URL = https://ngqffsohwozzcakczhom.supabase.co
   SUPABASE_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ncWZmc29od296emNha2N6aG9tIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5NjQwMzM5MiwiZXhwIjoyMTExOTc5MzkyfQ.AHBI-CtAOXerLQOyKGa5M5botXCBS2uNTDgnKLuLXcA
   SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ncWZmc29od296emNha2N6aG9tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0MDMzOTIsImV4cCI6MjExMTk3OTM5Mn0.y905SZLKpBIItxAoff5tqkwztjL-fnd0XQjRuob6TqI
   JWT_SECRET_KEY = <paste-the-generated-key-from-step-2>
   JWT_ALGORITHM = HS256
   ACCESS_TOKEN_EXPIRE_MINUTES = 1440
   REFRESH_TOKEN_EXPIRE_DAYS = 7
   API_V1_PREFIX = /api
   PROJECT_NAME = MediFlow API
   VERSION = 1.0.0
   DEBUG = False
   CORS_ORIGINS = https://mediflow.vercel.app
   PRESCRIPTIONS_BUCKET = prescriptions
   DOCUMENTS_BUCKET = documents
   DEFAULT_PAGE_SIZE = 20
   MAX_PAGE_SIZE = 100
   ```

   **Note**: You'll update `CORS_ORIGINS` after deploying frontend

6. **Select Plan**: Choose **"Free"**

7. **Click**: "Create Web Service"

### Step 4: Wait for Deployment

- Render will build and deploy (takes 2-5 minutes)
- Watch the logs for any errors
- Once done, you'll see: ✅ **"Live"**

### Step 5: Get Your Backend URL

- Your backend URL will be something like:
  - `https://mediflow-backend.onrender.com`
  - Or: `https://mediflow-backend-xxxx.onrender.com`

**📝 SAVE THIS URL** - you need it for frontend!

### Step 6: Test Backend

Open: `https://your-backend-url.onrender.com/health`

You should see:
```json
{
  "status": "healthy",
  "service": "MediFlow API",
  "version": "1.0.0"
}
```

✅ **Backend is live!**

---

## Part 3: Deploy Frontend to Vercel

### Step 1: Create Production Environment File

Create `frontend/.env.production`:

```bash
VITE_API_URL=https://your-backend-url.onrender.com/api
VITE_GOOGLE_MAPS_API_KEY=AIzaSyA7BbOg23mnCbGIEXG25MvC0ZongQ80Zy0
```

**Replace** `your-backend-url.onrender.com` with your actual Render URL!

### Step 2: Commit and Push

```bash
git add frontend/.env.production
git commit -m "Add production environment config"
git push
```

### Step 3: Deploy to Vercel

1. **Go to**: https://vercel.com/new

2. **Import Git Repository**:
   - Click "Import Project"
   - Select your GitHub repository: `mediflow`
   - Click "Import"

3. **Configure Project**:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

4. **Environment Variables**:
   Click "Environment Variables" and add:
   
   ```
   VITE_API_URL = https://your-backend-url.onrender.com/api
   VITE_GOOGLE_MAPS_API_KEY = AIzaSyA7BbOg23mnCbGIEXG25MvC0ZongQ80Zy0
   ```

   **Replace** `your-backend-url.onrender.com` with your actual Render URL!

5. **Click**: "Deploy"

### Step 4: Wait for Deployment

- Vercel will build and deploy (takes 1-2 minutes)
- Much faster than Render!
- Once done, you'll see: 🎉 **"Deployment Complete"**

### Step 5: Get Your Frontend URL

- Your frontend URL will be something like:
  - `https://mediflow.vercel.app`
  - Or: `https://mediflow-xxxx.vercel.app`

**📝 SAVE THIS URL!**

---

## Part 4: Update CORS in Backend

### Step 1: Update CORS_ORIGINS on Render

1. Go back to: https://dashboard.render.com
2. Click your `mediflow-backend` service
3. Click "Environment" in left sidebar
4. Find `CORS_ORIGINS` variable
5. Update value to: `https://your-vercel-app.vercel.app`
   - Example: `https://mediflow.vercel.app`
6. Click "Save Changes"

### Step 2: Redeploy Backend

- Render will automatically redeploy with new CORS settings
- Wait 2-3 minutes

---

## Part 5: Test Production Deployment

### Step 1: Open Your App

Visit: `https://your-vercel-app.vercel.app`

### Step 2: Test Registration

1. Click "Register"
2. Fill in details:
   - Name: Your Name
   - Email: test@example.com
   - Phone: 1234567890
   - Role: Patient
   - Password: Test123!@#
3. Click "Create Account"

**Expected**: ✅ Success message

### Step 3: Test Login

1. Login with the account you just created
2. You should see the dashboard

### Step 4: Test Each Dashboard

Create multiple accounts with different roles:
- Patient account
- Doctor account  
- Receptionist account

Test that:
- ✅ Each role sees different menus
- ✅ Patients can't create prescriptions
- ✅ Doctors can create prescriptions
- ✅ Data is isolated (can't see other users' data)

---

## ✅ Deployment Complete!

### Your Live URLs:

- **Frontend**: `https://your-app.vercel.app`
- **Backend**: `https://your-backend.onrender.com`
- **API Docs**: `https://your-backend.onrender.com/api/docs`
- **Database**: Supabase (already configured)

---

## 🔧 Post-Deployment Tasks

### 1. Configure Custom Domain (Optional)

#### For Frontend (Vercel):
1. Go to Vercel dashboard → Your project → Settings → Domains
2. Add your custom domain (e.g., `mediflow.com`)
3. Update DNS records as instructed
4. Update `CORS_ORIGINS` in Render to include your domain

#### For Backend (Render):
1. Go to Render dashboard → Your service → Settings
2. Click "Custom Domain"
3. Add your API subdomain (e.g., `api.mediflow.com`)
4. Update DNS records as instructed

### 2. Set Up Monitoring

#### Vercel Analytics:
1. Go to Vercel dashboard → Your project
2. Click "Analytics" tab
3. Enable analytics

#### Render Monitoring:
1. Go to Render dashboard → Your service
2. Click "Metrics" to view performance
3. Set up email alerts for downtime

### 3. Enable HTTPS (Already Automatic ✅)

Both Vercel and Render provide free HTTPS certificates automatically!

---

## 🆘 Troubleshooting

### "Cannot connect to backend"

**Check**:
1. Backend URL in Vercel environment variables is correct
2. Backend is showing "Live" status on Render
3. CORS_ORIGINS in Render includes your Vercel URL

**Fix**:
```bash
# Update frontend environment variable on Vercel
VITE_API_URL = https://your-actual-backend.onrender.com/api
```

### "CORS Error"

**Fix**:
1. Go to Render → Environment
2. Update CORS_ORIGINS:
   ```
   CORS_ORIGINS = https://your-app.vercel.app,https://your-domain.com
   ```
3. Save and wait for redeploy

### "Authentication Failed"

**Check**:
1. JWT_SECRET_KEY is set in Render
2. Supabase keys are correct
3. Database connection is working

**Test**:
Visit: `https://your-backend.onrender.com/health/database`

Should return: `{"status":"healthy","database":"connected"}`

### "Build Failed on Render"

**Common Issues**:
1. **Python version**: Render free tier uses Python 3.7 by default
   - Add `runtime.txt` in backend folder: `python-3.14.0`
2. **Dependencies**: Make sure `requirements.txt` is complete
3. **Path issues**: Ensure `cd backend` in start command

### "Build Failed on Vercel"

**Common Issues**:
1. **Wrong root directory**: Should be `frontend`
2. **Missing .env.production**: Make sure it's committed
3. **Build command**: Should be `npm run build`

---

## 📊 Performance Notes

### Render Free Tier Limitations:
- ⚠️ **Spins down after 15 minutes of inactivity**
- First request after spin-down takes ~30 seconds
- 750 hours/month free (enough for 1 service 24/7)

**Solution**: Upgrade to paid plan ($7/month) for always-on service

### Vercel Free Tier:
- ✅ Always on
- ✅ Fast global CDN
- ✅ 100GB bandwidth/month
- ✅ Perfect for frontend

---

## 💰 Cost Summary

### Current (Free Tier):
- **Render**: $0/month (with spin-down)
- **Vercel**: $0/month
- **Supabase**: $0/month
- **Total**: **$0/month** ✅

### Upgrade (Always-On):
- **Render**: $7/month (no spin-down)
- **Vercel**: $0/month
- **Supabase**: $0/month
- **Total**: **$7/month**

### Professional:
- **Render**: $25/month (better performance)
- **Vercel**: $20/month (more bandwidth)
- **Supabase**: $25/month (more database storage)
- **Total**: **$70/month**

---

## 📱 Mobile App (Future)

Your backend API is ready for mobile apps!

**You can build**:
- React Native app
- Flutter app
- Native iOS/Android apps

Just point to: `https://your-backend.onrender.com/api`

---

## 🎊 Success!

Your MediFlow application is now live and accessible worldwide!

**Share your app**:
- Frontend: `https://your-app.vercel.app`
- API Docs: `https://your-backend.onrender.com/api/docs`

**Next steps**:
1. Create your admin account
2. Add sample data
3. Share with users
4. Monitor performance
5. Gather feedback

---

## 📞 Support

**Vercel Docs**: https://vercel.com/docs  
**Render Docs**: https://render.com/docs  
**Supabase Docs**: https://supabase.com/docs

---

**🎉 Congratulations! Your app is live!** 🚀

*Last Updated: December 6, 2026*
