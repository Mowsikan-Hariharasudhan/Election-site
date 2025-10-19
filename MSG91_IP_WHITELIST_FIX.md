# 🚨 MSG91 Error 418 - IP Not Whitelisted - FIX GUIDE

## The Problem

```
Error code: 418 - IP not whitelisted
```

MSG91 is blocking requests because your Edge Function's IP isn't whitelisted in your MSG91 account.

---

## ✅ SOLUTION 1: Disable IP Whitelisting (RECOMMENDED - Fastest)

Since you're using **API Key authentication**, IP whitelisting is **optional** and can be safely disabled.

### Steps:

1. **Login to MSG91:**
   - Go to: https://control.msg91.com/
   - Login with your account: `clofy`

2. **Open Settings:**
   - Click: **Settings** (⚙️ gear icon in top right)
   - OR go directly to: https://control.msg91.com/app/settings/api

3. **Find Your API Key:**
   - Look for your auth key: `474164AVYJbe5gHH68f3b57cP1`
   - Click: **Edit** or **Manage** next to it

4. **Disable IP Whitelisting:**
   - Find section: **"IP Whitelisting"** or **"Allowed IPs"**
   - **Option A:** Toggle **OFF** the IP whitelisting feature
   - **Option B:** Add `0.0.0.0/0` in the IP field (allows all IPs)
   - **Option C:** Leave the IP field blank

5. **Save Changes**
   - Click: **Save** or **Update**

6. **Test Again:**
   ```bash
   npm start
   ```
   Try voting and entering your mobile number!

---

## ✅ SOLUTION 2: Whitelist Supabase IP (More Secure)

If you want to keep IP whitelisting enabled for security:

### Step 1: Get Your Edge Function's IP

I've updated the Edge Function with a test endpoint. Follow these steps:

#### A. Redeploy the Edge Function

**Via Supabase Dashboard:**
1. Go to: https://supabase.com/dashboard/project/yefssrrzhmasenuoduet/functions
2. Click on: `send-otp` function
3. Copy the updated code from: `supabase/functions/send-otp/index.ts`
4. Paste and **Deploy**

**OR Via Terminal:**
```bash
# Install Supabase CLI (if not installed)
npm install -g supabase

# Login
supabase login

# Link project (you'll need your database password)
supabase link --project-ref yefssrrzhmasenuoduet

# Deploy
cd "d:/Clofy Tech/Election Site/Tn_Elect_Historical"
supabase functions deploy send-otp
```

#### B. Call the Test Endpoint

Open your browser console on your app and run:

```javascript
fetch('https://yefssrrzhmasenuoduet.supabase.co/functions/v1/send-otp', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InllZnNzcnJ6aG1hc2VudW9kdWV0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU4NDk5MTIsImV4cCI6MjA3MTQyNTkxMn0.SaeQuzreyjIAMtrlfDMXyHMqP9NPRLvUSklAmPfl4C8'
  },
  body: JSON.stringify({ testIP: true })
})
.then(r => r.json())
.then(data => console.log('Edge Function IP:', data.edgeFunctionIP))
```

**Result will be something like:**
```json
{
  "success": true,
  "edgeFunctionIP": "54.123.45.67",
  "message": "Whitelist this IP in MSG91 Dashboard"
}
```

#### C. Whitelist That IP in MSG91

1. Go to: https://control.msg91.com/app/settings/api
2. Edit your API key: `474164AVYJbe5gHH68f3b57cP1`
3. In **IP Whitelisting** field, add the IP you got (e.g., `54.123.45.67`)
4. Click: **Save**

### Step 2: Test Your App

```bash
npm start
```

Try voting with mobile number `8870120252` - SMS should work! 📱

---

## 🎯 Which Solution Should You Choose?

| Solution | Security | Ease | Best For |
|----------|----------|------|----------|
| **Disable IP Whitelisting** | Medium (API Key only) | ⭐⭐⭐⭐⭐ Easiest | Quick testing, development |
| **Whitelist Supabase IP** | High (API Key + IP) | ⭐⭐⭐ Moderate | Production, extra security |

**For testing:** Use **Solution 1** (disable IP whitelisting)  
**For production:** Consider **Solution 2** (whitelist IP)

---

## 📋 Summary

### Current Error:
- ❌ MSG91 Error 418: IP not whitelisted
- ❌ Supabase Edge Function IP not in MSG91's allowed list

### What Happened:
1. ✅ Edge Function deployed successfully
2. ✅ Edge Function can make requests
3. ❌ MSG91 blocks the request because IP isn't whitelisted

### Quick Fix (5 minutes):
1. Login to MSG91 Dashboard
2. Go to Settings → API Keys
3. Edit your key: `474164AVYJbe5gHH68f3b57cP1`
4. **Disable IP Whitelisting** or add `0.0.0.0/0`
5. Save
6. Test your app!

---

## 🐛 Troubleshooting

### After disabling IP whitelisting, still getting errors?

**Check Edge Function Secrets:**
1. Go to: https://supabase.com/dashboard/project/yefssrrzhmasenuoduet/functions
2. Click: `send-otp` function
3. Go to: **Secrets** tab
4. Verify these exist:
   - `MSG91_AUTH_KEY` = `474164AVYJbe5gHH68f3b57cP1`
   - `MSG91_TEMPLATE_ID` = `68f3b6362bd74b4c092a3112`
   - `MSG91_SENDER_ID` = `TNELEC`

**Check MSG91 Credits:**
- Dashboard → Wallet
- Make sure you have SMS credits (you should have 100 free)

**Check MSG91 Template:**
- Dashboard → SMS → Templates
- Template ID `68f3b6362bd74b4c092a3112` should be **approved**
- Status should be **Active**

---

## 📞 MSG91 Support

If you need help with MSG91 settings:
- Phone: +91 88188 88733
- Email: support@msg91.com
- Help: https://msg91.com/help

---

## ✅ Success Checklist

- [ ] Logged into MSG91 Dashboard
- [ ] Found Settings → API Keys
- [ ] Edited API key `474164AVYJbe5gHH68f3b57cP1`
- [ ] Disabled IP Whitelisting (or added `0.0.0.0/0`)
- [ ] Saved changes
- [ ] Verified Edge Function secrets are set
- [ ] Tested app - SMS received! 📱

---

**Go to MSG91 Dashboard now and disable IP whitelisting!**  
https://control.msg91.com/app/settings/api
