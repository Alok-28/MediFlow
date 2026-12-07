# 🔧 Registration Issue - Quick Fix Guide

## 🚨 Common Registration Failures

### Issue 1: CORS Error
**Symptom:** Network error, can't reach backend  
**Cause:** CORS not updated with Vercel URL

**Fix:**
1. Go to Render: https://dashboard.render.com
2. Click "mediflow-backend-aroi" service
3. Click "Environment" → Find "CORS_ORIGINS"
4. Update to: `https://YOUR-VERCEL-URL.vercel.app`
5. Save and wait for redeploy (1-2 min)

---

### Issue 2: Email Confirmation Required
**Symptom:** "Email confirmation required" or "Check your email"  
**Cause:** Supabase email confirmation is enabled

**Fix in Supabase:**
1. Go to: https://supabase.com/dashboard
2. Select "mediflow" project
3. Go to: Authentication → Email Templates → Settings
4. Find "Enable email confirmations"
5. **DISABLE** it (turn OFF)
6. Try registration again

---

### Issue 3: RLS Policy Blocking
**Symptom:** "new row violates row-level security policy"  
**Cause:** RLS policies too restrictive

**Check in Supabase:**
1. Go to: SQL Editor
2. Run this query:
```sql
-- Check if profiles RLS allows inserts
SELECT * FROM pg_policies WHERE tablename = 'profiles';
```

**Quick Fix - Run this:**
```sql
-- Allow service role to insert profiles
DROP POLICY IF EXISTS "Allow service role to insert profiles" ON profiles;
CREATE POLICY "Allow service role to insert profiles"
ON profiles FOR INSERT
TO service_role
WITH CHECK (true);

-- Allow authenticated users to insert their own profile
DROP POLICY IF EXISTS "Users can insert own profile during registration" ON profiles;
CREATE POLICY "Users can insert own profile during registration"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

-- Allow anon users to insert during registration
DROP POLICY IF EXISTS "Allow anon to insert during registration" ON profiles;
CREATE POLICY "Allow anon to insert during registration"
ON profiles FOR INSERT
TO anon
WITH CHECK (true);
```

---

### Issue 4: Backend Environment Variables
**Symptom:** "Cannot connect to database"  
**Cause:** Missing or wrong environment variables

**Check in Render:**
1. Go to Environment tab
2. Verify these exist and are correct:
   - `SUPABASE_URL`: https://ngqffsohwozzcakczhom.supabase.co
   - `SUPABASE_KEY`: (service_role key - starts with eyJ...)
   - `SUPABASE_ANON_KEY`: (anon key - starts with eyJ...)

---

### Issue 5: Phone Field Missing
**Symptom:** "phone is required" or similar  
**Cause:** Frontend not sending phone

**Check registration payload:**
Open browser console (F12) → Network tab → Look at the request to `/auth/register`

**Expected payload:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "full_name": "John Doe",
  "phone": "1234567890",
  "role": "patient"
}
```

---

## 🔍 How to Debug

### Step 1: Open Browser Console
1. Press `F12` on your registration page
2. Go to "Console" tab
3. Try registering
4. Look for red error messages

### Step 2: Check Network Tab
1. Press `F12`
2. Go to "Network" tab
3. Try registering
4. Click on the failed request
5. Look at:
   - **Request URL**: Should be `https://mediflow-backend-aroi.onrender.com/api/auth/register`
   - **Status Code**: 
     - 400: Bad request (check payload)
     - 401: Unauthorized (check CORS)
     - 403: Forbidden (check RLS policies)
     - 500: Server error (check backend logs)
   - **Response**: Shows error message

### Step 3: Check Backend Logs
1. Go to Render dashboard
2. Click "mediflow-backend-aroi"
3. Click "Logs" tab
4. Try registration
5. Look for error messages

---

## ✅ Quick Fixes Based on Error

### "CORS policy" error
```
Update CORS_ORIGINS in Render with your Vercel URL
```

### "Email confirmation required"
```
Disable email confirmations in Supabase:
Authentication → Providers → Email → Disable confirmation
```

### "Row-level security policy"
```
Run the RLS fix SQL above in Supabase SQL Editor
```

### "Cannot connect to database"
```
Check SUPABASE_URL and SUPABASE_KEY in Render environment
```

### "Network request failed"
```
1. Backend might be spinning up (wait 30 seconds)
2. CORS not configured (update in Render)
3. Backend URL wrong in frontend
```

---

## 🧪 Test Registration Step-by-Step

### 1. First, test backend directly:

**Health Check:**
Visit: `https://mediflow-backend-aroi.onrender.com/health`

Expected: `{"status":"healthy","service":"MediFlow API"}`

**API Docs:**
Visit: `https://mediflow-backend-aroi.onrender.com/api/docs`

Try registration through Swagger UI:
1. Find `/api/auth/register` endpoint
2. Click "Try it out"
3. Fill in:
```json
{
  "email": "test@example.com",
  "password": "test123",
  "full_name": "Test User",
  "phone": "1234567890",
  "role": "patient"
}
```
4. Click "Execute"
5. Check response

**If this works:** Frontend issue (CORS or axios config)  
**If this fails:** Backend issue (Supabase config or RLS)

### 2. Check Frontend API URL

**In Vercel:**
1. Go to: https://vercel.com/dashboard
2. Click your project
3. Go to: Settings → Environment Variables
4. Check `VITE_API_URL` is: `https://mediflow-backend-aroi.onrender.com/api`
5. If wrong, update and redeploy

---

## 🎯 Most Likely Fixes

### Priority 1: Update CORS (90% of issues)
```
Render → Environment → CORS_ORIGINS → Add Vercel URL → Save
```

### Priority 2: Disable Email Confirmation
```
Supabase → Authentication → Settings → Disable email confirmation
```

### Priority 3: Fix RLS Policies
```
Run the SQL fix provided above
```

---

## 📞 Still Not Working?

Please provide:
1. **Your Vercel URL**
2. **Error message from browser console** (F12 → Console)
3. **Network request details** (F12 → Network → Click failed request)
4. **Backend logs** (Render → Logs)

I'll help you debug further!

---

## ✅ Success Checklist

After fixing:
- [ ] Backend health check works
- [ ] Can register through Swagger UI
- [ ] CORS includes Vercel URL
- [ ] Email confirmation disabled
- [ ] Can register through frontend
- [ ] Can login with new account
- [ ] Dashboard loads correctly

---

*Last Updated: December 7, 2026*
