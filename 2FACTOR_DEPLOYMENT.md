# 🎉 2Factor SMS Integration - Setup Complete!

## ✅ What I've Done

### **1. Updated `.env` Configuration**
```env
VITE_SMS_SERVICE=2factor
VITE_2FACTOR_API_KEY=671175c1-ac98-11f0-bdde-0200cd936042
```

### **2. Created Supabase Edge Function**
```
📁 supabase/functions/send-otp-2factor/index.ts
```
- Handles 2Factor API calls
- Avoids CORS issues
- Secure (API key on server side)

### **3. Updated `cmPollService.js`**
- Added `sendVia2Factor()` function
- Integrated with Edge Function
- Added to switch case in `sendOTPViaSMS()`

---

## 🚀 **NEXT STEP: Deploy Edge Function**

### **You Need to Deploy the Edge Function to Supabase:**

```bash
cd "d:\Clofy Tech\Election Site\Tn_Elect_Historical"

npx supabase functions deploy send-otp-2factor --no-verify-jwt
```

### **What This Does:**
- Uploads the Edge Function to your Supabase project
- Makes it available at: `https://yefssrrzhmasenuoduet.supabase.co/functions/v1/send-otp-2factor`
- Securely stores your 2Factor API key

---

## 🔐 **Configure Supabase Secrets**

After deploying, you need to set the API key as a secret:

```bash
npx supabase secrets set TWOFACTOR_API_KEY=671175c1-ac98-11f0-bdde-0200cd936042
```

---

## 📋 **Complete Deployment Steps**

### **Run these commands in order:**

```bash
# 1. Navigate to project directory
cd "d:\Clofy Tech\Election Site\Tn_Elect_Historical"

# 2. Login to Supabase (if not already logged in)
npx supabase login

# 3. Link to your project (if not already linked)
npx supabase link --project-ref yefssrrzhmasenuoduet

# 4. Set the API key secret
npx supabase secrets set TWOFACTOR_API_KEY=671175c1-ac98-11f0-bdde-0200cd936042

# 5. Deploy the Edge Function
npx supabase functions deploy send-otp-2factor --no-verify-jwt

# 6. Done! ✅
```

---

## 🧪 **Testing After Deployment**

### **Once deployed, test it:**

```bash
# 1. Start your app
npm start

# 2. Go to CM Poll page
# 3. Enter your mobile number: 8870120252
# 4. Click "Send OTP"
# 5. Check your phone for SMS! 📱
```

### **Expected Flow:**

1. **App logs:** `📤 Sending OTP via 2Factor Edge Function...`
2. **Edge Function calls 2Factor API**
3. **You receive SMS:** `Your OTP is 123456`
4. **App logs:** `✅ 2Factor SMS sent successfully!`
5. **Enter OTP and vote!** 🗳️

---

## 🔍 **Troubleshooting**

### **If Edge Function Deploy Fails:**

**Error: Not logged in**
```bash
npx supabase login
```

**Error: Project not linked**
```bash
npx supabase link --project-ref yefssrrzhmasenuoduet
```

**Error: Supabase CLI not found**
```bash
npm install -g supabase
```

### **If SMS Not Received:**

1. **Check console for errors:**
   - Press F12 → Console tab
   - Look for `❌ 2Factor SMS Error`

2. **Check 2Factor dashboard:**
   - Go to: https://2factor.in/
   - Check SMS history
   - Verify credits remaining

3. **Test Edge Function directly:**
```bash
curl -X POST \
  https://yefssrrzhmasenuoduet.supabase.co/functions/v1/send-otp-2factor \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"mobile":"8870120252","otp":"123456"}'
```

---

## 💡 **Quick Test Checklist**

- [ ] Edge Function deployed successfully
- [ ] API key secret set in Supabase
- [ ] App restarted (`npm start`)
- [ ] Mobile number entered (10 digits)
- [ ] "Send OTP" clicked
- [ ] Console shows: `✅ 2Factor SMS sent successfully!`
- [ ] SMS received on phone 📱
- [ ] OTP entered and verified
- [ ] Vote submitted ✅

---

## 📊 **2Factor Credits**

### **Current Balance:**
- You have **10 FREE SMS** credits
- Check balance at: https://2factor.in/

### **After 10 SMS:**
- Recharge ₹100 for 500 more SMS
- Cost: ₹0.20 per SMS

---

## 🎯 **What You Need to Do NOW**

### **Run these 3 commands:**

```bash
# 1. Set API key secret
npx supabase secrets set TWOFACTOR_API_KEY=671175c1-ac98-11f0-bdde-0200cd936042

# 2. Deploy Edge Function
npx supabase functions deploy send-otp-2factor --no-verify-jwt

# 3. Test!
npm start
```

---

## 🎉 **Success Indicators**

### **You'll know it's working when:**

1. **Deploy command shows:**
```
✅ Function deployed successfully
Function URL: https://yefssrrzhmasenuoduet.supabase.co/functions/v1/send-otp-2factor
```

2. **App console shows:**
```
📤 Sending OTP via 2Factor Edge Function...
✅ 2Factor SMS sent successfully!
📱 Session ID: xxxxx
```

3. **Your phone receives:**
```
Your OTP is 123456
```

4. **Vote goes through successfully!** 🗳️✅

---

## 📞 **Need Help?**

**If deployment fails or SMS not working:**

1. **Copy the error message**
2. **Share it with me**
3. **I'll help you fix it!**

**Common issues I can help with:**
- Supabase CLI setup
- Edge Function deployment errors
- API key configuration
- SMS delivery issues
- Testing and debugging

---

## 🚀 **Ready! Let's Deploy!**

**Run the deployment commands and let me know:**
1. ✅ If deployment succeeds
2. ❌ If you get any errors
3. 📱 If SMS is received!

**I'm here to help if anything goes wrong!** 💪
