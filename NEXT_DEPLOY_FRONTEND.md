# 🚀 Step 3: Deploy Frontend to Vercel

## ✅ Prerequisites
- Backend deployed on Render ✅
- Backend URL saved (e.g., `https://mediflow-backend.onrender.com`)

---

## 📝 Before Deploying: Update Production Config

### Step 1: Update Environment File

We need to update `frontend/.env.production` with your actual backend URL.

**Current file has placeholder:**
```
VITE_API_URL=https://mediflow-backend.onrender.com/api
```

**Replace with YOUR actual Render URL:**
```
VITE_API_URL=https://your-actual-backend-url.onrender.com/api
```

**Important:** 
- Don't forget `/api` at the end!
- Use HTTPS (not HTTP)

### Step 2: Commit and Push Changes

After updating the file, run:
```bash
git add frontend/.env.production
git commit -m "Update production API URL"
git push
```

---

## 🌐 Deploy to Vercel

### Step 1: Go to Vercel
Visit: **https://vercel.com/new**

If you don't have an account:
- Click "Sign Up"
- Use "Continue with GitHub" (recommended)
- Authorize Vercel

### Step 2: Import Repository
- Click **"Import Git Repository"**
- Or click **"Add New..."** → **"Project"**
- Find: **"Alok-28/MediFlow"**
- Click **"Import"**

### Step 3: Configure Project

**Framework Preset:**
```
Vite (should auto-detect)
```

**Root Directory:**
- Click **"Edit"** next to Root Directory
- Enter: `frontend`
- Click **"Continue"**

**Build Settings:**
```
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

These should be auto-detected, but verify them!

### Step 4: Add Environment Variables

Click **"Environment Variables"** section

Add these TWO variables:

**Variable 1:**
```
Name: VITE_API_URL
Value: https://your-backend-url.onrender.com/api
```
**Important:** Use YOUR actual Render backend URL!

**Variable 2:**
```
Name: VITE_GOOGLE_MAPS_API_KEY
Value: AIzaSyA7BbOg23mnCbGIEXG25MvC0ZongQ80Zy0
```

**Environment:** Select "Production" (default)

### Step 5: Deploy!
- Click **"Deploy"** button
- Wait 1-2 minutes (much faster than Render!)

### Step 6: Monitor Deployment
You'll see:
```
Building... ⏳
Deploying... 🚀
Congratulations! 🎉
```

### Step 7: Get Your Frontend URL
Once deployed, Vercel shows your URL:
```
https://medi-flow.vercel.app
```
Or:
```
https://medi-flow-xxxx.vercel.app
```

**📝 SAVE THIS URL!**

### Step 8: Visit Your App
Click the URL or the **"Visit"** button

You should see your MediFlow landing page! 🎉

---

## 🔄 CRITICAL: Update CORS in Backend

Your frontend can't communicate with backend until we update CORS!

### Step 1: Go Back to Render
Visit: **https://dashboard.render.com**

### Step 2: Select Your Service
Click on **"mediflow-backend"**

### Step 3: Go to Environment
Click **"Environment"** in the left sidebar

### Step 4: Update CORS_ORIGINS
- Find the **"CORS_ORIGINS"** variable
- Click **"Edit"**
- Change from: `http://localhost:3000`
- Change to: `https://your-vercel-app.vercel.app`
- Example: `https://medi-flow.vercel.app`
- Click **"Save Changes"**

### Step 5: Wait for Redeploy
- Render will automatically redeploy (1-2 minutes)
- Watch for status to show **"Live"** again

---

## ✅ Test Your Live App!

### Step 1: Visit Your Vercel URL
Go to: `https://your-vercel-app.vercel.app`

### Step 2: Register a New Account
- Click **"Register"** button
- Fill in details:
  ```
  Name: Test Patient
  Email: patient@test.com
  Phone: 1234567890
  Role: Patient
  Password: Test123!@#
  ```
- Click **"Create Account"**

**Expected:** ✅ Success message, redirected to login

### Step 3: Login
- Login with the credentials you just created
- **Expected:** ✅ See Patient Dashboard

### Step 4: Test Features
- ✅ Dashboard loads
- ✅ Can navigate between pages
- ✅ No CORS errors in console
- ✅ Data loads from backend

### Step 5: Create Other Role Accounts
Test with different roles:
- Register as Doctor
- Register as Receptionist
- Verify each sees appropriate dashboard

---

## 🎉 You're Live!

### Your Production URLs:

**Frontend (Vercel):**
```
https://your-app.vercel.app
```

**Backend (Render):**
```
https://your-backend.onrender.com
```

**API Documentation:**
```
https://your-backend.onrender.com/api/docs
```

