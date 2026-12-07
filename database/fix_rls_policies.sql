-- Fix RLS policies to allow registration
-- Run this in Supabase SQL Editor

-- Drop existing policies that might be blocking inserts
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Service role can insert profiles" ON profiles;

-- Allow service role (backend) to insert profiles during registration
CREATE POLICY "Allow service role to insert profiles"
ON profiles FOR INSERT
TO service_role
WITH CHECK (true);

-- Allow authenticated users to insert their own profile
CREATE POLICY "Users can insert own profile during signup"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

-- Allow anon users to insert profiles (for registration)
CREATE POLICY "Allow anon to insert profiles during registration"
ON profiles FOR INSERT
TO anon
WITH CHECK (true);

-- Verify policies
SELECT * FROM pg_policies WHERE tablename = 'profiles';
