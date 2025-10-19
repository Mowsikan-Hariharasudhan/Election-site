# 🚨 MSG91 Error 401 - Flow Not Yet Approved - SOLUTION

## 🔴 The Problem

**Error 401: Flow Not Yet Approved**

Your MSG91 Flow template (ID: `68f3b6362bd74b4c092a3112`) exists but is **pending approval** from MSG91.

**Why this happens:**
- MSG91 requires all SMS templates to be approved by their team
- This is a regulatory requirement in India (DLT/TRAI compliance)
- Approval usually takes 2-24 hours
- You cannot send SMS until approved

---

## ✅ Solution Options

You have **3 options** to fix this:

### Option 1: Wait for Approval ⭐ RECOMMENDED
### Option 2: Use Console Logging (For Testing)
### Option 3: Create Pre-Approved Template

---

## 📋 Option 1: Wait for MSG91 Approval (Production)

### Step 1: Check Template Status

1. **Login to MSG91:**
   - Go to: https://control.msg91.com/

2. **Navigate to Flows/Templates:**
   - Click: **SMS** → **Flows** or **Templates**

3. **Find Your Template:**
   - Look for Flow ID: `68f3b6362bd74b4c092a3112`
   - Check Status:
     - 🟡 **Pending** = Waiting for approval
     - 🟢 **Approved** = Ready to use
     - 🔴 **Rejected** = Needs changes

### Step 2: If Status is "Pending"

**What to do:**
- ✅ **Wait** - Approval usually takes 2-24 hours
- ✅ **Use Option 2** (Console Logging) for testing meanwhile
- ✅ **Contact MSG91** if taking longer than 24 hours

**MSG91 Support:**
- Phone: +91 88188 88733
- Email: support@msg91.com
- Message: "Please expedite approval for Flow ID `68f3b6362bd74b4c092a3112`"

### Step 3: If Status is "Rejected"

**What to do:**
1. Check rejection reason in MSG91 dashboard
2. Common reasons:
   - ❌ Template content violates guidelines
   - ❌ Missing sender ID approval
   - ❌ Promotional content in transactional template
3. **Edit template** to fix issues
4. **Resubmit** for approval

**Template Guidelines:**
- ✅ Must be transactional (OTP, alerts)
- ✅ No promotional content
- ✅ Clear purpose (e.g., "OTP for verification")
- ✅ Sender ID must be approved

### Step 4: After Approval

Once approved:
1. ✅ Check status in MSG91 shows **"Approved"**
2. ✅ No code changes needed
3. ✅ Just test your app - SMS will work!

```bash
npm start
# Try voting with mobile 8870120252
# SMS should arrive! 📱
```

---

## 🧪 Option 2: Use Console Logging (For Testing NOW)

While waiting for approval, test with console logging:

### Step 1: Change SMS Service to Console

Edit your `.env` file:

```env
# Change from msg91 to console
VITE_SMS_SERVICE=console

# Keep MSG91 credentials for later
VITE_MSG91_AUTH_KEY=474164AVYJbe5gHH68f3b57cP1
VITE_MSG91_TEMPLATE_ID=68f3b6362bd74b4c092a3112
VITE_MSG91_SENDER_ID=TNELEC
```

### Step 2: Restart Your App

```bash
npm start
```

### Step 3: Test Voting

1. Select candidate
2. Enter mobile: `8870120252`
3. Click "Send OTP"
4. **Check Browser Console** (F12) → Console tab
5. You'll see:
   ```
   📱 OTP for 8870120252: 123456
   ⚠️ SMS_SERVICE is set to "console" - OTP not sent via SMS
   ```
6. Copy the OTP from console
7. Paste in app and vote

### Step 4: Switch Back After Approval

Once MSG91 approves your template:

```env
# Switch back to msg91
VITE_SMS_SERVICE=msg91
```

Restart app and SMS will work!

---

## 🆕 Option 3: Create Pre-Approved Template (If Urgent)

If you need SMS working immediately and can't wait:

### Option 3A: Use MSG91's Default OTP Template

MSG91 might have a default approved OTP template you can use.

1. **Login to MSG91:** https://control.msg91.com/
2. **Check Templates:** SMS → Templates
3. **Look for:** Pre-approved templates marked "OTP" or "Verification"
4. **Copy Template ID**
5. **Update your .env:**
   ```env
   VITE_MSG91_TEMPLATE_ID=NEW_TEMPLATE_ID_HERE
   ```
6. **Update Edge Function secrets:**
   - Dashboard → Functions → send-otp → Secrets
   - Update: `MSG91_TEMPLATE_ID=NEW_TEMPLATE_ID_HERE`
7. **Test again**

---

### Option 3B: Contact MSG91 for Express Approval

**Call MSG91 Support:**
- Phone: +91 88188 88733
- Say: "I need express approval for OTP template, Flow ID `68f3b6362bd74b4c092a3112`"
- Mention: "It's for election/polling system (transactional)"
- They may approve immediately if:
  - ✅ Content is clearly transactional
  - ✅ Sender ID is approved
  - ✅ Account is verified

---

## 📝 Recommended Template Content

If you need to create a new template or edit rejected one:

### Good Template (Transactional OTP):

```
Your OTP for TN Election Poll is ##OTP##. Valid for 10 minutes. Do not share.
```

**Why this works:**
- ✅ Clear purpose: "OTP for TN Election Poll"
- ✅ Variable: `##OTP##`
- ✅ Expiry mentioned: "Valid for 10 minutes"
- ✅ Security note: "Do not share"
- ✅ No promotional content
- ✅ Transactional nature

