# 🚀 QUICK FIX - MSG91 Error 400

## ⚡ Problem: Flow ID Missing

**Error:** `400 - Flow ID Missing or Invalid Flow`

**Cause:** Using wrong MSG91 API endpoint

**Fix:** Updated Edge Function to use MSG91 Flow API ✅

---

## 📋 Deploy Updated Function (Choose One)

### Method 1: Supabase Dashboard (5 min) ⭐

1. Open: https://supabase.com/dashboard/project/yefssrrzhmasenuoduet/functions
2. Click: `send-otp` function
3. Click: **Edit** or **Code** tab
4. Copy ALL code from: `supabase/functions/send-otp/index.ts`
5. Paste into editor (replace everything)
6. Click: **Deploy**
7. Done! ✅

---

### Method 2: Terminal (2 min)

```bash
# Install CLI (if not installed)
npm install -g supabase

# Login
supabase login

# Link project
supabase link --project-ref yefssrrzhmasenuoduet

# Deploy
cd "d:/Clofy Tech/Election Site/Tn_Elect_Historical"
supabase functions deploy send-otp
```

---

## 🧪 Test After Deployment

```bash
# Restart server
npm start
```

**Test voting:**
1. Select candidate
2. Enter mobile: `8870120252`
3. Click "Send OTP"
4. **Check phone for SMS!** 📱

---

## 🔧 What Changed?

### Before (Wrong):
```typescript
// ❌ OTP API endpoint
fetch('https://control.msg91.com/api/v5/otp', {
  body: {
    template_id: "...",
    mobile: "8870120252",
    otp: "123456"
  }
})
```

### After (Correct):
```typescript
// ✅ Flow API endpoint
fetch('https://control.msg91.com/api/v5/flow/', {
  body: {
    flow_id: "68f3b6362bd74b4c092a3112",
    mobiles: "918870120252",  // With country code
    OTP: "123456"             // Uppercase variable
  }
})
```

---

## ✅ Expected Result

**Before:**
- ❌ Error 400
- ❌ No SMS

**After:**
- ✅ SMS sent
- ✅ OTP received
- ✅ Voting works!

---

## 🐛 Still Not Working?

### Check Template Status:
1. Go to: https://control.msg91.com/
2. Click: **SMS** → **Templates** or **Flows**
3. Find template: `68f3b6362bd74b4c092a3112`
4. Status must be: **Approved** ✅

### Check Template Variable:
Your template should have: `##OTP##`

If it says `##VAR1##` or something else, tell me!

### Check Secrets Still Set:
1. Dashboard → Functions → send-otp → **Secrets**
2. Verify:
   - ✅ `MSG91_AUTH_KEY` = `474164AVYJbe5gHH68f3b57cP1`
   - ✅ `MSG91_TEMPLATE_ID` = `68f3b6362bd74b4c092a3112`
   - ✅ `MSG91_SENDER_ID` = `TNELEC`

---

## 📞 MSG91 Support

If template issues persist:
- Phone: +91 88188 88733
- Email: support@msg91.com

Ask: *"My Flow ID `68f3b6362bd74b4c092a3112` is giving Error 400. Is it approved and active?"*

---

## ✅ Deployment Checklist

- [ ] Opened Supabase Dashboard or Terminal
- [ ] Deployed updated `send-otp` function
- [ ] Saw "Deployment successful" ✅
- [ ] Verified secrets are still set
- [ ] Restarted dev server (`npm start`)
- [ ] Tested voting - SMS received! 📱

---

**Deploy the updated function now!**

📄 **Full Guide:** `MSG91_ERROR_400_FIX.md`
