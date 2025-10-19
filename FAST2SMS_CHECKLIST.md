# ✅ Fast2SMS Setup Checklist

## 🎯 Quick Setup Steps

Follow these steps in order:

### ☑️ Step 1: Sign Up for Fast2SMS (3 min)

1. Go to: **https://www.fast2sms.com/**
2. Click: **Sign Up** or **Register**
3. Fill details and verify email + mobile
4. Login to dashboard

**Status:** [ ] Done

---

### ☑️ Step 2: Get API Key (2 min)

1. In Fast2SMS Dashboard, go to: **Dev API** → **API Keys**
2. Copy your API Key (long string)
3. Keep it safe!

**Your API Key:** `_____________________________`

**Status:** [ ] Done

---

### ☑️ Step 3: Update .env File (1 min)

Open `.env` file and update these lines:

```env
# Change from console to fast2sms
VITE_SMS_SERVICE=fast2sms

# Add your Fast2SMS API key
VITE_FAST2SMS_API_KEY=YOUR_API_KEY_HERE

# Route (keep as otp)
VITE_FAST2SMS_ROUTE=otp

# Sender ID (default, can change later)
VITE_FAST2SMS_SENDER_ID=FSTSMS
```

**Replace `YOUR_API_KEY_HERE` with your actual API key!**

**Status:** [ ] Done

---

### ☑️ Step 4: Deploy Edge Function (3 min)

#### Go to Supabase Dashboard:

1. **URL:** https://supabase.com/dashboard/project/yefssrrzhmasenuoduet/functions

2. **Click:** "Create a new function"

3. **Function name:** `send-otp-fast2sms`

4. **Copy code from:** `supabase/functions/send-otp-fast2sms/index.ts`
   - Open that file in your project
   - Copy ALL the code
   - Paste in Supabase editor

5. **Click:** "Deploy function"

6. **Wait** for deployment to complete (green checkmark)

**Status:** [ ] Done

---

### ☑️ Step 5: Add Edge Function Secrets (2 min)

Still in Supabase Dashboard:

1. **Click** on your `send-otp-fast2sms` function

2. **Go to:** "Secrets" or "Environment Variables" tab

3. **Add these 3 secrets:**

   | Secret Name | Value |
   |-------------|-------|
   | `FAST2SMS_API_KEY` | Your API key from Step 2 |
   | `FAST2SMS_ROUTE` | `otp` |
   | `FAST2SMS_SENDER_ID` | `FSTSMS` |

4. **Click:** Save

**Status:** [ ] Done

---

### ☑️ Step 6: Restart Your App (1 min)

```bash
npm start
```

**Status:** [ ] Done

---

### ☑️ Step 7: Test! (2 min)

1. **Open your app** in browser

2. **Go to CM Poll**

3. **Select a candidate**

4. **Enter mobile:** `8870120252` (your number)

5. **Click:** "Send OTP"

6. **Check:**
   - [ ] No errors in browser console
   - [ ] "OTP sent successfully" message
   - [ ] SMS received on phone 📱

7. **Enter OTP** and vote

**Status:** [ ] Done

---

## 🎉 Success Checklist

After testing, you should have:

- [x] Fast2SMS account created
- [x] API key obtained
- [x] `.env` file updated
- [x] Edge Function deployed
- [x] Secrets configured
- [x] App restarted
- [x] **SMS received on phone** 📱
- [x] **Vote submitted successfully** ✅

---

## 🐛 Troubleshooting

### Problem: "Fast2SMS API key not configured"

**Solution:**
- Check Edge Function secrets
- Make sure `FAST2SMS_API_KEY` is set
- Dashboard → Functions → send-otp-fast2sms → Secrets

---

### Problem: SMS not received

**Check:**
1. **Browser console** - Any errors?
2. **Fast2SMS dashboard** → Reports → SMS Reports
3. **Mobile number** - Correct 10 digits?
4. **Credits** - Dashboard → Wallet (should have 50 free)

---

### Problem: "Insufficient balance"

**Solution:**
- Check Fast2SMS Dashboard → Wallet
- Should show 50 free SMS
- If 0, recharge ₹50 minimum

---

### Problem: CORS error

**Solution:**
- You're using Edge Function (no CORS issues!)
- Make sure Edge Function is deployed
- Check function URL is correct

---

## 📊 Expected Results

### In Browser Console:
```javascript
✅ Fast2SMS Response: { success: true, message: "OTP sent successfully", ... }
```

### On Phone:
```
📱 SMS from FSTSMS:
"Your TN Election Poll OTP is 123456. Valid for 10 minutes. Do not share this code."
```

### In Fast2SMS Dashboard:
```
Reports → SMS Reports
Status: Success
```

---

## 💰 Credits Check

After testing, check your Fast2SMS dashboard:

- **Before:** 50 SMS
- **After 1 test:** 49 SMS
- **Each OTP:** Uses 1 SMS credit

---

## 🎯 Next Steps

### For Continued Testing:
- ✅ You have 50 free SMS
- ✅ Perfect for testing all features
- ✅ Recharge ₹50 when needed (333 more SMS)

### For Production:
- 📞 Contact Fast2SMS for DLT help (when ready)
- 💰 Recharge wallet as needed
- 🚀 Launch your CM Poll!

---

## 📱 Quick Reference

### Fast2SMS Dashboard:
- **Main:** https://www.fast2sms.com/dashboard
- **API Keys:** https://www.fast2sms.com/dashboard/dev-api
- **SMS Reports:** https://www.fast2sms.com/dashboard/sms-report
- **Wallet:** https://www.fast2sms.com/dashboard/wallet

### Supabase Dashboard:
- **Functions:** https://supabase.com/dashboard/project/yefssrrzhmasenuoduet/functions

---

## 📞 Support

**Fast2SMS:**
- Email: support@fast2sms.com
- Dashboard: Help section

**Need Help?**
- Check: `FAST2SMS_SETUP_GUIDE.md` (detailed guide)
- Check: Browser console for errors
- Check: Fast2SMS SMS Reports

---

## ✅ Final Check

Before moving forward, verify:

- [ ] `.env` has `VITE_SMS_SERVICE=fast2sms`
- [ ] `.env` has your Fast2SMS API key
- [ ] Edge Function deployed and active
- [ ] Secrets configured in Supabase
- [ ] App restarted
- [ ] Test SMS received successfully 📱

---

**If all checkboxes are done, you're ready! 🎉**

**Test mobile:** `8870120252`  
**Expected:** SMS arrives in 5-10 seconds!
