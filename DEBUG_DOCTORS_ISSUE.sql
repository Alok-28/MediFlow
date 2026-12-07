-- ============================================================================
-- DEBUG: Why Can't Patients See Doctors?
-- Run each query one by one to diagnose the issue
-- ============================================================================

-- Query 1: Check if doctors exist in the database
SELECT 
    id, 
    user_id, 
    specialization, 
    clinic_id,
    created_at
FROM doctors
ORDER BY created_at DESC;

-- Expected: Should show list of doctors
-- If empty: No doctors have been created yet!
-- If shows data: Doctors exist, it's a permissions issue

-- ============================================================================

-- Query 2: Check RLS status on doctors table
SELECT 
    schemaname, 
    tablename, 
    rowsecurity as rls_enabled
FROM pg_tables
WHERE tablename = 'doctors';

-- Expected: rls_enabled should be 'true' or 'false'
-- If true: RLS is enabled, check policies
-- If false: RLS is disabled, should work for everyone

-- ============================================================================

-- Query 3: List all policies on doctors table
SELECT 
    policyname,
    cmd as command,
    roles,
    qual as using_expression,
    with_check as check_expression
FROM pg_policies
WHERE tablename = 'doctors'
ORDER BY policyname;

-- Expected: Should show policies like 'public_read_doctors'
-- If empty: No policies exist!
-- If shows policies: Check if 'SELECT' command exists for public

-- ============================================================================

-- Query 4: Check profiles table (for doctor names)
SELECT 
    p.id,
    p.email,
    p.full_name,
    p.role
FROM profiles p
WHERE p.role = 'doctor'
ORDER BY p.created_at DESC;

-- Expected: Should show profiles with role='doctor'
-- If empty: Doctors registered but profiles not created
-- If shows data: Profiles exist

-- ============================================================================

-- Query 5: Join doctors with profiles to see complete data
SELECT 
    d.id as doctor_id,
    d.user_id,
    d.specialization,
    d.clinic_id,
    p.full_name,
    p.email,
    p.phone
FROM doctors d
LEFT JOIN profiles p ON d.user_id = p.id
ORDER BY d.created_at DESC;

-- Expected: Should show doctors with their profile info
-- If user_id is null: Doctor record exists but no user_id
-- If full_name is null: Profile doesn't exist for that user_id

-- ============================================================================

-- Query 6: TEMPORARY FIX - Completely disable RLS on doctors
-- (Use this only for testing!)
ALTER TABLE doctors DISABLE ROW LEVEL SECURITY;

-- Now try accessing doctors from your app
-- If it works now: Definitely an RLS policy issue
-- If still doesn't work: Frontend or API issue

-- ============================================================================

-- Query 7: Check if anon role can access doctors
-- This simulates what happens when frontend calls the API
SET ROLE anon;
SELECT COUNT(*) as can_see_doctors FROM doctors;
RESET ROLE;

-- Expected: Should return count > 0
-- If returns 0: Anon role doesn't have permission
-- If returns count: Anon can access, it's a frontend issue

-- ============================================================================

-- Query 8: Re-enable RLS (after testing)
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- RESULTS INTERPRETATION:
-- ============================================================================

-- If Query 1 returns 0 rows:
--   → Problem: No doctors created yet
--   → Solution: Create a doctor first

-- If Query 1 returns rows but Query 7 returns 0:
--   → Problem: RLS blocking anon access
--   → Solution: Run the policy fix SQL

-- If Query 7 returns rows:
--   → Problem: Frontend not calling API correctly
--   → Solution: Check browser console for errors

-- ============================================================================
