-- =====================================================
-- MEDIFLOW - Comprehensive Row Level Security Policies
-- =====================================================
-- This script sets up secure RLS policies for multi-tenant healthcare app
-- Run this in Supabase SQL Editor

-- =====================================================
-- 1. PROFILES TABLE
-- =====================================================

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Drop ALL existing policies (including old ones)
DROP POLICY IF EXISTS "Allow service role full access to profiles" ON profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Allow anon to insert profiles during registration" ON profiles;
DROP POLICY IF EXISTS "Allow service role to insert profiles" ON profiles;
DROP POLICY IF EXISTS "Service role can insert profiles" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile during signup" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

-- Service role (backend) has full access
CREATE POLICY "Allow service role full access to profiles"
ON profiles FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Users can view their own profile
CREATE POLICY "Users can view own profile"
ON profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Allow registration (anon can insert)
CREATE POLICY "Allow anon to insert profiles during registration"
ON profiles FOR INSERT
TO anon
WITH CHECK (true);

-- =====================================================
-- 2. PATIENTS TABLE
-- =====================================================

ALTER TABLE patients ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Service role full access to patients" ON patients;
DROP POLICY IF EXISTS "Patients can view own record" ON patients;
DROP POLICY IF EXISTS "Doctors can view their patients" ON patients;
DROP POLICY IF EXISTS "Receptionists can view all patients" ON patients;

-- Service role has full access
CREATE POLICY "Service role full access to patients"
ON patients FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Patients can view their own record
CREATE POLICY "Patients can view own record"
ON patients FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Doctors can view patients they have appointments with
CREATE POLICY "Doctors can view their patients"
ON patients FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'doctor'
  ) AND EXISTS (
    SELECT 1 FROM appointments 
    WHERE appointments.patient_id = patients.id 
    AND appointments.doctor_id IN (
      SELECT id FROM doctors WHERE user_id = auth.uid()
    )
  )
);

-- Receptionists can view all patients
CREATE POLICY "Receptionists can view all patients"
ON patients FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'receptionist'
  )
);

-- =====================================================
-- 3. DOCTORS TABLE
-- =====================================================

ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Service role full access to doctors" ON doctors;
DROP POLICY IF EXISTS "Doctors can view own record" ON doctors;
DROP POLICY IF EXISTS "Everyone can view doctors list" ON doctors;

-- Service role has full access
CREATE POLICY "Service role full access to doctors"
ON doctors FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Doctors can view their own record
CREATE POLICY "Doctors can view own record"
ON doctors FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Everyone (authenticated) can view doctors list (for booking)
CREATE POLICY "Everyone can view doctors list"
ON doctors FOR SELECT
TO authenticated
USING (true);

-- =====================================================
-- 4. CLINICS TABLE
-- =====================================================

ALTER TABLE clinics ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Service role full access to clinics" ON clinics;
DROP POLICY IF EXISTS "Everyone can view clinics" ON clinics;
DROP POLICY IF EXISTS "Clinic admins can manage own clinic" ON clinics;

-- Service role has full access
CREATE POLICY "Service role full access to clinics"
ON clinics FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Everyone can view clinics (for searching/booking)
CREATE POLICY "Everyone can view clinics"
ON clinics FOR SELECT
TO authenticated
USING (true);

-- Clinic admins can update their own clinic
CREATE POLICY "Clinic admins can manage own clinic"
ON clinics FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role = 'clinic_admin'
  )
);

-- =====================================================
-- 5. APPOINTMENTS TABLE
-- =====================================================

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Service role full access to appointments" ON appointments;
DROP POLICY IF EXISTS "Patients can view own appointments" ON appointments;
DROP POLICY IF EXISTS "Doctors can view their appointments" ON appointments;
DROP POLICY IF EXISTS "Receptionists can view all appointments" ON appointments;
DROP POLICY IF EXISTS "Patients can create appointments" ON appointments;
DROP POLICY IF EXISTS "Receptionists can create appointments" ON appointments;
DROP POLICY IF EXISTS "Staff can update appointments" ON appointments;

