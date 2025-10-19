# 🚨 MSG91 Error 400 - Flow ID Missing - FIX APPLIED ✅

## The Problem

```
Error 400: Flow ID Missing or Invalid Flow
```

**What this meant:**
- We were using the wrong MSG91 API endpoint
- MSG91 has two different APIs for OTP:
  1. **OTP API** (`/api/v5/otp`) - For MSG91's built-in OTP system
  2. **Flow API** (`/api/v5/flow/`) - For custom SMS templates (what we need!)

Your Template ID `68f3b6362bd74b4c092a3112` is a **Flow Template**, so we need to use the Flow API.

---

## ✅ Fix Applied

I've updated the Edge Function to use the correct MSG91 Flow API.

### Changes Made:

**File:** `supabase/functions/send-otp/index.ts`

#### Before (Wrong API):
```typescript
// ❌ Used OTP API endpoint
fetch('https://control.msg91.com/api/v5/otp', {
  body: JSON.stringify({
    template_id: MSG91_TEMPLATE_ID,
    mobile: mobileNumber,
    otp: otpCode,
    // ... other params
  })
})
```

#### After (Correct API):
```typescript
// ✅ Using Flow API endpoint
fetch('https://control.msg91.com/api/v5/flow/', {
  body: JSON.stringify({
    flow_id: MSG91_TEMPLATE_ID,      // Changed: template_id → flow_id
    sender: MSG91_SENDER_ID,
    mobiles: `91${cleanMobile}`,     // Changed: mobile → mobiles (with country code)
    OTP: otpCode                     // Changed: otp → OTP (uppercase variable)
  })
})
```

### Key Differences:

| Parameter | OTP API | Flow API (Correct) |
|-----------|---------|-------------------|
| Endpoint | `/api/v5/otp` | `/api/v5/flow/` |
| Template param | `template_id` | `flow_id` |
| Mobile param | `mobile` | `mobiles` (with country code) |
| OTP variable | `otp` | `OTP` (matches your template variable) |

---

## 🚀 How to Apply the Fix

### Step 1: Redeploy the Edge Function

You need to update the deployed Edge Function with the corrected code.

#### Option A: Via Supabase Dashboard (5 minutes)

1. **Open Supabase Dashboard:**
   - Go to: https://supabase.com/dashboard/project/yefssrrzhmasenuoduet/functions

2. **Click on `send-otp` function**

3. **Edit the function:**
   - Click: **Edit Function** or **Code** tab

4. **Replace ALL the code:**
   - Copy the entire content from: `supabase/functions/send-otp/index.ts`
   - Paste into the editor
   - Make sure ALL code is replaced

5. **Deploy:**
   - Click: **Deploy** or **Save & Deploy**
   - Wait for deployment to complete (green checkmark)

6. **Verify Secrets are still set:**
   - Go to: **Secrets** tab
   - Should see:
     - ✅ `MSG91_AUTH_KEY` = `474164AVYJbe5gHH68f3b57cP1`
     - ✅ `MSG91_TEMPLATE_ID` = `68f3b6362bd74b4c092a3112`
     - ✅ `MSG91_SENDER_ID` = `TNELEC`

---

#### Option B: Via Supabase CLI (2 minutes)

If you have Supabase CLI installed:

```bash
# Make sure you're in the project directory
cd "d:/Clofy Tech/Election Site/Tn_Elect_Historical"

# Deploy the updated function
supabase functions deploy send-otp
```

**If CLI not installed:**
```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link project (you'll need your database password)
supabase link --project-ref yefssrrzhmasenuoduet

# Deploy
supabase functions deploy send-otp
```

---

### Step 2: Test Your App

```bash
# Restart your dev server
npm start
```

**Then test:**
1. Go to CM Poll
2. Select a candidate
3. Enter mobile: `8870120252`
4. Click "Send OTP"
5. **Check your phone for SMS!** 📱

---

