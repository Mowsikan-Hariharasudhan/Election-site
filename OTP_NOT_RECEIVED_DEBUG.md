# 🐛 OTP Not Received via SMS - DEBUGGING GUIDE

## 🔴 Your Current Situation

✅ **Working:**
- OTP is generated
- OTP is stored in `cm_poll_otp` database table
- No error shown to user

❌ **Not Working:**
- SMS not received on phone
- MSG91 Edge Function failing silently

---

## 📋 Root Cause

The Edge Function is either:
1. ❌ **Not deployed** to Supabase
2. ❌ **Deployed but secrets not set** (MSG91 credentials missing)
3. ❌ **Deployed but using wrong API** (Error 400 from earlier)
4. ❌ **MSG91 IP whitelist blocking** (Error 418 from earlier)

---

## 🔍 Step-by-Step Debugging

### Step 1: Check Browser Console

Open browser console (F12) and look for errors when sending OTP:

**What to look for:**
```javascript
// Good response (SMS sent):
✅ { success: true, message: "OTP sent successfully" }

// Bad responses:
❌ POST https://yefssrrzhmasenuoduet.supabase.co/functions/v1/send-otp 404
   → Edge Function NOT deployed

❌ POST https://yefssrrzhmasenuoduet.supabase.co/functions/v1/send-otp 400
   → Edge Function deployed but has errors

❌ MSG91 credentials not configured
   → Secrets not set

❌ Error 418: IP not whitelisted
   → MSG91 IP blocking

❌ Error 400: Flow ID Missing
   → Wrong API endpoint
```

---

### Step 2: Check Edge Function Deployment

#### Go to Supabase Dashboard:
https://supabase.com/dashboard/project/yefssrrzhmasenuoduet/functions

**Check:**
- [ ] Is `send-otp` function in the list?
- [ ] Status shows **"Active"** (green)?
- [ ] Last deployment timestamp shows recent date?

**If NOT deployed:**
→ **Go to:** `DEPLOY_FLOW_API_FIX.md` and deploy it now!

**If deployed:**
→ Continue to Step 3

---

### Step 3: Check Edge Function Secrets

#### In Supabase Dashboard:
1. Click on: `send-otp` function
2. Go to: **Secrets** or **Environment Variables** tab

**Required secrets (must have all 3):**
- [ ] `MSG91_AUTH_KEY` = `474164AVYJbe5gHH68f3b57cP1`
- [ ] `MSG91_TEMPLATE_ID` = `68f3b6362bd74b4c092a3112`
- [ ] `MSG91_SENDER_ID` = `TNELEC`

**If missing:**
→ Add them now! See `CORS_FIX.md` Step 5

**If present:**
→ Continue to Step 4

---

### Step 4: Check Edge Function Logs

#### View Function Logs:
1. Dashboard → Functions → `send-otp`
2. Click: **Logs** tab
3. Filter by: **Errors** or **All**

**Look for error messages:**
```
❌ "MSG91 credentials not configured"
   → Secrets not set properly

❌ "Error 400: Flow ID Missing"
   → Wrong API (need to redeploy with fixed code)

❌ "Error 418: IP not whitelisted"
   → MSG91 blocking the request

❌ "Failed to send OTP"
   → MSG91 API error (check MSG91 dashboard)
```

**Action based on error:**
- **MSG91 credentials error** → Set secrets (Step 3)
- **Error 400** → Redeploy with fixed code (`DEPLOY_FLOW_API_FIX.md`)
- **Error 418** → Disable IP whitelist (`MSG91_IP_WHITELIST_FIX.md`)
- **Other errors** → Continue to Step 5

---

### Step 5: Test Edge Function Directly

#### Test from Browser Console:

Open your app, press F12, and run this in Console:

```javascript
// Test Edge Function directly
fetch('https://yefssrrzhmasenuoduet.supabase.co/functions/v1/send-otp', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InllZnNzcnJ6aG1hc2VudW9kdWV0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU4NDk5MTIsImV4cCI6MjA3MTQyNTkxMn0.SaeQuzreyjIAMtrlfDMXyHMqP9NPRLvUSklAmPfl4C8'
  },
  body: JSON.stringify({
    mobileNumber: '918870120252',  // Your number with country code
    otpCode: '123456'               // Test OTP
  })
})
.then(r => r.json())
.then(data => {
  console.log('✅ Response:', data);
  if (data.success) {
    console.log('🎉 SMS SENT! Check your phone!');
  } else {
    console.error('❌ Error:', data.error);
  }
})
.catch(err => console.error('❌ Fetch failed:', err));
```

**Expected responses:**

✅ **Success:**
```json
{
  "success": true,
  "message": "OTP sent successfully",
  "data": { /* MSG91 response */ }
}
```
**→ Check your phone! SMS should arrive.**

