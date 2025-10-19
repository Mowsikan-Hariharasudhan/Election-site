# 📱 SMS Integration Guide - Real OTP Sending

## Overview
This guide will help you integrate real SMS services to send OTP to users' mobile numbers.

---

## 🎯 Supported SMS Providers

1. **MSG91** (Recommended for India) ⭐
2. **Twilio** (International)
3. **Fast2SMS** (India)
4. **Console** (Testing only)

---

## 🚀 Quick Setup

### Option 1: MSG91 (Best for India) ⭐

**Why MSG91?**
- ✅ Indian mobile numbers
- ✅ Affordable pricing
- ✅ High delivery rate
- ✅ OTP templates
- ✅ Easy setup

#### Step 1: Sign Up
1. Go to [MSG91.com](https://msg91.com/)
2. Sign up for free account
3. Get 100 free SMS for testing

#### Step 2: Create OTP Template
1. Login to MSG91 Dashboard
2. Go to **SMS** → **Templates**
3. Click **Add Template**
4. Template content:
   ```
   Your TN Election Poll OTP is ##OTP##. Valid for 10 minutes. Do not share.
   ```
5. Submit for approval (usually approved in 1-2 hours)
6. Copy the **Template ID** (e.g., `6461c8557f96c03ad46exxxx`)

#### Step 3: Get API Credentials
1. Go to **Settings** → **API Keys**
2. Copy your **Auth Key**
3. Note your **Sender ID** (default: `MSGIND`)

#### Step 4: Configure Environment Variables
Create or edit `.env` file in your project root:

```env
# MSG91 Configuration
VITE_SMS_SERVICE=msg91
VITE_MSG91_AUTH_KEY=your_auth_key_here
VITE_MSG91_TEMPLATE_ID=your_template_id_here
VITE_MSG91_SENDER_ID=TNELEC
```

**Example:**
```env
VITE_SMS_SERVICE=msg91
VITE_MSG91_AUTH_KEY=387456AFDlfhs83hfHD832
VITE_MSG91_TEMPLATE_ID=6461c8557f96c03ad46exxxx
VITE_MSG91_SENDER_ID=TNELEC
```

#### Step 5: Restart Server
```bash
npm run dev
```

#### Step 6: Test
1. Go to CM Poll
2. Enter your mobile number
3. You should receive real SMS OTP!

---

### Option 2: Twilio (International)

**Why Twilio?**
- ✅ Works worldwide
- ✅ Very reliable
- ✅ Good documentation
- ❌ More expensive than MSG91 for India

#### Step 1: Sign Up
1. Go to [Twilio.com](https://www.twilio.com/)
2. Sign up for account
3. Verify your phone number
4. Get $15 free credit

#### Step 2: Get Credentials
1. Go to [Console Dashboard](https://console.twilio.com/)
2. Copy **Account SID**
3. Copy **Auth Token**
4. Go to **Phone Numbers** → Buy a number (or use trial number)
5. Copy your **Twilio Phone Number**

#### Step 3: Configure Environment
```env
# Twilio Configuration
VITE_SMS_SERVICE=twilio
VITE_TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
VITE_TWILIO_AUTH_TOKEN=your_auth_token_here
VITE_TWILIO_PHONE_NUMBER=+1234567890
```

#### Step 4: Restart & Test
```bash
npm run dev
```

---

### Option 3: Fast2SMS (India)

**Why Fast2SMS?**
- ✅ Indian service
- ✅ Simple API
- ✅ Good for small projects
- ❌ Less features than MSG91

#### Step 1: Sign Up
1. Go to [Fast2SMS.com](https://www.fast2sms.com/)
2. Sign up for account
3. Get free credits

#### Step 2: Get API Key
1. Go to **Dashboard** → **Dev API**
2. Copy your **API Key**

#### Step 3: Configure Environment
```env
# Fast2SMS Configuration
VITE_SMS_SERVICE=fast2sms
VITE_FAST2SMS_API_KEY=your_api_key_here
VITE_FAST2SMS_SENDER_ID=FSTSMS
```

#### Step 4: Restart & Test
```bash
npm run dev
```

---

### Option 4: Console Mode (Testing Only)

For testing without SMS service:

```env
# Console Mode (Default)
VITE_SMS_SERVICE=console
```

OTP will be logged to browser console. **Not for production!**

---

## 📝 Environment Variables Reference

### MSG91
```env
VITE_SMS_SERVICE=msg91
VITE_MSG91_AUTH_KEY=your_auth_key
VITE_MSG91_TEMPLATE_ID=your_template_id
VITE_MSG91_SENDER_ID=TNELEC  # Optional, default: MSGIND
```

### Twilio
```env
VITE_SMS_SERVICE=twilio
VITE_TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxx
VITE_TWILIO_AUTH_TOKEN=your_token
VITE_TWILIO_PHONE_NUMBER=+1234567890
```

### Fast2SMS
```env
VITE_SMS_SERVICE=fast2sms
VITE_FAST2SMS_API_KEY=your_api_key
VITE_FAST2SMS_SENDER_ID=FSTSMS  # Optional
```

---

## 🧪 Testing Your SMS Integration

### Test Checklist

1. **Start Development Server**
   ```bash
   npm run dev
   ```

2. **Open Browser Console** (F12)

3. **Navigate to CM Poll**

4. **Enter Your Mobile Number**

5. **Check for:**
   - ✅ No errors in console
   - ✅ SMS received on your phone
   - ✅ OTP is 6 digits
   - ✅ OTP works when entered

### Test Different Scenarios

**Scenario 1: Valid Mobile Number**
- Enter: `9876543210`
- Expected: SMS received, OTP valid

**Scenario 2: Invalid Mobile Number**
- Enter: `1234567890`
- Expected: Validation error (must start with 6-9)

**Scenario 3: Network Error**
- Disconnect internet
- Expected: "Failed to send OTP" error

---

## 🔧 Troubleshooting

### Issue 1: SMS Not Received

**Check Environment Variables:**
```bash
# Windows
echo %VITE_SMS_SERVICE%

# Linux/Mac
echo $VITE_SMS_SERVICE
```

**Verify in Browser Console:**
```javascript
console.log(import.meta.env.VITE_SMS_SERVICE);
```

**Solution:**
1. Ensure `.env` file is in project root
2. Restart dev server after changing `.env`
3. Check variable names (must start with `VITE_`)

### Issue 2: "Credentials not configured"

**Check if variables are loaded:**
```javascript
// Add this temporarily in cmPollService.js
console.log('SMS Service:', import.meta.env.VITE_SMS_SERVICE);
console.log('MSG91 Key:', import.meta.env.VITE_MSG91_AUTH_KEY);
```

**Solution:**
1. Verify `.env` file exists
2. Variables must start with `VITE_` prefix
3. Restart server after changes

### Issue 3: MSG91 Template Not Approved

**Error:** "Template not approved"

**Solution:**
1. Wait for template approval (1-2 hours)
2. Use DLT registered template
3. Check MSG91 dashboard for approval status

### Issue 4: Twilio Trial Limitations

**Error:** "Phone number not verified"

**Solution:**
1. In trial mode, you can only send to verified numbers
2. Go to Twilio Console → Phone Numbers → Verified Caller IDs
3. Add and verify recipient numbers
4. Or upgrade to paid account

---

## 💰 Pricing Comparison (India)

### MSG91
- ✅ ₹0.15 - ₹0.20 per SMS
- ✅ Free 100 SMS for testing
- ✅ No monthly fees
- ✅ Pay as you go

### Twilio
- ❌ ~₹0.60 per SMS
- ✅ $15 free credit
- ✅ Very reliable
- ❌ More expensive

### Fast2SMS
- ✅ ₹0.10 - ₹0.15 per SMS
- ✅ Free credits on signup
- ✅ Simple pricing
- ⚠️ Limited features

**Recommendation for India:** Use **MSG91** ⭐

---

## 🔒 Security Best Practices

### 1. Never Commit `.env` File
```bash
# Add to .gitignore
.env
.env.local
.env.production
```

### 2. Use Different Keys for Dev/Prod
```env
# Development
VITE_MSG91_AUTH_KEY=dev_key_here

# Production (use different key)
VITE_MSG91_AUTH_KEY=prod_key_here
```

### 3. Rate Limiting
Add rate limiting to prevent abuse:
```javascript
// In cmPollService.js
const rateLimiter = {};

const checkRateLimit = (mobileNumber) => {
  const now = Date.now();
  const lastRequest = rateLimiter[mobileNumber] || 0;
  
  if (now - lastRequest < 60000) { // 1 minute
    throw new Error('Please wait before requesting another OTP');
  }
  
  rateLimiter[mobileNumber] = now;
};
```

### 4. Monitor Usage
- Check SMS service dashboard regularly
- Set up alerts for unusual activity
- Monitor costs

---

## 📊 Message Templates

### Basic OTP Message
```
Your TN Election Poll OTP is {OTP}. Valid for 10 minutes. Do not share this code.
```

### Branded Message
```
नमस्ते! Your TN Election Historical Poll OTP: {OTP}. Expires in 10 mins. Keep it confidential. -Team TN Elect
```

### Tamil Message
```
உங்கள் தமிழ்நாடு தேர்தல் கருத்துக்கணிப்பு OTP: {OTP}. 10 நிமிடங்களுக்கு செல்லுபடியாகும். யாருடனும் பகிர வேண்டாம்.
```

### Bilingual Message
```
TN Election Poll OTP: {OTP} (Valid 10 min)
தமிழ்நாடு தேர்தல் OTP: {OTP} (10 நிமிடம்)
```

---

## 🚀 Production Deployment

### Step 1: Choose SMS Provider
Recommended: **MSG91** for India

### Step 2: Set Production Variables
```env
# Production .env
VITE_SMS_SERVICE=msg91
VITE_MSG91_AUTH_KEY=production_key_here
VITE_MSG91_TEMPLATE_ID=approved_template_id
VITE_MSG91_SENDER_ID=TNELEC
```

### Step 3: Build Application
```bash
npm run build
```

### Step 4: Deploy
Upload `dist/` folder to your hosting

### Step 5: Set Environment Variables on Host
- Vercel: Settings → Environment Variables
- Netlify: Site Settings → Build & Deploy → Environment
- Custom Server: Use `.env.production`

---

## 📞 Support

### MSG91 Support
- 📧 Email: support@msg91.com
- 💬 Chat: Available on dashboard
- 📚 Docs: https://docs.msg91.com

### Twilio Support
- 📧 Email: help@twilio.com
- 💬 Chat: Console chat
- 📚 Docs: https://www.twilio.com/docs

### Fast2SMS Support
- 📧 Email: support@fast2sms.com
- 📚 Docs: https://docs.fast2sms.com

---

## ✅ Final Checklist

Before going live:

- [ ] SMS provider account created
- [ ] API credentials obtained
- [ ] Template created and approved (MSG91)
- [ ] Environment variables configured
- [ ] Tested with real mobile number
- [ ] OTP delivery confirmed
- [ ] Error handling tested
- [ ] Rate limiting implemented
- [ ] `.env` added to `.gitignore`
- [ ] Production keys separate from dev
- [ ] Monitoring set up
- [ ] Budget/credits allocated

---

## 🎉 You're All Set!

Your CM Poll now sends **real OTP** via SMS! 📱✅

**What happens now:**
1. User enters mobile number
2. Real SMS sent via your chosen provider
3. User receives OTP on their phone
4. User enters OTP to verify
5. Vote is recorded

**No more auto-fill or console OTP!** 🎊
