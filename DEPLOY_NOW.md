# 🚀 Deploy MediFlow Now - Quick Commands

## ✅ What's Done
- ✅ Code committed to Git
- ✅ All deployment files created
- ✅ Ready to push to GitHub

---

## 🎯 Quick 3-Step Deployment

### STEP 1: Push to GitHub (2 minutes)

**A. Create GitHub Repository:**
1. Go to: **https://github.com/new**
2. Repository name: `mediflow`
3. Keep it **Private**
4. Click **"Create repository"**

**B. Push Code:**
```bash
# Run these commands in MediFlow folder:
git remote add origin https://github.com/YOUR-USERNAME/mediflow.git
git branch -M main
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username!

**If you need a token:**
- Go to: https://github.com/settings/tokens
- Generate new token (classic)
- Select `repo` scope
- Use token as password when pushing

---

### STEP 2: Deploy Backend on Render (5 minutes)

**A. Go to:** https://dashboard.render.com/

**B. Create Web Service:**
- Click **"New +"** → **"Web Service"**
- Connect GitHub and select `mediflow` repository

**C. Configure:**
- Name: `mediflow-backend`
- Region: `Oregon (US West)`
- Branch: `main`
- Build Command: `pip install -r backend/requirements.txt`
- Start Command: `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Plan: **Free**

**D. Environment Variables** (Click "Advanced"):

Copy-paste these one by one:

```
SUPABASE_URL
https://ngqffsohwozzcakczhom.supabase.co

SUPABASE_KEY
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ncWZmc29od296emNha2N6aG9tIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5NjQwMzM5MiwiZXhwIjoyMTExOTc5MzkyfQ.AHBI-CtAOXerLQOyKGa5M5botXCBS2uNTDgnKLuLXcA

SUPABASE_ANON_KEY
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ncWZmc29od296emNha2N6aG9tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0MDMzOTIsImV4cCI6MjExMTk3OTM5Mn0.y905SZLKpBIItxAoff5tqkwztjL-fnd0XQjRuob6TqI

JWT_SECRET_KEY
cdhR2A0AdxTSBsiiwBCilFy8tnof0_GPDAYOF7T-llU

JWT_ALGORITHM
HS256

ACCESS_TOKEN_EXPIRE_MINUTES
1440

REFRESH_TOKEN_EXPIRE_DAYS
7

API_V1_PREFIX
/api

PROJECT_NAME
MediFlow API

VERSION
1.0.0

DEBUG
False

CORS_ORIGINS
http://localhost:3000

PRESCRIPTIONS_BUCKET
prescriptions

DOCUMENTS_BUCKET
documents

DEFAULT_PAGE_SIZE
20

MAX_PAGE_SIZE
100
```

**E. Deploy:**
- Click **"Create Web Service"**
- Wait 3-5 minutes

**F. Save Your Backend URL:**
- Once live, copy URL like: `https://mediflow-backend.onrender.com`
- **You need this for next step!**

**G. Test:**
Visit: `https://your-backend-url.onrender.com/health`

---

### STEP 3: Deploy Frontend on Vercel (3 minutes)

**A. Update Production Config:**

**IMPORTANT**: First, update `frontend/.env.production` with your Render URL:

```bash
VITE_API_URL=https://YOUR-RENDER-BACKEND-URL.onrender.com/api
VITE_GOOGLE_MAPS_API_KEY=AIzaSyA7BbOg23mnCbGIEXG25MvC0ZongQ80Zy0
```

**Push update:**
```bash
git add frontend/.env.production
git commit -m "Update production API URL"
git push
```

**B. Go to:** https://vercel.com/new

**C. Import:**
- Click **"Import Project"**
- Select `mediflow` repository

**D. Configure:**
- Framework: `Vite`
- Root Directory: `frontend` (click Edit to set)
- Build Command: `npm run build`
- Output Directory: `dist`

**E. Environment Variables:**

Add these two:

```
VITE_API_URL
https://YOUR-RENDER-BACKEND-URL.onrender.com/api

VITE_GOOGLE_MAPS_API_KEY
AIzaSyA7BbOg23mnCbGIEXG25MvC0ZongQ80Zy0
```

**F. Deploy:**
- Click **"Deploy"**
- Wait 1-2 minutes

**G. Save Your Frontend URL:**
- Copy URL like: `https://mediflow.vercel.app`

---

## 🔄 STEP 4: Update CORS (1 minute)

**After frontend is deployed:**

1. Go back to Render: https://dashboard.render.com
2. Click your `mediflow-backend` service
3. Click **"Environment"**
4. Find `CORS_ORIGINS`
5. Update to: `https://your-vercel-app.vercel.app`
6. Click **"Save Changes"**
7. Wait for auto-redeploy (1-2 minutes)

---

## 🎉 You're Live!

### Test Your App:

1. Visit: `https://your-vercel-app.vercel.app`
2. Register a new account
3. Login and test features

### Your URLs:
- **Frontend**: `https://your-app.vercel.app`
- **Backend**: `https://your-backend.onrender.com`
- **API Docs**: `https://your-backend.onrender.com/api/docs`

---

## 📝 Quick Troubleshooting

**Problem**: "Cannot connect to backend"  
**Fix**: Check `VITE_API_URL` in Vercel matches Render URL

**Problem**: "CORS Error"  
**Fix**: Update `CORS_ORIGINS` in Render to include Vercel URL

**Problem**: "Backend is slow"  
**Reason**: Free tier spins down after 15 minutes (normal)

---

## ⚠️ Important Notes

### Free Tier Info:
- **Backend (Render)**: Spins down after 15 min of inactivity
- **Frontend (Vercel)**: Always fast, global CDN
- **Cost**: $0/month

### To Remove Spin-Down:
- Upgrade Render to $7/month for always-on backend

---

## 🎊 Success Checklist

- [ ] Pushed code to GitHub
- [ ] Backend deployed on Render
- [ ] Backend health check passes
- [ ] Frontend deployed on Vercel  
- [ ] Updated CORS in Render
- [ ] Can register and login
- [ ] All features working

**All done?** 🎉 **Congratulations! Your app is live!**

---

## 📞 Need Help?

- **Full Guide**: Read `DEPLOYMENT_STEPS.md`
- **Render Docs**: https://render.com/docs
- **Vercel Docs**: https://vercel.com/docs

---

*Ready to deploy? Start with Step 1!*