### Template Setup:

1. **Type:** Transactional (not Promotional)
2. **Category:** OTP
3. **Sender ID:** `TNELEC` (must be approved separately)
4. **Variable:** `##OTP##` (matches Edge Function code)
5. **DLT Template ID:** If required (India regulation)

---

## 🎯 Quick Action Plan

**Based on your situation:**

### If You Can Wait (Recommended):
1. ✅ **Wait for MSG91 approval** (2-24 hours)
2. ✅ **Use Option 2** (console logging) for testing meanwhile
3. ✅ Switch back to MSG91 once approved

---

### If You Need SMS NOW:
1. ✅ **Call MSG91:** +91 88188 88733
2. ✅ Request express approval for Flow ID `68f3b6362bd74b4c092a3112`
3. ✅ Mention "transactional OTP for election system"

---

### For Testing RIGHT NOW:
1. ✅ Change `.env`: `VITE_SMS_SERVICE=console`
2. ✅ Restart app: `npm start`
3. ✅ OTP will appear in browser console
4. ✅ Switch back to `msg91` after approval

---

## 🔧 Temporary Fix (Immediate Testing)

Run these commands to enable console logging:

### Windows (PowerShell):
```powershell
# Edit .env file
(Get-Content .env) -replace 'VITE_SMS_SERVICE=msg91', 'VITE_SMS_SERVICE=console' | Set-Content .env

# Restart app
npm start
```

### Manual Edit:
1. Open `.env` file
2. Change line:
   ```env
   # From this:
   VITE_SMS_SERVICE=msg91
   
   # To this:
   VITE_SMS_SERVICE=console
   ```
3. Save
4. Restart app: `npm start`

**Now:**
- ✅ OTP will show in browser console
- ✅ Copy-paste to test voting
- ✅ No SMS sending (no MSG91 errors)

---

## 📞 MSG91 Support Contact

**To expedite approval:**

### Phone Support:
```
+91 88188 88733
```

### What to say:
> "Hello, I need approval for my OTP template. 
> Flow ID: 68f3b6362bd74b4c092a3112
> Purpose: Transactional OTP for election polling system
> Can you please expedite the approval?"

### Email Support:
```
To: support@msg91.com
Subject: Express Approval Request - Flow ID 68f3b6362bd74b4c092a3112

Hi MSG91 Team,

I need express approval for my OTP template:
- Flow ID: 68f3b6362bd74b4c092a3112
- Purpose: Transactional OTP for TN Election Poll
- Sender ID: TNELEC
- Template: "Your TN Election Poll OTP is ##OTP##. Valid for 10 minutes."

This is for a non-promotional, transactional OTP system.
Please expedite approval.

Thank you!
```

---

## ✅ After Template is Approved

Once MSG91 approves your template:

### 1. Verify Status
- Login to MSG91
- Check template status = **"Approved"** ✅

### 2. Update .env (if using console mode)
```env
VITE_SMS_SERVICE=msg91
```

### 3. Restart App
```bash
npm start
```

### 4. Test SMS
- Enter mobile: `8870120252`
- Click "Send OTP"
- **Check phone for SMS!** 📱
- OTP should arrive within 30 seconds

### 5. Success!
```
✅ SMS received
✅ OTP verified
✅ Vote submitted
✅ CM Poll fully functional!
```

---

## 🐛 Troubleshooting After Approval

### Still getting Error 401?

**Check 1: Cache Issue**
- Clear browser cache
- Restart dev server
- Try in incognito mode

**Check 2: Template ID Mismatch**
- Verify in MSG91: Approved template ID
- Match with `.env`: `VITE_MSG91_TEMPLATE_ID`
- Match with Edge Function secret: `MSG91_TEMPLATE_ID`

**Check 3: Wrong Template Type**
- Must be **Flow** type, not SMS Template
- Flow API endpoint: `/api/v5/flow/`
- Check Edge Function code uses Flow API

---

## 📊 Timeline Expectations

| Action | Time Required |
|--------|---------------|
| **Template Submission** | Immediate |
| **Standard Approval** | 2-24 hours |
| **Express Approval** (via phone) | 1-2 hours |
| **Weekend Submission** | May take longer (Mon-Fri faster) |
| **Template Edits** | Need reapproval (+ wait time) |

---

## 🎯 Summary

### Current Issue:
❌ **Error 401:** Flow template not yet approved by MSG91

### Immediate Solution (Testing):
✅ **Change `.env`:** `VITE_SMS_SERVICE=console`  
✅ **Restart app:** `npm start`  
✅ **OTP in console:** Copy-paste to test  

### Production Solution:
✅ **Wait for MSG91 approval** (2-24 hours)  
✅ **Or call MSG91:** +91 88188 88733 for express approval  
✅ **Switch back to `msg91`** once approved  

---

## 📋 Quick Commands

### Enable Console Mode (Test Now):
```bash
# Edit .env: Change VITE_SMS_SERVICE=msg91 to console
npm start
# OTP will show in browser console (F12)
```

### Switch Back to SMS (After Approval):
```bash
# Edit .env: Change VITE_SMS_SERVICE=console to msg91
npm start
# SMS will send to phone
```

---

**For immediate testing: Use console mode!**  
**For production: Wait for MSG91 approval or call them!**

---

📄 **Related Files:**
- `.env` - Change SMS service mode
- `OTP_NOT_RECEIVED_DEBUG.md` - Full debugging guide
- `MSG91_IP_WHITELIST_FIX.md` - Other MSG91 issues
