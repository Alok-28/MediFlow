-- ============================================================================
-- QUICK FIX FOR REGISTRATION ISSUES
-- Run this in Supabase SQL Editor
-- ============================================================================

-- Step 1: Temporarily disable RLS on profiles table to allow registration
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- Step 2: Drop all existing policies on profiles
DROP POLICY IF EXISTS "Allow service role to insert profiles" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile during registration" ON profiles;
DROP POLICY IF EXISTS "Allow anon to insert during registration" ON profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Service role full access to profiles" ON profiles;

-- Step 3: Create simple policies that allow registration
CREATE POLICY "Allow all inserts to profiles"
ON profiles FOR INSERT
WITH CHECK (true);

CREATE POLICY "Allow users to read own profile"
ON profiles FOR SELECT
USING (auth.uid() = id OR auth.role() = 'service_role');

CREATE POLICY "Allow users to update own profile"
ON profiles FOR UPDATE
USING (auth.uid() = id OR auth.role() = 'service_role');

-- Step 4: Re-enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Step 5: Check if patients table also needs RLS fix
ALTER TABLE patients DISABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Patients can view own record" ON patients;
DROP POLICY IF EXISTS "Service role full access to patients" ON patients;
DROP POLICY IF EXISTS "Allow insert during registration" ON patients;

CREATE POLICY "Allow all inserts to patients"
ON patients FOR INSERT
WITH CHECK (true);

CREATE POLICY "Users can read own patient record"
ON patients FOR SELECT
USING (user_id = auth.uid() OR auth.role() = 'service_role');

ALTER TABLE patients ENABLE ROW LEVEL SECURITY;

-- Step 6: Check doctors table
ALTER TABLE doctors DISABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Doctors can view own record" ON doctors;
DROP POLICY IF EXISTS "Service role full access to doctors" ON doctors;
DROP POLICY IF EXISTS "Allow insert during registration" ON doctors;

CREATE POLICY "Allow all inserts to doctors"
ON doctors FOR INSERT
WITH CHECK (true);

CREATE POLICY "Users can read own doctor record"
ON doctors FOR SELECT
USING (user_id = auth.uid() OR auth.role() = 'service_role');

ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- Check if policies are created
SELECT schemaname, tablename, policyname, cmd, qual
FROM pg_policies
WHERE tablename IN ('profiles', 'patients', 'doctors')
ORDER BY tablename, policyname;

-- Check if RLS is enabled
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE tablename IN ('profiles', 'patients', 'doctors');

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================
SELECT 'RLS policies updated successfully!' as message;
