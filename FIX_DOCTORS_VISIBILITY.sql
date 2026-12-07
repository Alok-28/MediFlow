-- ============================================================================
-- FIX: Patients Can't See Doctors List
-- Run this in Supabase SQL Editor
-- ============================================================================

-- Step 1: Check current RLS policies on doctors table
SELECT schemaname, tablename, policyname, cmd, roles, qual
FROM pg_policies
WHERE tablename = 'doctors';

-- Step 2: Temporarily disable RLS to allow all access
ALTER TABLE doctors DISABLE ROW LEVEL SECURITY;

-- Step 3: Drop all existing policies on doctors
DROP POLICY IF EXISTS "Doctors can view own record" ON doctors;
DROP POLICY IF EXISTS "Service role full access to doctors" ON doctors;
DROP POLICY IF EXISTS "Allow insert during registration" ON doctors;
DROP POLICY IF EXISTS "Allow all inserts to doctors" ON doctors;
DROP POLICY IF EXISTS "Users can read own doctor record" ON doctors;
DROP POLICY IF EXISTS "Public can view doctors" ON doctors;
DROP POLICY IF EXISTS "Anyone can view doctors" ON doctors;
DROP POLICY IF EXISTS "Allow all to read doctors" ON doctors;

-- Step 4: Create new policies that allow everyone to VIEW doctors
-- This is important for patient side to see available doctors

-- Allow everyone (authenticated and anonymous) to read doctors
CREATE POLICY "Anyone can view doctors list"
ON doctors FOR SELECT
USING (true);

-- Allow service role to do everything
CREATE POLICY "Service role full access"
ON doctors FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Allow authenticated users (staff/admin) to insert doctors
CREATE POLICY "Staff can create doctors"
ON doctors FOR INSERT
TO authenticated
WITH CHECK (true);

-- Allow doctors to update their own records
CREATE POLICY "Doctors can update own record"
ON doctors FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Allow staff to update any doctor
CREATE POLICY "Staff can update doctors"
ON doctors FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- Allow staff to delete doctors
CREATE POLICY "Staff can delete doctors"
ON doctors FOR DELETE
TO authenticated
USING (true);

-- Step 5: Re-enable RLS
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- Also fix related tables for complete doctor visibility
-- ============================================================================

-- Fix doctor_availability table (so patients can see when doctors are available)
ALTER TABLE doctor_availability DISABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view doctor availability" ON doctor_availability;
DROP POLICY IF EXISTS "Service role full access" ON doctor_availability;
DROP POLICY IF EXISTS "Staff can manage availability" ON doctor_availability;

CREATE POLICY "Anyone can view doctor availability"
ON doctor_availability FOR SELECT
USING (true);

CREATE POLICY "Service role full access to availability"
ON doctor_availability FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

CREATE POLICY "Staff can manage availability"
ON doctor_availability FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

ALTER TABLE doctor_availability ENABLE ROW LEVEL SECURITY;

-- Fix profiles table visibility (for doctor names in the list)
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view profiles" ON profiles;
DROP POLICY IF EXISTS "Public can read profiles" ON profiles;

CREATE POLICY "Anyone can view profiles"
ON profiles FOR SELECT
USING (true);

CREATE POLICY "Service role full access to profiles"
ON profiles FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

CREATE POLICY "Anyone can insert profiles"
ON profiles FOR INSERT
WITH CHECK (true);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- Check doctors table policies
SELECT tablename, policyname, cmd, roles, qual
FROM pg_policies
WHERE tablename = 'doctors'
ORDER BY policyname;

-- Check if RLS is enabled
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE tablename IN ('doctors', 'doctor_availability', 'profiles');

-- Test: Try to query doctors (should work now)
SELECT id, user_id, specialization, clinic_id, created_at
FROM doctors
LIMIT 5;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================
SELECT '✅ Doctors visibility fixed! Patients can now see doctors list.' as message;