**Database (Supabase):**
```
https://ngqffsohwozzcakczhom.supabase.co
(Already configured ✅)
```

---

## 🔧 Post-Deployment Tasks

### 1. Test All Features
- [ ] Patient dashboard
- [ ] Doctor dashboard
- [ ] Receptionist dashboard
- [ ] Create appointments
- [ ] Create prescriptions (doctor only)
- [ ] View analytics
- [ ] Search clinics

### 2. Create Admin Account
- Register with role: "Admin"
- Verify admin features work

### 3. Add Sample Data
- Create a few patients
- Create a few doctors
- Create some appointments
- Generate some prescriptions

### 4. Share Your App
- Share Vercel URL with users
- Share API docs with developers
- Get feedback

---

## 📊 Monitoring & Analytics

### Vercel Dashboard
- Go to: https://vercel.com/dashboard
- Click your project
- See: Deployments, Analytics, Logs

### Render Dashboard
- Go to: https://dashboard.render.com
- Click your service
- See: Metrics, Logs, Events

### Supabase Dashboard
- Go to: https://supabase.com/dashboard
- Click your project
- See: Database, Storage, Auth stats

---

## 🆘 Troubleshooting

### "Cannot connect to backend"
**Check:**
1. `VITE_API_URL` in Vercel matches your Render URL
2. Backend is showing "Live" on Render
3. CORS_ORIGINS is updated in Render

**Fix:**
- Go to Vercel → Settings → Environment Variables
- Update `VITE_API_URL`
- Redeploy (Deployments → three dots → Redeploy)

### "CORS Error"
**Symptoms:** Browser console shows CORS error
**Fix:**
- Update CORS_ORIGINS in Render backend
- Must include your Vercel URL
- Wait for Render to redeploy

### "Backend is slow on first load"
**This is normal!** Free tier spins down after 15 minutes.
- First request takes ~30 seconds to wake up
- Subsequent requests are fast
- Upgrade to $7/month for always-on

### "Authentication not working"
**Check:**
1. JWT_SECRET_KEY is set in Render
2. Supabase keys are correct
3. Try registering a new account

---

## 💡 Optimization Tips

### Custom Domain (Optional)
**For Frontend (Vercel):**
1. Go to Vercel → Settings → Domains
2. Add your domain (e.g., `mediflow.com`)
3. Update DNS records as instructed
4. Update CORS in Render to include new domain

**For Backend (Render):**
1. Go to Render → Settings → Custom Domain
2. Add subdomain (e.g., `api.mediflow.com`)
3. Update DNS records
4. Update `VITE_API_URL` in Vercel

### Always-On Backend
To remove 30-second cold start:
1. Go to Render → Settings
2. Upgrade to Starter plan ($7/month)
3. No more spin-downs!

### Enable Analytics
**Vercel:**
- Already enabled by default
- View in Dashboard → Analytics

**Add Custom Analytics:**
- Google Analytics
- Mixpanel
- PostHog

---

## 🎯 Success Checklist

- [ ] Backend deployed to Render ✅
- [ ] Frontend deployed to Vercel ✅
- [ ] CORS updated in Render ✅
- [ ] Can register new account ✅
- [ ] Can login successfully ✅
- [ ] Patient dashboard works ✅
- [ ] Doctor dashboard works ✅
- [ ] Receptionist dashboard works ✅
- [ ] Can create appointments ✅
- [ ] Can create prescriptions ✅
- [ ] All navigation working ✅
- [ ] No console errors ✅

**All checked?** 🎉 **Deployment Complete!**

---

## 📱 Next Steps

1. **Share your app** with users
2. **Monitor performance** on dashboards
3. **Gather feedback** from users
4. **Add custom domain** (optional)
5. **Upgrade to always-on** (optional)
6. **Add monitoring/alerts**

---

## 🌟 Congratulations!

Your MediFlow Healthcare Platform is now **LIVE** and serving patients worldwide! 🏥

**Your achievement:**
- ✅ Full-stack healthcare platform
- ✅ Secure authentication & authorization
- ✅ 40+ working API endpoints
- ✅ 4 role-based dashboards
- ✅ Deployed and accessible globally
- ✅ Zero monthly cost

**Share it, test it, improve it!** 🚀

---

**Questions?** Check the full guides:
- `DEPLOY_NOW.md` - Quick reference
- `DEPLOYMENT_STEPS.md` - Detailed guide
- `DEPLOY_VERCEL_RENDER.md` - Complete manual

**Platform Help:**
- Vercel: https://vercel.com/docs
- Render: https://render.com/docs
- Supabase: https://supabase.com/docs
