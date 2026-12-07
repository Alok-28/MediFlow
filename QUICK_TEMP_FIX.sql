-- ============================================================================
-- QUICK TEMPORARY FIX - Disable RLS on doctors table
-- This will make doctors visible immediately for testing
-- ============================================================================

-- Step 1: Completely disable RLS on doctors table
ALTER TABLE doctors DISABLE ROW LEVEL SECURITY;

-- Step 2: Also disable on doctor_availability
ALTER TABLE doctor_availability DISABLE ROW LEVEL SECURITY;

-- Step 3: Verify RLS is disabled
SELECT 
    tablename, 
    rowsecurity as rls_enabled
FROM pg_tables
WHERE tablename IN ('doctors', 'doctor_availability');

-- Expected: rls_enabled should be 'false' for both

-- Step 4: Count doctors
SELECT COUNT(*) as total_doctors FROM doctors;

-- Step 5: Show all doctors with profiles
SELECT 
    d.id,
    d.user_id,
    d.specialization,
    d.experience_years,
    d.clinic_id,
    p.full_name,
    p.email,
    p.phone
FROM doctors d
LEFT JOIN profiles p ON d.user_id = p.id;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================
SELECT '✅ RLS DISABLED! Doctors should be visible now.' as message;
SELECT 'Note: This is temporary. Re-enable RLS later for security.' as warning;

-- ============================================================================
-- TO RE-ENABLE RLS LATER (after fixing policies):
-- ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE doctor_availability ENABLE ROW LEVEL SECURITY;
-- ============================================================================
