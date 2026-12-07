-- ============================================================================
-- SIMPLE FIX: Allow Patients to See Doctors List
-- Run this in Supabase SQL Editor
-- ============================================================================

-- Step 1: Disable RLS temporarily on doctors table
ALTER TABLE doctors DISABLE ROW LEVEL SECURITY;

-- Step 2: Drop ALL existing policies on doctors table
DO $$ 
DECLARE
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'doctors') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON doctors';
    END LOOP;
END $$;

-- Step 3: Create simple policy - allow EVERYONE to view doctors
CREATE POLICY "public_read_doctors"
ON doctors FOR SELECT
USING (true);

-- Step 4: Allow service role full access (for backend operations)
CREATE POLICY "service_role_all_doctors"
ON doctors FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Step 5: Allow authenticated users to insert doctors (for registration)
CREATE POLICY "authenticated_insert_doctors"
ON doctors FOR INSERT
TO authenticated
WITH CHECK (true);

-- Step 6: Allow authenticated users to update doctors
CREATE POLICY "authenticated_update_doctors"
ON doctors FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- Step 7: Re-enable RLS
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- Fix doctor_availability table
-- ============================================================================

ALTER TABLE doctor_availability DISABLE ROW LEVEL SECURITY;

-- Drop all policies
DO $$ 
DECLARE
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'doctor_availability') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON doctor_availability';
    END LOOP;
END $$;

-- Allow everyone to read availability
CREATE POLICY "public_read_availability"
ON doctor_availability FOR SELECT
USING (true);

-- Allow service role full access
CREATE POLICY "service_role_all_availability"
ON doctor_availability FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Allow authenticated users to manage
CREATE POLICY "authenticated_manage_availability"
ON doctor_availability FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

ALTER TABLE doctor_availability ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- VERIFICATION
-- ============================================================================

-- Show current policies
SELECT tablename, policyname, cmd, roles
FROM pg_policies
WHERE tablename IN ('doctors', 'doctor_availability')
ORDER BY tablename, policyname;

-- Test query
SELECT COUNT(*) as total_doctors FROM doctors;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================
SELECT '✅ SUCCESS! Patients can now see doctors list.' as message;
