# ✅ Step 1 Complete: Code Pushed to GitHub!

## 🎉 GitHub Repository
Your code is now live at: **https://github.com/Alok-28/MediFlow**

---

## 🚀 NEXT: Deploy Backend to Render (5 minutes)

### Step-by-Step Instructions:

#### 1. Go to Render Dashboard
Visit: **https://dashboard.render.com/**

If you don't have an account:
- Click "Get Started"
- Sign up with GitHub (recommended)

#### 2. Create New Web Service
- Click the **"New +"** button (top right)
- Select **"Web Service"**

#### 3. Connect GitHub Repository
- Click **"Connect account"** under GitHub
- Authorize Render to access your repositories
- Find and select: **"Alok-28/MediFlow"**
- Click **"Connect"**

#### 4. Configure the Service

Fill in these settings:

**Basic Settings:**
```
Name: mediflow-backend
Region: Oregon (US West)
Branch: main
Root Directory: (leave empty)
Runtime: Python 3
```

**Build & Deploy:**
```
Build Command: pip install -r backend/requirements.txt
Start Command: cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

**Instance Type:**
```
Plan: Free
```

#### 5. Add Environment Variables

Click **"Advanced"** to expand, then click **"Add Environment Variable"** for each:

**Copy and paste these one by one:**

```
Name: SUPABASE_URL
Value: https://ngqffsohwozzcakczhom.supabase.co

Name: SUPABASE_KEY
Value: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ncWZmc29od296emNha2N6aG9tIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5NjQwMzM5MiwiZXhwIjoyMTExOTc5MzkyfQ.AHBI-CtAOXerLQOyKGa5M5botXCBS2uNTDgnKLuLXcA

Name: SUPABASE_ANON_KEY
Value: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ncWZmc29od296emNha2N6aG9tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0MDMzOTIsImV4cCI6MjExMTk3OTM5Mn0.y905SZLKpBIItxAoff5tqkwztjL-fnd0XQjRuob6TqI

Name: JWT_SECRET_KEY
Value: cdhR2A0AdxTSBsiiwBCilFy8tnof0_GPDAYOF7T-llU

Name: JWT_ALGORITHM
Value: HS256

Name: ACCESS_TOKEN_EXPIRE_MINUTES
Value: 1440

Name: REFRESH_TOKEN_EXPIRE_DAYS
Value: 7

Name: API_V1_PREFIX
Value: /api

Name: PROJECT_NAME
Value: MediFlow API

Name: VERSION
Value: 1.0.0

Name: DEBUG
Value: False

Name: CORS_ORIGINS
Value: http://localhost:3000

Name: PRESCRIPTIONS_BUCKET
Value: prescriptions

Name: DOCUMENTS_BUCKET
Value: documents

Name: DEFAULT_PAGE_SIZE
Value: 20

Name: MAX_PAGE_SIZE
Value: 100
```

**Note:** We'll update CORS_ORIGINS after deploying the frontend

#### 6. Deploy!
- Scroll down
- Click the big **"Create Web Service"** button
- Wait 3-5 minutes for deployment

#### 7. Monitor Deployment
You'll see logs streaming. Wait for:
```
==> Build successful 🎉
==> Deploying...
==> Your service is live 🎉
```

#### 8. Get Your Backend URL
Once deployed, you'll see your URL at the top:
```
https://mediflow-backend.onrender.com
```
Or something like:
```
https://mediflow-backend-xxxx.onrender.com
```

**📝 SAVE THIS URL! You need it for the next step!**

#### 9. Test Your Backend
Visit: `https://your-backend-url.onrender.com/health`

You should see:
```json
{
  "status": "healthy",
  "service": "MediFlow API",
  "version": "1.0.0"
}
```

✅ **If you see this, your backend is working!**

---

## ⏭️ What's Next?

After your backend is deployed:

1. **Copy your backend URL** (e.g., `https://mediflow-backend.onrender.com`)
2. **Proceed to deploy frontend** (see NEXT_DEPLOY_FRONTEND.md)

---

## 🆘 Troubleshooting

### "Build Failed"
**Check:**
- Make sure all environment variables are added
- Check the build logs for specific errors
- Verify `backend/requirements.txt` exists in GitHub

**Fix:**
- Click "Manual Deploy" → "Deploy latest commit" to retry

### "Service Won't Start"
**Check:**
- Start command is: `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- All environment variables are set correctly
- Check the logs for error messages

### "Database Connection Failed"
**Check:**
- `SUPABASE_URL` and `SUPABASE_KEY` are correct
- No extra spaces in environment variable values

---

## 💡 Tips

**Free Tier Info:**
- Backend will spin down after 15 minutes of inactivity
- First request after spin-down takes ~30 seconds to wake up
- This is normal for the free tier!
- Upgrade to $7/month to keep it always on

**Monitoring:**
- Click "Metrics" to see performance graphs
- Click "Logs" to see real-time logs
- Set up email alerts in Settings

---

## ✅ Checklist

- [ ] Render account created
- [ ] Connected GitHub repository
- [ ] Configured service settings
- [ ] Added all 16 environment variables
- [ ] Clicked "Create Web Service"
- [ ] Deployment successful (shows "Live")
- [ ] Backend URL saved
- [ ] Health check passes

**Once all checked, move to deploying frontend!**

---

**Next Guide:** See `NEXT_DEPLOY_FRONTEND.md` after backend is deployed

**Need help?** Check Render docs: https://render.com/docs
