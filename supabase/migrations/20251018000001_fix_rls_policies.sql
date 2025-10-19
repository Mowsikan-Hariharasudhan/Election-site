-- =====================================================
-- FIX RLS POLICIES FOR CM POLL OTP
-- =====================================================
-- Run this script in Supabase SQL Editor to fix the 403 error

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can view cm_poll_otp" ON cm_poll_otp;
DROP POLICY IF EXISTS "Anyone can insert OTP" ON cm_poll_otp;
DROP POLICY IF EXISTS "Anyone can update their OTP" ON cm_poll_otp;
DROP POLICY IF EXISTS "Anyone can select OTP" ON cm_poll_otp;

-- Recreate policies with proper permissions
CREATE POLICY "Anyone can select OTP"
    ON cm_poll_otp FOR SELECT
    USING (true);

CREATE POLICY "Anyone can insert OTP"
    ON cm_poll_otp FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Anyone can update OTP"
    ON cm_poll_otp FOR UPDATE
    USING (true)
    WITH CHECK (true);

-- Grant additional SELECT permission
GRANT SELECT ON cm_poll_otp TO anon, authenticated;

-- Verify the policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd 
FROM pg_policies 
WHERE tablename = 'cm_poll_otp';
