-- =====================================================
-- CM POLL - TESTING & MANAGEMENT QUERIES
-- =====================================================
-- Use these queries in Supabase SQL Editor for testing
-- Dashboard URL: https://supabase.com/dashboard/project/yefssrrzhmasenuoduet/sql
-- =====================================================

-- =====================================================
-- 1. VIEW OPERATIONS
-- =====================================================

-- View all votes with candidate names
SELECT 
  v.id,
  v.mobile_number,
  v.mobile_hash,
  c.name as candidate_name,
  c.party_name,
  v.voted_at
FROM cm_poll_votes v
JOIN cm_candidates c ON v.candidate_id = c.id
ORDER BY v.voted_at DESC;

-- View votes for specific mobile number
SELECT * FROM cm_poll_votes 
WHERE mobile_number = '8870120252';

-- View all OTP records (for debugging)
SELECT 
  mobile_number,
  otp_code,
  is_verified,
  expires_at,
  created_at
FROM cm_poll_otp
ORDER BY created_at DESC
LIMIT 10;

-- View poll results (same as frontend)
SELECT * FROM get_cm_poll_results();

-- =====================================================
-- 2. DELETE OPERATIONS (For Testing)
-- =====================================================

-- Delete vote for specific mobile number (to test again)
DELETE FROM cm_poll_votes 
WHERE mobile_number = '8870120252';

-- Delete vote by mobile hash (more precise)
-- First, get the hash from browser console:
-- CryptoJS.SHA256("8870120252").toString()
-- Then use it here:
-- DELETE FROM cm_poll_votes 
-- WHERE mobile_hash = 'YOUR_HASH_HERE';

-- Delete all votes for a specific candidate
-- DELETE FROM cm_poll_votes 
-- WHERE candidate_id = (SELECT id FROM cm_candidates WHERE name = 'M.K.Stalin');

-- Delete all OTP records (cleanup)
DELETE FROM cm_poll_otp;

-- Delete expired OTP records only
DELETE FROM cm_poll_otp 
WHERE expires_at < NOW();

-- ⚠️ WARNING: Delete ALL votes (reset entire poll)
-- TRUNCATE TABLE cm_poll_votes;

-- =====================================================
-- 3. TESTING HELPERS
-- =====================================================

-- Calculate SHA-256 hash for a mobile number
-- (Use this to find the hash for manual deletion)
-- Note: This requires pgcrypto extension
-- Extension should already be enabled, but if not:
-- CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Then use this to calculate hash:
SELECT encode(digest('8870120252', 'sha256'), 'hex') as mobile_hash;

-- Find vote by hash (useful for debugging)
-- Replace with the hash from above query
-- SELECT * FROM cm_poll_votes 
-- WHERE mobile_hash = 'hash_from_above_query';

-- =====================================================
-- 4. STATISTICS & ANALYTICS
-- =====================================================

-- Total votes count
SELECT COUNT(*) as total_votes FROM cm_poll_votes;

-- Votes per candidate
SELECT 
  c.name,
  c.party_name,
  COUNT(v.id) as vote_count,
  ROUND(COUNT(v.id) * 100.0 / (SELECT COUNT(*) FROM cm_poll_votes), 2) as percentage
FROM cm_candidates c
LEFT JOIN cm_poll_votes v ON c.id = v.candidate_id
GROUP BY c.id, c.name, c.party_name
ORDER BY vote_count DESC;

-- Votes over time (hourly)
SELECT 
  DATE_TRUNC('hour', voted_at) as hour,
  COUNT(*) as votes
FROM cm_poll_votes
GROUP BY hour
ORDER BY hour DESC;

-- Leading candidate
SELECT 
  c.name as candidate,
  c.party_name as party,
  COUNT(v.id) as votes
FROM cm_candidates c
JOIN cm_poll_votes v ON c.id = v.candidate_id
GROUP BY c.id, c.name, c.party_name
ORDER BY votes DESC
LIMIT 1;

-- =====================================================
-- 5. DATA INTEGRITY CHECKS
-- =====================================================

-- Check for duplicate mobile hashes (should be none)
SELECT mobile_hash, COUNT(*) as count
FROM cm_poll_votes
GROUP BY mobile_hash
HAVING COUNT(*) > 1;

-- Check for votes without valid candidates
SELECT v.*
FROM cm_poll_votes v
LEFT JOIN cm_candidates c ON v.candidate_id = c.id
WHERE c.id IS NULL;

