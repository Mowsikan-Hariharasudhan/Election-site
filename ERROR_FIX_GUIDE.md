# 🔧 CM Poll Error Fix Guide

## Error Analysis

### Error 1: 406 (Not Acceptable)
```
yefssrrzhmasenuoduet.supabase.co/rest/v1/cm_poll_votes?select=id&mobile_hash=eq.xxx
Failed to load resource: the server responded with a status of 406
```

**Cause**: Using `.single()` on a query that might return zero rows throws a 406 error.

**Fix**: Changed `.single()` to `.maybeSingle()` in the service.

---

### Error 2: 403 (Forbidden)
```
yefssrrzhmasenuoduet.supabase.co/rest/v1/cm_poll_otp?select=*
Failed to load resource: the server responded with a status of 403
```

**Cause**: Missing SELECT policy on `cm_poll_otp` table.

**Fix**: Added SELECT policy in the fix script.

---

## 🚀 Quick Fix Steps

### Step 1: Run the Fix SQL Script

1. **Open Supabase Dashboard** → SQL Editor
2. **Copy the content** from: `supabase/migrations/20251018000001_fix_rls_policies.sql`
3. **Paste and Run** in SQL Editor

This will:
- Add missing SELECT policy for `cm_poll_otp`
- Fix UPDATE policy
- Grant proper permissions

### Step 2: Verify Policies Were Applied

Run this in SQL Editor:
```sql
SELECT schemaname, tablename, policyname, permissive, roles, cmd 
FROM pg_policies 
WHERE tablename IN ('cm_poll_otp', 'cm_poll_votes', 'cm_candidates');
```

You should see these policies for `cm_poll_otp`:
- ✅ Anyone can select OTP (SELECT)
- ✅ Anyone can insert OTP (INSERT)
- ✅ Anyone can update OTP (UPDATE)

### Step 3: Clear Browser Cache & Reload

```bash
# Stop the dev server (Ctrl+C)
# Restart it
npm run dev
```

Then:
1. Open browser
2. Press `Ctrl+Shift+Delete` (or Cmd+Shift+Delete on Mac)
3. Clear cache and reload

---

## 🧪 Test Again

### Test OTP Request:

1. Navigate to dashboard
2. Scroll to CM Poll
3. Click on a candidate
4. Enter mobile number: `9876543210`
5. Click "Send OTP"

**Expected Result**:
- ✅ No 403 error in console
- ✅ No 406 error in console
- ✅ You should see in console: `OTP for 9876543210: 123456`
- ✅ OTP input fields should appear

---

## 🔍 Understanding the Errors

### Why 406 Error Happened?

The `.single()` method in Supabase expects **exactly one row**. When checking if a user has already voted:
- If no vote exists → `.single()` throws 406 error
- If vote exists → `.single()` returns the row

**Solution**: Use `.maybeSingle()` instead, which:
- Returns `null` if no rows found (no error)
- Returns the row if found
- Only errors if multiple rows found

### Why 403 Error Happened?

Row Level Security (RLS) was enabled but the SELECT policy was missing for `cm_poll_otp`. So:
- INSERT worked (policy existed)
- UPDATE worked (policy existed)
- SELECT failed (no policy) → 403 Forbidden

**Solution**: Add SELECT policy allowing anonymous and authenticated users to read OTP records.

---

## 📊 Verify Database Structure

Run these queries in Supabase SQL Editor to verify everything is set up:

### 1. Check Tables Exist
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE 'cm_%';
```

Expected: `cm_candidates`, `cm_poll_otp`, `cm_poll_votes`

### 2. Check RLS is Enabled
```sql
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename LIKE 'cm_%';
```

All should show `rowsecurity = true`

### 3. Check Policies
```sql
SELECT tablename, policyname, cmd 
FROM pg_policies 
WHERE tablename LIKE 'cm_%'
ORDER BY tablename, cmd;
```

Expected for `cm_poll_otp`:
- SELECT policy
- INSERT policy
- UPDATE policy

### 4. Check Permissions
```sql
SELECT grantee, table_name, privilege_type 
FROM information_schema.table_privileges 
WHERE table_schema = 'public' 
AND table_name LIKE 'cm_%'
AND grantee IN ('anon', 'authenticated');
```

Should see SELECT, INSERT permissions for anon and authenticated roles.

---

## 🐛 Common Issues After Fix

### Issue: Still Getting 403 Error

**Check 1**: RLS policies applied?
```sql
SELECT COUNT(*) FROM pg_policies WHERE tablename = 'cm_poll_otp';
```
Should return at least 3.

**Check 2**: Permissions granted?
```sql
SELECT * FROM information_schema.table_privileges 
WHERE table_name = 'cm_poll_otp' 
AND grantee = 'anon';
```
Should see SELECT, INSERT, UPDATE permissions.

**Solution**: Re-run the fix script.

### Issue: Still Getting 406 Error

**Check**: Browser cache cleared?

**Solution**: 
1. Hard reload: `Ctrl+Shift+R` (or `Cmd+Shift+R`)
2. Or clear cache completely
3. Restart dev server

### Issue: OTP Still Not Showing in Console

**Check Console**: Look for any JavaScript errors.

**Check Network Tab**: 
1. Open DevTools → Network
2. Try to send OTP
3. Look for the `cm_poll_otp` request
4. Check the response

**Common Responses**:
- **201 Created** = Success! ✅
- **403 Forbidden** = Run the fix script
- **422 Unprocessable** = Check data format
- **500 Server Error** = Check Supabase logs

---

## 📝 Manual Fix (If Scripts Don't Work)

If the automated fix script doesn't work, manually add policies:

### 1. Drop Existing Policies
```sql
DROP POLICY IF EXISTS "Anyone can insert OTP" ON cm_poll_otp;
DROP POLICY IF EXISTS "Anyone can update their OTP" ON cm_poll_otp;
```

### 2. Create New Policies
```sql
-- Allow SELECT
CREATE POLICY "Enable read access for all users" 
ON cm_poll_otp FOR SELECT 
TO anon, authenticated
USING (true);

-- Allow INSERT
CREATE POLICY "Enable insert for all users" 
ON cm_poll_otp FOR INSERT 
TO anon, authenticated
WITH CHECK (true);

-- Allow UPDATE
CREATE POLICY "Enable update for all users" 
ON cm_poll_otp FOR UPDATE 
TO anon, authenticated
USING (true)
WITH CHECK (true);
```

### 3. Grant Permissions
```sql
GRANT SELECT, INSERT, UPDATE ON cm_poll_otp TO anon;
GRANT SELECT, INSERT, UPDATE ON cm_poll_otp TO authenticated;
```

---

## ✅ Success Checklist

After applying fixes, verify:

- [ ] No 403 errors in console
- [ ] No 406 errors in console
- [ ] OTP appears in console when you request it
- [ ] Mobile number input works
- [ ] OTP input fields appear after sending
- [ ] Can enter OTP
- [ ] Vote submission works
- [ ] Results display correctly

---

## 🔐 Security Note

The current RLS policies allow **all users** to read OTP records. In production:

1. **Restrict OTP reading** to only the user who requested it:
```sql
CREATE POLICY "Users can only read their own OTP"
ON cm_poll_otp FOR SELECT
USING (mobile_number = current_setting('request.headers')::json->>'x-mobile-number');
```

2. **Add rate limiting** in Edge Functions
3. **Implement CAPTCHA** for OTP requests
4. **Hide OTP values** in responses (only return success/failure)

---

## 📞 Still Not Working?

### Debug Steps:

1. **Check Supabase Logs**:
   - Dashboard → Logs → Postgres Logs
   - Look for policy violation errors

2. **Test Direct Query**:
   ```sql
   -- Try inserting directly
   INSERT INTO cm_poll_otp (mobile_number, otp_code, expires_at)
   VALUES ('9876543210', '123456', NOW() + INTERVAL '10 minutes');
   ```
   If this works, issue is in the service code.
   If this fails, issue is in RLS policies.

3. **Check Supabase Project Settings**:
   - Settings → API
   - Verify anon key is correct
   - Check if RLS is globally enabled

4. **Test with Authenticated User**:
   ```javascript
   // Temporarily disable RLS to test
   ALTER TABLE cm_poll_otp DISABLE ROW LEVEL SECURITY;
   ```
   ⚠️ **Remember to re-enable after testing!**

---

## 📚 Additional Resources

- [Supabase RLS Documentation](https://supabase.com/docs/guides/auth/row-level-security)
- [Postgres Policies](https://www.postgresql.org/docs/current/sql-createpolicy.html)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript/select)

---

**Version**: 1.0.1  
**Last Updated**: October 18, 2025  
**Fixes**: 403 Forbidden, 406 Not Acceptable errors
