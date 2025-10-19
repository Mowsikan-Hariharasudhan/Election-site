# 🎯 2Factor SMS OTP Setup - Complete Guide

## 🎉 You're Logged In! Now Let's Get Your API Key

---

## 📋 **Step 1: Get Your API Key** (2 minutes)

### **In 2Factor Dashboard:**

1. **Look for the left sidebar menu**
2. **Click on "Developers" or "API Settings"** 
   - Sometimes it's under "Settings" → "API"
   - Or directly labeled "API Keys"

3. **You'll see your API Key** displayed like:
   ```
   API Key: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
   ```

4. **Copy the API Key** (click the copy icon)

5. **Check your balance:**
   - You should see **10 FREE SMS credits** available
   - No payment required to start!

---

## 📋 **Step 2: Copy This API Key Here**

**Once you have the API Key, tell me:**

```
"My API key is: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

**And I'll:**
1. ✅ Update your `.env` file
2. ✅ Create Supabase Edge Function for 2Factor
3. ✅ Update `cmPollService.js` 
4. ✅ Deploy to Supabase
5. ✅ Test with real SMS!

---

## 🔍 **Where to Find API Key in 2Factor Dashboard:**

### **Common Locations:**

**Option 1: Direct API Key Display**
```
Dashboard → Home Page → "Your API Key" section
(Usually visible right after login)
```

**Option 2: Developer Section**
```
Dashboard → Developers → API Key
OR
Dashboard → API Settings → API Key
```

**Option 3: Settings Menu**
```
Dashboard → Settings → API Configuration → API Key
```

### **What It Looks Like:**

```
┌─────────────────────────────────────┐
│  API Credentials                    │
├─────────────────────────────────────┤
│  API Key: 1a2b3c4d-5e6f-7g8h-...   │
│  [Copy]                             │
│                                      │
│  SMS Credits: 10 FREE               │
│  Status: Active ✅                   │
└─────────────────────────────────────┘
```

---

## 📋 **Step 3: Check SMS Credits**

**Make sure you see:**
- ✅ **10 FREE SMS** credits
- ✅ Status: **Active**
- ✅ API Key is **visible**

**If credits show 0:**
- Refresh the page
- Check if you're on the correct plan
- Contact 2Factor support (they usually add 10 free SMS automatically)

---

## 🎯 **2Factor API Details** (For My Implementation)

### **API Endpoint:**
```
https://2factor.in/API/V1/{api_key}/SMS/{phone_number}/{otp_code}
```

### **Method:** GET

### **Parameters:**
- `api_key`: Your API key
- `phone_number`: 10-digit mobile (without +91)
- `otp_code`: 6-digit OTP

### **Example Request:**
```
GET https://2factor.in/API/V1/1a2b3c4d-5e6f-7g8h/SMS/8870120252/123456
```

### **Success Response:**
```json
{
  "Status": "Success",
  "Details": "OTP sent successfully"
}
```

---

## 📱 **How It Will Work**

### **User Flow:**

1. **User enters mobile:** 8870120252
2. **App generates OTP:** 123456
3. **App calls 2Factor API** via Edge Function
4. **User receives SMS:**
   ```
   Your OTP is 123456
   ```
5. **User enters OTP** in app
6. **Vote submitted!** ✅

---

## ✅ **What I'll Create for You**

### **1. Supabase Edge Function:**
```
supabase/functions/send-otp-2factor/index.ts
```
- Handles 2Factor API calls
- Avoids CORS issues
- Secure (API key on server)

### **2. Service Integration:**
```javascript
// cmPollService.js - New function
sendVia2Factor(mobile, otp)
```
- Calls Edge Function
- Handles errors
- Logs success

### **3. Environment Config:**
```env
# .env
VITE_SMS_SERVICE=2factor
VITE_2FACTOR_API_KEY=your-key-here
```

---

## 🚀 **Next Steps**

### **Right Now - Copy Your API Key:**

1. Look at your 2Factor dashboard
2. Find the API Key section
3. Copy the key
4. Reply with: **"My API key is: [paste key here]"**

### **I'll Do:**

1. ✅ Add API key to `.env`
2. ✅ Create Edge Function
3. ✅ Update cmPollService.js
4. ✅ Deploy to Supabase
5. ✅ Test SMS sending

### **You'll Test:**

1. Run `npm start`
2. Go to CM Poll
3. Enter your mobile: 8870120252
4. Click "Send OTP"
5. **Receive real SMS!** 📱

---

## 📞 **2Factor Support** (If Needed)

**If you can't find the API key:**

**Website:** https://2factor.in/  
**Support Email:** support@2factor.in  
**Phone:** +91-40-68334455

**Common Issues:**

1. **Can't see API Key:**
   - Try refreshing page
   - Look under "Developers" menu
   - Check email for welcome message

2. **Credits show 0:**
   - Contact support
   - They usually add 10 free SMS immediately

3. **API Key not working:**
   - Make sure you copied full key
   - Check if account is active

---

## 🎯 **What's Your Dashboard Showing?**

**Please tell me:**

1. ✅ Can you see your API Key?
2. ✅ How many SMS credits do you have?
3. ✅ Is there a "Developers" or "API" menu?

**Then share the API Key and I'll set everything up in 2 minutes!** 🚀

---

## 💡 **Quick Reference**

### **2Factor Advantages:**

✅ **10 FREE SMS** - Test immediately  
✅ **No payment required** to start  
✅ **Simple API** - Easy to integrate  
✅ **Good deliverability** - Reliable in India  
✅ **Fast setup** - 5 minutes total  

### **After 10 Free SMS:**

💰 **Recharge options:**
- ₹100 → 500 SMS
- ₹500 → 2,500 SMS
- ₹1000 → 5,000 SMS

**Cost:** ₹0.20 per SMS (slightly more than Fast2SMS but better reliability)

---

**Ready! Just share your API key and we'll have real SMS working in 2 minutes!** 🎉
