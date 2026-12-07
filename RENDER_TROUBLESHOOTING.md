# 🔧 Render Deployment Troubleshooting

## ✅ Issue #1: Websockets Dependency Conflict (FIXED)

### Problem
```
ERROR: Cannot install -r backend/requirements.txt (line 9) and websockets==17.4 
because these package versions have conflicting dependencies.

The conflict is caused by:
    The user requested websockets==17.4
    realtime 2.34.1 depends on websockets<16 and >=11
```

### Root Cause
- `realtime==2.34.1` requires `websockets<16`
- We had `websockets==17.4` which is too new

### Solution Applied ✅
Changed in `backend/requirements.txt`:
```
websockets==15.1  # Changed from 17.4
```

This is compatible with realtime's requirement (`<16` and `>=11`)

### Status
✅ **FIXED** - Pushed to GitHub (commit: 82935d9)

---

## 🚀 How to Retry Deployment on Render

After the fix is on GitHub, you have 3 options:

### Option 1: Automatic Re-deploy (Recommended)
1. Render should auto-detect the new commit
2. Click **"Deploy"** when prompted
3. Wait for build to complete

### Option 2: Manual Deploy
1. Go to Render dashboard: https://dashboard.render.com
2. Click your **"mediflow-backend"** service
3. Click **"Manual Deploy"** button (top right)
4. Select **"Deploy latest commit"**
5. Wait for build to complete

### Option 3: Clear Cache & Deploy
1. Go to Render dashboard
2. Click your service
3. Click **"Manual Deploy"** → **"Clear build cache & deploy"**
4. This ensures a completely fresh build

---

## ✅ Expected Successful Build Output

You should see logs like:
```
==> Cloning from https://github.com/Alok-28/MediFlow
==> Checking out commit 82935d9...
==> Using Python version 3.14.10
==> Running build command 'pip install -r backend/requirements.txt'
Collecting fastapi==0.115.6
Collecting uvicorn==0.34.0
Collecting supabase==2.34.1
Collecting websockets==15.1
...
Successfully installed fastapi-0.115.6 uvicorn-0.34.0 ...
==> Build successful 🎉
==> Deploying...
==> Your service is live 🎉
```

---

## 🎯 Verification Steps

Once deployment succeeds:

### 1. Check Service Status
- Render dashboard should show: **"Live" (green)**
- No error messages in logs

### 2. Get Your Backend URL
- Look at the top of Render dashboard
- Example: `https://mediflow-backend.onrender.com`
- **SAVE THIS URL!**

### 3. Test Health Endpoint
Visit: `https://your-backend-url.onrender.com/health`

**Expected Response:**
```json
{
  "status": "healthy",
  "service": "MediFlow API",
  "version": "1.0.0"
}
```

### 4. Test Database Connection
Visit: `https://your-backend-url.onrender.com/health/database`

**Expected Response:**
```json
{
  "status": "healthy",
  "database": "connected"
}
```

### 5. Check API Documentation
Visit: `https://your-backend-url.onrender.com/api/docs`

**Expected:** Interactive Swagger UI with all endpoints

---

## 🆘 Other Common Render Issues

### Issue: Build succeeds but service won't start

**Check Start Command:**
```
cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

**Common mistakes:**
- Missing `cd backend` (tries to run from root)
- Wrong path: `app.main:app` (must match your file structure)
- Missing `--port $PORT` (Render needs this)

**Fix:**
1. Go to Render → Settings
2. Update Start Command
3. Save and redeploy

---

### Issue: "Cannot connect to database"

**Check Environment Variables:**
1. Go to Render → Environment
2. Verify these are set:
   - `SUPABASE_URL`
   - `SUPABASE_KEY`
   - `SUPABASE_ANON_KEY`

**Common mistakes:**
- Extra spaces in values
- Wrong key type (anon vs service_role)
- Missing HTTPS in URL

**Fix:**
1. Update environment variables
2. Click "Save Changes"
3. Wait for auto-redeploy

---

### Issue: "Module not found" errors

**Possible causes:**
- Missing dependency in `requirements.txt`
- Typo in import statement

**Fix:**
1. Update `requirements.txt` locally
2. Test locally: `pip install -r backend/requirements.txt`
3. Commit and push
4. Redeploy on Render

---

### Issue: Deployment is very slow

**Explanation:**
- First deployment takes 5-10 minutes (normal)
- Installing Python packages takes time
- Pillow (image library) is particularly large

**This is normal!** Just wait it out.

---

### Issue: Service keeps spinning down

**Explanation:**
- Free tier spins down after 15 minutes of inactivity
- This is expected behavior

**Options:**
1. **Accept it** - First request takes ~30 seconds to wake up
2. **Upgrade** - $7/month for always-on service

---

## 📊 Monitoring Your Deployment

### Real-time Logs
1. Go to Render dashboard
2. Click your service
3. Click **"Logs"** tab
4. Watch real-time output

### Metrics
1. Click **"Metrics"** tab
2. See: CPU, Memory, Response time
3. Useful for debugging performance issues

### Events
1. Click **"Events"** tab
2. See: Deployments, restarts, errors
3. Useful for tracking deployment history

---

## ✅ Deployment Success Checklist

After deployment succeeds, verify:

- [ ] Service status shows "Live" (green)
- [ ] No errors in logs
- [ ] Health check endpoint works
- [ ] Database health check works
- [ ] API docs are accessible
- [ ] Backend URL saved for frontend deployment

**All checked?** ✅ **Backend is ready! Move to frontend deployment.**

---

## 🔄 Making Changes After Deployment

### Code Changes:
1. Update code locally
2. Test locally
3. Commit: `git add . && git commit -m "Your message"`
4. Push: `git push`
5. Render auto-deploys (or click Manual Deploy)

### Environment Variable Changes:
1. Go to Render → Environment
2. Edit/Add variables
3. Click "Save Changes"
4. Automatic redeploy (1-2 minutes)

### Configuration Changes:
1. Go to Render → Settings
2. Update settings
3. Save
4. Redeploy if needed

---

## 📞 Additional Help

**Render Documentation:**
- General: https://render.com/docs
- Python: https://render.com/docs/deploy-fastapi
- Troubleshooting: https://render.com/docs/troubleshooting-deploys

**Common Logs to Check:**
- Build logs: Shows pip install process
- Deploy logs: Shows service startup
- Runtime logs: Shows application logs

**Render Community:**
- Discord: https://discord.gg/render
- Forum: https://community.render.com

---

## 🎉 Summary

**Issue Fixed:** ✅ Websockets version conflict resolved  
**Current Status:** Ready to deploy on Render  
**Next Step:** Retry deployment (should succeed now!)

After backend deploys successfully, proceed to frontend deployment!

---

*Last Updated: December 7, 2026*  
*Fix Applied: Commit 82935d9*
