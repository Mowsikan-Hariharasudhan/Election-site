# 🔴 CORS Error - Quick Fix Guide

## The Problem You're Seeing:

```
Access to fetch at 'https://control.msg91.com/api/v5/otp' from origin 'http://localhost:4028' 
has been blocked by CORS policy
```

**What this means:**
- ❌ Cannot call MSG91 API directly from browser
- ❌ Browser security blocks it (CORS policy)
- ❌ Your MSG91 API keys would be exposed (security risk!)

---

## ✅ The Solution: Supabase Edge Function

You need a **server-side function** to send SMS. I've created everything you need!

---

## 🚀 Quick Fix (Choose One Method)

### Method 1: Via Supabase CLI (5 minutes) ⭐ RECOMMENDED

#### 1. Install Supabase CLI
```bash
npm install -g supabase
```

#### 2. Login
```bash
supabase login
```

#### 3. Link Your Project
```bash
supabase link --project-ref yefssrrzhmasenuoduet
```
(You'll need your database password from Supabase dashboard)

#### 4. Deploy the Function
```bash
cd "d:/Clofy Tech/Election Site/Tn_Elect_Historical"
supabase functions deploy send-otp
```

#### 5. Set Your MSG91 Credentials
```bash
supabase secrets set MSG91_AUTH_KEY=474164AVYJbe5gHH68f3b57cP1
supabase secrets set MSG91_TEMPLATE_ID=68f3b6362bd74b4c092a3112
supabase secrets set MSG91_SENDER_ID=TNELEC
```

#### 6. Test!
Restart your dev server and test voting!

---

### Method 2: Via Supabase Dashboard (10 minutes)

#### 1. Open Supabase Dashboard
- Go to: https://supabase.com/dashboard
- Select project: `yefssrrzhmasenuoduet`
- Click: **Edge Functions** (left sidebar)

#### 2. Create New Function
- Click: **Create a new function**
- Name: `send-otp`
- Click: **Create function**

#### 3. Copy Function Code
- Open file: `supabase/functions/send-otp/index.ts` in your project
- Copy **all the code**
- Paste into Supabase Dashboard editor
- Click: **Deploy function**

#### 4. Add Secrets
- In function page, go to: **Secrets** tab
- Add:
  - `MSG91_AUTH_KEY` = `474164AVYJbe5gHH68f3b57cP1`
  - `MSG91_TEMPLATE_ID` = `68f3b6362bd74b4c092a3112`
  - `MSG91_SENDER_ID` = `TNELEC`
- Click: **Save**

#### 5. Test!
Restart your dev server and test voting!

---

## ✅ What I've Already Done For You:

1. ✅ Created Edge Function code: `supabase/functions/send-otp/index.ts`
2. ✅ Updated service to use Edge Function: `src/services/cmPollService.js`
3. ✅ Created deployment guides:
   - `EDGE_FUNCTION_DEPLOY.md` (detailed)
   - `CORS_FIX.md` (this file)

---

## 🧪 After Deployment - Test It:

### 1. Restart Server
```bash
npm run dev
```

### 2. Test Voting
1. Go to CM Poll
2. Select candidate
3. Enter mobile: `8870120252`
4. Click "Send OTP"
5. **Check your phone for SMS!** 📱

**Expected:**
- ✅ No CORS error in console
- ✅ SMS received on your phone
- ✅ OTP works and vote is recorded

---

## 🐛 Troubleshooting After Deployment

### Still Getting Errors?

**Check 1: Function Deployed?**
- Supabase Dashboard → Edge Functions
- Should see `send-otp` in the list
- Status should be "Active"

**Check 2: Secrets Set?**
- Click on `send-otp` function
- Go to **Secrets** tab
- Should see all 3 secrets (MSG91_AUTH_KEY, etc.)

**Check 3: Server Restarted?**
- Stop server (Ctrl+C)
- Start again: `npm run dev`

**Check 4: View Function Logs**
- Supabase Dashboard → Edge Functions → send-otp
- Go to **Logs** tab
- See what errors are happening

---

## 📊 How It Works Now:

### Before (CORS Error):
```
Browser → MSG91 API (BLOCKED by CORS) ❌
```

### After (Edge Function):
```
Browser → Supabase Edge Function → MSG91 API ✅
         (Your App)      (Server)       (SMS)
```

**Benefits:**
- ✅ No CORS errors
- ✅ API keys hidden on server
- ✅ Secure and scalable
- ✅ Free tier: 500,000 requests/month!

---

## 💰 Cost

**Supabase Edge Functions:**
- First 500,000 invocations/month: **FREE**
- More than enough for your poll!

**MSG91 SMS:**
- ₹0.15 per SMS
- You have 100 free SMS already

---

## 📚 Full Documentation

- **`EDGE_FUNCTION_DEPLOY.md`** - Detailed deployment guide
- **`SMS_INTEGRATION_GUIDE.md`** - Full SMS setup
- **Supabase Docs:** https://supabase.com/docs/guides/functions

---

## ✅ Quick Deployment Commands

```bash
# 1. Install CLI
npm install -g supabase

# 2. Login
supabase login

# 3. Link project
supabase link --project-ref yefssrrzhmasenuoduet

# 4. Deploy
supabase functions deploy send-otp

# 5. Set secrets
supabase secrets set MSG91_AUTH_KEY=474164AVYJbe5gHH68f3b57cP1
supabase secrets set MSG91_TEMPLATE_ID=68f3b6362bd74b4c092a3112
supabase secrets set MSG91_SENDER_ID=TNELEC

# 6. Done! Test your app.
```

---

## 🎯 Summary

**What you need to do:**
1. Deploy the Edge Function (5-10 minutes)
2. Set your MSG91 credentials as secrets
3. Restart your dev server
4. Test - SMS should work!

**The code is ready, just needs deployment!** 🚀

---

**Choose Method 1 (CLI) or Method 2 (Dashboard) and deploy now!**