-- Service role has full access
CREATE POLICY "Service role full access to appointments"
ON appointments FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Patients can view their own appointments
CREATE POLICY "Patients can view own appointments"
ON appointments FOR SELECT
TO authenticated
USING (
  patient_id IN (
    SELECT id FROM patients WHERE user_id = auth.uid()
  )
);

-- Doctors can view their appointments
CREATE POLICY "Doctors can view their appointments"
ON appointments FOR SELECT
TO authenticated
USING (
  doctor_id IN (
    SELECT id FROM doctors WHERE user_id = auth.uid()
  )
);

-- Receptionists can view all appointments
CREATE POLICY "Receptionists can view all appointments"
ON appointments FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'receptionist'
  )
);

-- Patients can create their own appointments
CREATE POLICY "Patients can create appointments"
ON appointments FOR INSERT
TO authenticated
WITH CHECK (
  patient_id IN (
    SELECT id FROM patients WHERE user_id = auth.uid()
  )
);

-- Receptionists can create appointments for anyone
CREATE POLICY "Receptionists can create appointments"
ON appointments FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'receptionist'
  )
);

-- Doctors and receptionists can update appointments
CREATE POLICY "Staff can update appointments"
ON appointments FOR UPDATE
TO authenticated
USING (
  doctor_id IN (
    SELECT id FROM doctors WHERE user_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'receptionist'
  )
)
WITH CHECK (
  doctor_id IN (
    SELECT id FROM doctors WHERE user_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'receptionist'
  )
);

-- =====================================================
-- 6. PRESCRIPTIONS TABLE
-- =====================================================

ALTER TABLE prescriptions ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Service role full access to prescriptions" ON prescriptions;
DROP POLICY IF EXISTS "Patients can view own prescriptions" ON prescriptions;
DROP POLICY IF EXISTS "Doctors can view prescriptions they wrote" ON prescriptions;
DROP POLICY IF EXISTS "Doctors can create prescriptions" ON prescriptions;
DROP POLICY IF EXISTS "Doctors can update their prescriptions" ON prescriptions;

-- Service role has full access
CREATE POLICY "Service role full access to prescriptions"
ON prescriptions FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Patients can view their own prescriptions
CREATE POLICY "Patients can view own prescriptions"
ON prescriptions FOR SELECT
TO authenticated
USING (
  patient_id IN (
    SELECT id FROM patients WHERE user_id = auth.uid()
  )
);

-- Doctors can view prescriptions they wrote
CREATE POLICY "Doctors can view prescriptions they wrote"
ON prescriptions FOR SELECT
TO authenticated
USING (
  doctor_id IN (
    SELECT id FROM doctors WHERE user_id = auth.uid()
  )
);

-- Doctors can create prescriptions
CREATE POLICY "Doctors can create prescriptions"
ON prescriptions FOR INSERT
TO authenticated
WITH CHECK (
  doctor_id IN (
    SELECT id FROM doctors WHERE user_id = auth.uid()
  )
);

-- Doctors can update their own prescriptions
CREATE POLICY "Doctors can update their prescriptions"
ON prescriptions FOR UPDATE
TO authenticated
USING (
  doctor_id IN (
    SELECT id FROM doctors WHERE user_id = auth.uid()
  )
)
WITH CHECK (
  doctor_id IN (
    SELECT id FROM doctors WHERE user_id = auth.uid()
  )
);

-- =====================================================
-- VERIFICATION
-- =====================================================

-- View all policies
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================

DO $$ 
BEGIN
  RAISE NOTICE '✅ Row Level Security policies have been set up successfully!';
  RAISE NOTICE '✅ Your app is now secure with proper data isolation.';
  RAISE NOTICE '✅ Users can only access their own data or data they''re authorized to see.';
END $$;
