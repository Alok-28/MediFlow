# Supabase Email Configuration Fix

## Problem
Registration fails with "Email address is invalid" because Supabase Auth requires email confirmation but email provider is not configured.

## Solution

### Option 1: Disable Email Confirmation (Recommended for Development)

1. Go to your Supabase Dashboard: https://supabase.com/dashboard/project/ngqffsohwozzcakczhom
2. Navigate to **Authentication** → **Settings** (or **Authentication** → **Providers** → **Email**)
3. Find the **"Enable email confirmations"** toggle
4. **Turn it OFF** (disable)
5. Click **Save**

### Option 2: Configure Email Provider (For Production)

If you want to keep email confirmations enabled:

1. Go to **Project Settings** → **Auth**
2. Scroll to **SMTP Settings**
3. Configure your SMTP provider:
   - **Host**: smtp.gmail.com (for Gmail)
   - **Port**: 587
   - **Username**: your-email@gmail.com
   - **Password**: your-app-password
   - **Sender email**: your-email@gmail.com
   - **Sender name**: MediFlow
4. Click **Save**

### Testing After Fix

1. Try registering again at: http://localhost:5173/register
2. Use test credentials:
   - Email: `test@example.com`
   - Password: `Test123!@#`
   - Full Name: `Test User`
   - Role: `Doctor`

## Current Status

✅ Backend server: http://localhost:8000  
✅ Frontend server: http://localhost:5173  
✅ Database connection: Working  
✅ API endpoints: Working  
❌ Email configuration: Needs attention

After disabling email confirmation, registration should work immediately!