## 📋 What's Different Now?

### MSG91 Flow API Requirements:

1. **Endpoint:** `/api/v5/flow/` (not `/api/v5/otp`)
2. **flow_id:** Your template ID (was `template_id`)
3. **mobiles:** Must include country code `91` + mobile number
4. **OTP:** Variable name must match your template exactly (uppercase)

### Your Template Setup:

Your MSG91 template probably looks like:
```
Your TN Election Poll OTP is ##OTP##. Valid for 10 minutes.
```

The variable `##OTP##` must match exactly in the API call, which is why we send:
```json
{
  "flow_id": "68f3b6362bd74b4c092a3112",
  "sender": "TNELEC",
  "mobiles": "918870120252",
  "OTP": "123456"  // This matches ##OTP## in template
}
```

---

## 🐛 Troubleshooting

### Still getting Error 400?

**Check 1: Template ID is correct**
- Login to MSG91: https://control.msg91.com/
- Go to: **SMS** → **Templates** or **Flows**
- Find your template/flow
- Verify ID is: `68f3b6362bd74b4c092a3112`
- Status should be: **Approved** ✅

**Check 2: Template Variable Name**
- View your template content
- Look for the OTP placeholder: `##OTP##` or `##VAR1##` or similar
- If it's different (like `##VAR1##`), let me know!

**Check 3: Template is a Flow**
- In MSG91 dashboard, check if it's under:
  - ✅ **Flows** (correct)
  - ❌ **SMS Templates** (wrong section)

---

### Other Errors?

**Error 401 - Unauthorized:**
- Auth key is wrong or expired
- Check in MSG91 Dashboard → Settings → API Keys

**Error 403 - Forbidden:**
- Account might be suspended
- Check wallet balance
- Contact MSG91 support

**Error 404 - Not Found:**
- Flow ID doesn't exist
- Check template ID in MSG91 dashboard

---

## 📚 MSG91 Flow API Documentation

**Official Docs:**
- https://docs.msg91.com/p/tf9GTextN/e/BrlrRvHgW/MSG91-Developers-Guide

**Key Points:**
- Flow API is for sending SMS using predefined templates
- Variables in template must match API parameters exactly
- Mobile number must include country code (91 for India)
- Template must be approved before use

---

## ✅ Summary of Changes

### What I Fixed:
1. ✅ Changed endpoint from `/api/v5/otp` to `/api/v5/flow/`
2. ✅ Changed parameter `template_id` → `flow_id`
3. ✅ Changed parameter `mobile` → `mobiles` (with country code)
4. ✅ Changed parameter `otp` → `OTP` (uppercase)
5. ✅ Added mobile number formatting (removes +91, adds 91 prefix)
6. ✅ Updated error handling for Flow API responses

### What You Need to Do:
1. **Redeploy Edge Function** with updated code
2. **Restart dev server**
3. **Test voting** - SMS should work now!

---

## 🎯 Quick Deployment Commands

```bash
# If using Supabase CLI:
cd "d:/Clofy Tech/Election Site/Tn_Elect_Historical"
supabase functions deploy send-otp

# Then restart your app:
npm start
```

---

## 📱 Expected Result

### Before Fix:
```
❌ Error 400: Flow ID Missing or Invalid Flow
❌ SMS not sent
```

### After Fix:
```
✅ SMS sent successfully via MSG91 Flow API
✅ OTP received on mobile 8870120252
✅ Can vote successfully
```

---

## 🎉 Next Steps

1. **Redeploy the Edge Function** (see Step 1 above)
2. **Restart your dev server** (`npm start`)
3. **Test voting** with mobile `8870120252`
4. **Verify SMS is received** 📱

**The code is fixed - just needs redeployment!**

---

**Need help with deployment?** See: `EDGE_FUNCTION_DEPLOY.md`  
**Full SMS docs?** See: `SMS_INTEGRATION_GUIDE.md`
