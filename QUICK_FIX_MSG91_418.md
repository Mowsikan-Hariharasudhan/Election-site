# 🚀 QUICK FIX - MSG91 Error 418

## ⚡ 2-Minute Solution

### The Problem:
```
MSG91 Error 418: IP not whitelisted
```

### The Fix:
**Disable IP Whitelisting in MSG91** (since you're using API Key authentication, this is safe)

---

## 📋 Step-by-Step (With Screenshots)

### Step 1: Login to MSG91
Go to: **https://control.msg91.com/**
- Login with account: `clofy`

---

### Step 2: Open API Settings
Click: **Settings (⚙️)** → **API Keys**

Or direct link: **https://control.msg91.com/app/settings/api**

---

### Step 3: Edit Your API Key
- Find key: `474164AVYJbe5gHH68f3b57cP1`
- Click: **Edit** or **⋮ (three dots)** → **Edit**

---

### Step 4: Disable IP Whitelisting

You'll see a section like:

```
┌──────────────────────────────────┐
│ IP Whitelisting                  │
│                                  │
│ [ Toggle ON/OFF ]                │
│                                  │
│ OR                               │
│                                  │
│ Allowed IPs:                     │
│ [________________]               │
│                                  │
│ Add IP addresses (comma-separated)│
└──────────────────────────────────┘
```

**Do ONE of these:**

#### Option A (Best):
- Toggle IP Whitelisting: **OFF**

#### Option B:
- In "Allowed IPs" field, enter: `0.0.0.0/0`
- This allows all IPs

#### Option C:
- Leave "Allowed IPs" field **blank/empty**

---

### Step 5: Save
- Click: **Save** or **Update** button
- You should see: "Settings updated successfully" ✅

---

### Step 6: Test Your App

```bash
# Restart your dev server
npm start
```

**Then:**
1. Go to CM Poll on your site
2. Select a candidate
3. Enter mobile: `8870120252`
4. Click "Send OTP"
5. **Check your phone for SMS!** 📱

---

## ✅ Expected Result

### Before:
```
❌ Error 418: IP not whitelisted
❌ SMS not sent
```

### After:
```
✅ SMS sent successfully
✅ OTP received on phone
✅ Can vote successfully
```

---

## 🔐 Is Disabling IP Whitelist Safe?

**YES!** Here's why:

1. **You're using API Key authentication**
   - Your key: `474164AVYJbe5gHH68f3b57cP1`
   - This is already secure

2. **API Key is stored server-side**
   - In Supabase Edge Function (not exposed to browser)
   - Secrets are encrypted

3. **Standard practice for serverless functions**
   - AWS Lambda, Cloudflare Workers, etc. use dynamic IPs
   - API Key auth is sufficient

4. **You can re-enable later**
   - Once you know the stable IP(s) of your Edge Function
   - Or in production with fixed IPs

---

## 🐛 Still Not Working?

### Check 1: Edge Function Secrets Set?
Go to: https://supabase.com/dashboard/project/yefssrrzhmasenuoduet/functions

Click: `send-otp` → **Secrets** tab

Should see:
- ✅ `MSG91_AUTH_KEY` = `474164AVYJbe5gHH68f3b57cP1`
- ✅ `MSG91_TEMPLATE_ID` = `68f3b6362bd74b4c092a3112`
- ✅ `MSG91_SENDER_ID` = `TNELEC`

If missing, add them!

### Check 2: MSG91 Template Approved?
Go to: https://control.msg91.com/sms/templates

Template `68f3b6362bd74b4c092a3112` should be:
- Status: **Approved** ✅
- Active: **Yes** ✅

### Check 3: SMS Credits Available?
Go to: https://control.msg91.com/wallet

Should have:
- Credits: 100+ (free credits)
- If 0, recharge wallet

---

## 📞 Need Help?

**MSG91 Support:**
- Phone: +91 88188 88733
- Email: support@msg91.com

**What to ask:**
> "I'm getting Error 418 (IP not whitelisted) when calling OTP API. How do I disable IP whitelisting for API key `474164AVYJbe5gHH68f3b57cP1`?"

---

## 🎯 Quick Commands Reference

### Check Edge Function is deployed:
```bash
curl https://yefssrrzhmasenuoduet.supabase.co/functions/v1/send-otp
```

Should return: `{"success":false,"error":"Missing required parameters"}`  
(This is good - function is running!)

### Test send OTP (after fixing IP whitelist):
```bash
curl -X POST https://yefssrrzhmasenuoduet.supabase.co/functions/v1/send-otp \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InllZnNzcnJ6aG1hc2VudW9kdWV0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU4NDk5MTIsImV4cCI6MjA3MTQyNTkxMn0.SaeQuzreyjIAMtrlfDMXyHMqP9NPRLvUSklAmPfl4C8" \
  -d '{"mobileNumber":"918870120252","otpCode":"123456"}'
```

Should return: `{"success":true,"message":"OTP sent successfully"}`

---

## ✅ Final Checklist

- [ ] Logged into MSG91 Dashboard
- [ ] Opened Settings → API Keys  
- [ ] Found API key `474164AVYJbe5gHH68f3b57cP1`
- [ ] Clicked Edit
- [ ] Disabled IP Whitelisting (or added `0.0.0.0/0`)
- [ ] Clicked Save
- [ ] Saw "Settings updated successfully"
- [ ] Verified Edge Function secrets are set in Supabase
- [ ] Restarted dev server (`npm start`)
- [ ] Tested voting - SMS received! 📱

---

## 🎉 You're Done!

Your CM Poll should now send real SMS via MSG91!

**Test it:** Enter mobile `8870120252` and verify SMS arrives.

---

**Open this guide:** `MSG91_IP_WHITELIST_FIX.md`  
**Full docs:** See `EDGE_FUNCTION_DEPLOY.md` and `SMS_INTEGRATION_GUIDE.md`