❌ **Function not found:**
```
404 Not Found
```
**→ Edge Function NOT deployed. Deploy it now!**

❌ **Credentials error:**
```json
{
  "success": false,
  "error": "MSG91 credentials not configured"
}
```
**→ Secrets not set. Add them in Supabase Dashboard.**

❌ **IP whitelist error:**
```json
{
  "success": false,
  "error": "MSG91 Error: ..."
}
```
**→ Check MSG91 dashboard (Step 6)**

---

### Step 6: Check MSG91 Dashboard

#### Login to MSG91:
https://control.msg91.com/

**Check these:**

1. **API Keys Status:**
   - Settings → API Keys
   - Key `474164AVYJbe5gHH68f3b57cP1` should be **Active**

2. **IP Whitelisting:**
   - Settings → API Keys → Edit your key
   - IP Whitelisting should be **OFF** or have `0.0.0.0/0`
   - See: `MSG91_IP_WHITELIST_FIX.md`

3. **Template Status:**
   - SMS → Templates or Flows
   - Template ID `68f3b6362bd74b4c092a3112` should be:
     - Status: **Approved** ✅
     - Type: **Flow** ✅

4. **Account Balance:**
   - Dashboard → Wallet
   - Should have credits (100 free credits)
   - If 0, recharge wallet

5. **Recent Logs:**
   - Dashboard → Logs or Reports
   - Check for failed SMS attempts
   - Look for error codes (400, 418, etc.)

---

## 🔧 Quick Fixes Based on Common Issues

### Issue 1: Edge Function Not Deployed ❌

**Symptoms:**
- Console shows: `404 Not Found`
- Function not in Supabase dashboard

**Fix:**
1. Open: `DEPLOY_FLOW_API_FIX.md`
2. Follow deployment instructions
3. Use either Dashboard or CLI method

---

### Issue 2: Secrets Not Set ❌

**Symptoms:**
- Console shows: `400 Bad Request`
- Error: "MSG91 credentials not configured"
- Logs show: Missing environment variables

**Fix:**
1. Go to: https://supabase.com/dashboard/project/yefssrrzhmasenuoduet/functions
2. Click: `send-otp` → **Secrets** tab
3. Add all 3 secrets:
   ```
   MSG91_AUTH_KEY=474164AVYJbe5gHH68f3b57cP1
   MSG91_TEMPLATE_ID=68f3b6362bd74b4c092a3112
   MSG91_SENDER_ID=TNELEC
   ```
4. Save

---

### Issue 3: Wrong API Endpoint (Error 400) ❌

**Symptoms:**
- Error: "Flow ID Missing or Invalid Flow"
- MSG91 email about Error 400

**Fix:**
1. Open: `DEPLOY_FLOW_API_FIX.md`
2. Updated code is already in `supabase/functions/send-otp/index.ts`
3. **Redeploy** the function with new code
4. Test again

---

### Issue 4: IP Whitelist Blocking (Error 418) ❌

**Symptoms:**
- Error: "IP not whitelisted"
- MSG91 email about Error 418

**Fix:**
1. Open: `MSG91_IP_WHITELIST_FIX.md`
2. Login to MSG91 Dashboard
3. Settings → API Keys
4. Edit your key
5. Disable IP Whitelisting (or add `0.0.0.0/0`)
6. Save

---

### Issue 5: Template Not Approved ❌

**Symptoms:**
- Error from MSG91 about template
- SMS not sent but no specific error

**Fix:**
1. Login to MSG91: https://control.msg91.com/
2. Go to: SMS → Templates or Flows
3. Find: Template ID `68f3b6362bd74b4c092a3112`
4. Check Status:
   - If **Pending**: Wait for approval
   - If **Rejected**: Edit and resubmit
   - If **Not Found**: Create new template (see Step 7)

---

## 🆕 Step 7: Create New MSG91 Template (If Needed)

If your template doesn't exist or is rejected:

### Create Flow Template:

1. **Login to MSG91:** https://control.msg91.com/

2. **Navigate to Flows:**
   - Click: **SMS** → **Create Flow** or **Templates**

3. **Create New Flow:**
   - Name: `TN Election OTP`
   - Channel: **SMS**

4. **Add SMS Node:**
   - Template content:
     ```
     Your TN Election Poll OTP is ##OTP##. Valid for 10 minutes. Do not share this code.
     ```
   - Variable: `##OTP##` (must match exactly)
   - Sender ID: `TNELEC`

5. **Submit for Approval:**
   - Click: **Save & Submit**
   - Wait for approval (usually within 24 hours)

