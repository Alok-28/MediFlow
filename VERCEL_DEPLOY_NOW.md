# 🚀 Deploy Frontend to Vercel - Quick Guide

## ✅ Prerequisites Complete
- ✅ Backend deployed: `https://mediflow-backend-aroi.onrender.com`
- ✅ Frontend config updated and pushed to GitHub

---

## 🌐 Deploy to Vercel (3 minutes)

### Step 1: Go to Vercel
**Visit**: https://vercel.com/new

**Don't have an account?**
- Click "Sign Up"
- Choose "Continue with GitHub" (recommended)
- Authorize Vercel to access your repositories

---

### Step 2: Import Your Repository

1. You'll see "Import Git Repository"
2. Find: **"Alok-28/MediFlow"**
3. Click **"Import"**

**Can't find it?**
- Click "Adjust GitHub App Permissions"
- Select your repository
- Click "Import"

---

### Step 3: Configure Project Settings

Vercel should auto-detect most settings, but verify these:

#### **Framework Preset:**
```
Vite
```
(Should be auto-detected ✅)

#### **Root Directory:**
⚠️ **IMPORTANT** - Click **"Edit"** next to Root Directory
```
frontend
```
Then click **"Continue"**

#### **Build Settings:**
These should be auto-filled:
```
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

---

### Step 4: Add Environment Variables

Click on **"Environment Variables"** section

**Add these TWO variables:**

#### Variable 1:
```
Name: VITE_API_URL
Value: https://mediflow-backend-aroi.onrender.com/api
```

#### Variable 2:
```
Name: VITE_GOOGLE_MAPS_API_KEY
Value: AIzaSyA7BbOg23mnCbGIEXG25MvC0ZongQ80Zy0
```

**Environment**: Leave as "Production" (default)

---

### Step 5: Deploy!

1. Scroll down
2. Click the big **"Deploy"** button
3. Wait 1-2 minutes (much faster than Render!)

You'll see:
```
Building... ⏳
Deploying... 🚀
```

---

### Step 6: Get Your Frontend URL

Once deployed, Vercel will show:
```
🎉 Congratulations!
Your project is successfully deployed.

https://medi-flow.vercel.app
```

Or something like:
```
https://medi-flow-xxxx.vercel.app
```

**📝 SAVE THIS URL!** (You'll need it for CORS update)

---

### Step 7: Visit Your App!

Click the **"Visit"** button or the URL

You should see:
- ✅ MediFlow landing page
- ✅ Beautiful UI
- ✅ Working navigation

**BUT** - You might see CORS errors if you try to login yet. That's normal!

---

## 🔄 CRITICAL: Update CORS in Backend

Your frontend can't talk to backend until we update CORS settings!

### Go Back to Render

1. Visit: https://dashboard.render.com
2. Click your **"mediflow-backend-aroi"** service
3. Click **"Environment"** in left sidebar

### Update CORS_ORIGINS

1. Find **"CORS_ORIGINS"** variable
2. Click **"Edit"**
3. Change from: `http://localhost:3000`
4. Change to: `https://your-vercel-url.vercel.app`
   - Example: `https://medi-flow.vercel.app`
   - Use YOUR actual Vercel URL!
5. Click **"Save Changes"**

### Wait for Redeploy

- Render will automatically redeploy (1-2 minutes)
- Watch for status to show **"Live"** again
- This is REQUIRED for frontend to work!

---

## ✅ Test Your Live App!

### Step 1: Visit Your Vercel URL

Go to: `https://your-vercel-app.vercel.app`

### Step 2: Register a New Account

1. Click **"Register"**
2. Fill in:
   ```
   Name: Test Patient
   Email: patient@test.com
   Phone: 1234567890
   Role: Patient
   Password: Test123!@#
   ```
3. Click **"Create Account"**

**Expected**: ✅ Success! Redirected to login

### Step 3: Login

1. Enter email: `patient@test.com`
2. Enter password: `Test123!@#`
3. Click **"Login"**

**Expected**: ✅ See Patient Dashboard!

### Step 4: Test Features

- ✅ Dashboard loads with data
- ✅ Can navigate between pages
- ✅ No CORS errors in browser console
- ✅ All features working

### Step 5: Test Other Roles

Create accounts with different roles:
- Doctor (can create prescriptions)
- Receptionist (can manage appointments)
- Admin (full access)

Verify each sees appropriate dashboard!

---

## 🎉 You're LIVE!

### Your Production URLs:

**Frontend (Vercel):**
```
https://your-app.vercel.app
```

**Backend (Render):**
```
https://mediflow-backend-aroi.onrender.com
```

**API Documentation:**
```
https://mediflow-backend-aroi.onrender.com/api/docs
```

**Database (Supabase):**
```
https://ngqffsohwozzcakczhom.supabase.co
```

---

## 🆘 Troubleshooting

### "Build Failed on Vercel"

**Check:**
- Root directory is set to `frontend`
- Build command is `npm run build`
- Environment variables are added

**Fix:**
- Go to Vercel → Settings → General
- Update root directory
- Redeploy

---

### "Cannot connect to backend"

**Symptoms:**
- Login button does nothing
- Network errors in console

**Check:**
1. Backend is "Live" on Render
2. CORS_ORIGINS is updated with Vercel URL
3. VITE_API_URL is correct in Vercel env vars

**Fix:**
- Update CORS in Render (see Step 7 above)
- Wait for Render to redeploy
- Refresh your app

---

### "CORS Error" in browser console

**Error message:**
```
Access to fetch has been blocked by CORS policy
```

**This means:**
- CORS_ORIGINS in Render doesn't include your Vercel URL
- OR Render hasn't finished redeploying after update

**Fix:**
1. Update CORS_ORIGINS in Render
2. Wait for Render to show "Live" status
3. Clear browser cache (Ctrl+Shift+R)
4. Try again

---

### "502 Bad Gateway"

**This means:**
- Backend is waking up (free tier spin-down)
- Wait 30 seconds and refresh
- This is normal for free tier!

---

## 💡 Tips

### Custom Domain (Optional)

**Add your own domain:**
1. Go to Vercel → Settings → Domains
2. Add domain (e.g., `mediflow.com`)
3. Update DNS records as instructed
4. Update CORS in Render to include new domain

### Monitor Performance

**Vercel Dashboard:**
- Analytics: See visitor stats
- Logs: See build and runtime logs
- Deployments: See deployment history

**Render Dashboard:**
- Metrics: CPU, memory usage
- Logs: Backend application logs
- Events: Deployment history

### Making Updates

**Code changes:**
1. Update code locally
2. Test locally
3. Commit: `git add . && git commit -m "message"`
4. Push: `git push`
5. Vercel auto-deploys! (30 seconds)

**Environment variables:**
- Vercel: Settings → Environment Variables → Edit
- Render: Environment → Edit variable
- Both auto-redeploy after changes

---

## 📊 Cost Summary

**Current (Free Tier):**
- Frontend (Vercel): $0/month ✅
- Backend (Render): $0/month ✅
- Database (Supabase): $0/month ✅
- **Total: $0/month**

**Free Tier Limits:**
- Vercel: 100GB bandwidth, unlimited deployments
- Render: Spins down after 15 min inactivity
- Supabase: 500MB storage, unlimited API requests

**Upgrade Options:**
- Render always-on: $7/month
- Custom domain: ~$12/year
- More storage: Varies

---

## ✅ Success Checklist

### Backend (Render):
- [✅] Deployed successfully
- [✅] Health check passes
- [✅] URL saved

### Frontend (Vercel):
- [ ] Repository imported
- [ ] Root directory set to `frontend`
- [ ] Environment variables added
- [ ] Deployed successfully
- [ ] Frontend URL saved

### Integration:
- [ ] CORS updated in Render
- [ ] Can register new account
- [ ] Can login successfully
- [ ] Dashboard loads with data
- [ ] All features working

**All checked?** 🎉 **Deployment Complete!**

---

## 🌟 What You've Built

You now have a **fully functional, production-ready healthcare platform**:

✅ Secure authentication & authorization  
✅ Role-based access control  
✅ Patient management  
✅ Doctor management  
✅ Appointment scheduling  
✅ Prescription management with PDF generation  
✅ Clinic management with location search  
✅ Analytics dashboard  
✅ Globally accessible  
✅ Fast and responsive  

**Share it, use it, improve it!** 🚀

---

## 📱 Next Steps

1. **Share your app** with users
2. **Create demo accounts** for testing
3. **Add sample data** (clinics, doctors, patients)
4. **Monitor performance** on dashboards
5. **Gather feedback** and iterate
6. **Consider custom domain**
7. **Plan for scaling** if needed

---

**🎊 Congratulations! Your MediFlow platform is LIVE!** 🎊

*Deployed: December 7, 2026*  
*Platform: Vercel + Render + Supabase*  
*Cost: $0/month*