-- Check for orphaned OTP records (verified but no vote)
SELECT o.*
FROM cm_poll_otp o
LEFT JOIN cm_poll_votes v ON o.mobile_number = v.mobile_number
WHERE o.is_verified = true AND v.id IS NULL;

-- =====================================================
-- 6. MAINTENANCE OPERATIONS
-- =====================================================

-- Clean up expired OTPs (run periodically)
DELETE FROM cm_poll_otp 
WHERE expires_at < NOW();

-- Clean up old unverified OTPs (older than 1 hour)
DELETE FROM cm_poll_otp 
WHERE is_verified = false 
AND created_at < NOW() - INTERVAL '1 hour';

-- Vacuum tables (optimize storage)
VACUUM ANALYZE cm_poll_votes;
VACUUM ANALYZE cm_poll_otp;

-- =====================================================
-- 7. TESTING WORKFLOW QUERIES
-- =====================================================

-- STEP 1: Before testing, check if number has voted
SELECT * FROM cm_poll_votes WHERE mobile_number = '8870120252';

-- STEP 2: If exists, delete it
DELETE FROM cm_poll_votes WHERE mobile_number = '8870120252';

-- STEP 3: Also clean up old OTP records
DELETE FROM cm_poll_otp WHERE mobile_number = '8870120252';

-- STEP 4: Now test voting with this number

-- STEP 5: After voting, verify it was recorded
SELECT 
  v.mobile_number,
  c.name as voted_for,
  v.voted_at
FROM cm_poll_votes v
JOIN cm_candidates c ON v.candidate_id = c.id
WHERE v.mobile_number = '8870120252';

-- =====================================================
-- 8. CALCULATE HASH IN SQL (Alternative Method)
-- =====================================================

-- If you need to calculate hash in SQL instead of JavaScript:
CREATE OR REPLACE FUNCTION calculate_mobile_hash(mobile_text TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN encode(digest(mobile_text, 'sha256'), 'hex');
END;
$$ LANGUAGE plpgsql;

-- Usage:
-- SELECT calculate_mobile_hash('8870120252');

-- Delete vote using SQL-generated hash:
-- DELETE FROM cm_poll_votes 
-- WHERE mobile_hash = calculate_mobile_hash('8870120252');

-- =====================================================
-- 9. RESET SPECIFIC USER (Complete Cleanup)
-- =====================================================

-- Delete everything related to a mobile number
DO $$ 
DECLARE
  mobile_num TEXT := '8870120252';
BEGIN
  -- Delete vote
  DELETE FROM cm_poll_votes WHERE mobile_number = mobile_num;
  
  -- Delete OTP records
  DELETE FROM cm_poll_otp WHERE mobile_number = mobile_num;
  
  RAISE NOTICE 'Deleted all records for mobile: %', mobile_num;
END $$;

-- =====================================================
-- 10. PRODUCTION QUERIES (Use with caution)
-- =====================================================

-- Export all votes to CSV (for backup)
-- Run this and download results
SELECT 
  v.id,
  v.mobile_number,
  c.name as candidate,
  c.party_name,
  v.voted_at
FROM cm_poll_votes v
JOIN cm_candidates c ON v.candidate_id = c.id
ORDER BY v.voted_at;

-- Backup votes count before reset
SELECT 
  'Total Votes' as metric,
  COUNT(*) as value
FROM cm_poll_votes
UNION ALL
SELECT 
  c.name,
  COUNT(v.id)
FROM cm_candidates c
LEFT JOIN cm_poll_votes v ON c.id = v.candidate_id
GROUP BY c.name
ORDER BY value DESC;

-- =====================================================
-- QUICK REFERENCE
-- =====================================================

/*
COMMON TASKS:

1. Delete test vote to vote again:
   DELETE FROM cm_poll_votes WHERE mobile_number = '8870120252';

2. View all current votes:
   SELECT * FROM get_cm_poll_results();

3. Check if number has voted:
   SELECT * FROM cm_poll_votes WHERE mobile_number = '8870120252';

4. Clean up OTPs:
   DELETE FROM cm_poll_otp;

5. Reset entire poll (⚠️ dangerous):
   TRUNCATE TABLE cm_poll_votes;

6. Calculate hash for number:
   SELECT encode(digest('8870120252', 'sha256'), 'hex');
*/

-- =====================================================
-- END OF TESTING QUERIES
-- =====================================================