6. **Get Flow ID:**
   - After approval, note the Flow ID
   - Update in `.env`: `VITE_MSG91_TEMPLATE_ID=NEW_FLOW_ID`
   - Update in Edge Function secrets: `MSG91_TEMPLATE_ID=NEW_FLOW_ID`

---

## 🧪 Complete Testing Checklist

Run through this checklist to ensure everything is working:

### Pre-Flight Checks:
- [ ] Edge Function `send-otp` is deployed
- [ ] Edge Function status is **Active** (green)
- [ ] All 3 secrets are set in Edge Function
- [ ] MSG91 API key is active
- [ ] MSG91 IP whitelisting is disabled
- [ ] MSG91 template is approved
- [ ] MSG91 account has credits (>0)

### Test Edge Function Directly:
- [ ] Run browser console test (Step 5)
- [ ] Response shows `success: true`
- [ ] No errors in browser console
- [ ] No errors in Edge Function logs

### Test from App:
- [ ] Select candidate in CM Poll
- [ ] Enter mobile: `8870120252`
- [ ] Click "Send OTP"
- [ ] **Check phone for SMS** 📱
- [ ] SMS received within 30 seconds
- [ ] OTP code is readable
- [ ] Enter OTP and verify
- [ ] Vote submitted successfully

### Verify in Database:
```sql
-- Check OTP was created
SELECT * FROM cm_poll_otp 
WHERE mobile_number = '8870120252' 
ORDER BY created_at DESC 
LIMIT 1;

-- Check vote was recorded (after voting)
SELECT * FROM cm_poll_votes 
WHERE mobile_number = '8870120252';
```

---

## 📞 Get Help

### If still not working after all checks:

1. **Check Edge Function Logs:**
   - Dashboard → Functions → send-otp → Logs
   - Share error messages

2. **Check Browser Console:**
   - Press F12 → Console tab
   - Share error messages

3. **Contact MSG91 Support:**
   - Phone: +91 88188 88733
   - Email: support@msg91.com
   - Mention: "Flow ID `68f3b6362bd74b4c092a3112` not sending SMS"

---

## 🎯 Most Likely Causes (In Order)

Based on your symptoms (OTP in DB but no SMS):

### 1. Edge Function Not Deployed (90% likely) ⭐
**Check:** Supabase Dashboard → Functions → Is `send-otp` listed?  
**Fix:** Deploy using `DEPLOY_FLOW_API_FIX.md`

### 2. Secrets Not Set (80% likely) ⭐
**Check:** Dashboard → Functions → send-otp → Secrets tab  
**Fix:** Add all 3 MSG91 secrets

### 3. Wrong API Endpoint (70% likely) ⭐
**Check:** Edge Function logs show Error 400?  
**Fix:** Redeploy with updated code

### 4. IP Whitelist Blocking (60% likely)
**Check:** MSG91 email about Error 418?  
**Fix:** Disable IP whitelisting in MSG91

### 5. Template Not Approved (30% likely)
**Check:** MSG91 Dashboard → Templates  
**Fix:** Wait for approval or create new template

---

## ✅ Quick Action Plan

**Do these in order:**

### 1️⃣ Open Browser Console (F12)
Test Edge Function:
```javascript
fetch('https://yefssrrzhmasenuoduet.supabase.co/functions/v1/send-otp', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InllZnNzcnJ6aG1hc2VudW9kdWV0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU4NDk5MTIsImV4cCI6MjA3MTQyNTkxMn0.SaeQuzreyjIAMtrlfDMXyHMqP9NPRLvUSklAmPfl4C8'
  },
  body: JSON.stringify({ mobileNumber: '918870120252', otpCode: '123456' })
})
.then(r => r.json())
.then(console.log)
```

### 2️⃣ Based on Response:

**If 404:** → Function not deployed  
**Action:** Deploy using `DEPLOY_FLOW_API_FIX.md`

**If 400 + "credentials not configured":** → Secrets missing  
**Action:** Add secrets in Supabase Dashboard

**If 400 + "Flow ID Missing":** → Wrong API  
**Action:** Redeploy with fixed code

**If 418:** → IP blocked  
**Action:** Disable IP whitelist in MSG91

**If success:** → Check your phone!  
**Action:** SMS should arrive

### 3️⃣ Test Again
- Restart your app: `npm start`
- Try voting with mobile `8870120252`
- Check phone for SMS

---

## 📚 Related Guides

- **`DEPLOY_FLOW_API_FIX.md`** - Deploy Edge Function
- **`CORS_FIX.md`** - Set up secrets
- **`MSG91_IP_WHITELIST_FIX.md`** - Fix IP blocking
- **`SMS_INTEGRATION_GUIDE.md`** - Full SMS setup

---

**Start with Step 1 and run the browser console test!**
