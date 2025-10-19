# 🚀 Quick SMS Setup - Real OTP

## What Changed?

✅ **Removed**: Auto-fill OTP (no more automatic OTP entry)  
✅ **Added**: Real SMS integration with multiple providers  
✅ **Updated**: Service now sends actual SMS to mobile numbers  

---

## ⚡ Quick Start (5 minutes)

### Step 1: Choose Your SMS Provider

**For India (Recommended):** MSG91 ⭐  
**For International:** Twilio  
**For Testing:** Console mode (default)

---

### Step 2: Testing Mode (No Setup Required)

If you just want to test without SMS service:

1. **Create `.env` file** in project root:
   ```env
   VITE_SMS_SERVICE=console
   ```

2. **Restart server:**
   ```bash
   npm run dev
   ```

3. **Test voting:**
   - Enter mobile number
   - Check **browser console** (F12) for OTP
   - Enter OTP manually
   - Vote!

✅ This is the **default mode** - OTP will show in console

---

### Step 3: Real SMS with MSG91 (Recommended)

#### A. Sign Up (2 minutes)
1. Go to: https://msg91.com/
2. Sign up with email
3. Verify your email
4. **Free 100 SMS** for testing! 🎉

#### B. Create OTP Template (3 minutes)
1. Login to MSG91 Dashboard
2. Go to: **SMS** → **Templates** → **Add Template**
3. Fill in:
   - **Template Name:** TN Election Poll OTP
   - **Content:** 
     ```
     Your TN Election Poll OTP is ##OTP##. Valid for 10 minutes. Do not share.
     ```
   - **DLT Template Type:** Transactional
4. Click **Submit**
5. Wait for approval (usually 1-2 hours)
6. **Copy Template ID** (looks like: `6461c8557f96c03ad46exxxx`)

#### C. Get API Key (1 minute)
1. Go to: **Settings** → **API Keys**
2. **Copy your Auth Key** (looks like: `387456AFDlfhs83hfHD832`)

#### D. Configure (1 minute)
1. **Copy the example file:**
   ```bash
   copy .env.example .env
   ```
   Or manually create `.env` file

2. **Add your credentials:**
   ```env
   VITE_SMS_SERVICE=msg91
   VITE_MSG91_AUTH_KEY=your_auth_key_here
   VITE_MSG91_TEMPLATE_ID=your_template_id_here
   VITE_MSG91_SENDER_ID=TNELEC
   ```

3. **Replace with actual values:**
   ```env
   VITE_SMS_SERVICE=msg91
   VITE_MSG91_AUTH_KEY=387456AFDlfhs83hfHD832
   VITE_MSG91_TEMPLATE_ID=6461c8557f96c03ad46exxxx
   VITE_MSG91_SENDER_ID=TNELEC
   ```

#### E. Test! (1 minute)
1. **Restart server:**
   ```bash
   npm run dev
   ```

2. **Test with YOUR mobile number:**
   - Go to CM Poll
   - Enter your mobile: `98XXXXXXXX`
   - Click "Send OTP"
   - Check your phone - **SMS received!** 📱
   - Enter OTP
   - Vote!

✅ **Done!** You're now sending real SMS! 🎊

---

## 📋 What You Need to Do Now

### Option 1: Just Testing (Easiest)
✅ Nothing! Console mode is default  
✅ OTP shows in browser console  
✅ Perfect for development  

### Option 2: Real SMS (5 minutes)
1. ✅ Sign up for MSG91 (free)
2. ✅ Create OTP template
3. ✅ Get API key
4. ✅ Create `.env` file
5. ✅ Add credentials
6. ✅ Restart server
7. ✅ Test with your phone

---

## 🔧 Your `.env` File

### For Testing (Default):
```env
VITE_SMS_SERVICE=console
```

### For Real SMS (MSG91):
```env
VITE_SMS_SERVICE=msg91
VITE_MSG91_AUTH_KEY=your_auth_key
VITE_MSG91_TEMPLATE_ID=your_template_id
VITE_MSG91_SENDER_ID=TNELEC
```

**Important:**
- ⚠️ Never commit `.env` to git (already in `.gitignore`)
- ⚠️ Restart server after changing `.env`
- ⚠️ Variables must start with `VITE_`

---

## 🧪 Testing Checklist

After setup, test these scenarios:

### Test 1: Valid Mobile Number
- ✅ Enter: `9876543210`
- ✅ SMS received (or console log in console mode)
- ✅ OTP is 6 digits
- ✅ OTP works when entered
- ✅ Vote recorded

### Test 2: Invalid Mobile Number
- ✅ Enter: `1234567890`
- ✅ Error: "Invalid mobile number format"

### Test 3: Duplicate Vote
- ✅ Vote once successfully
- ✅ Try voting again with same number
- ✅ Error: "This number has already voted"

---

## 📊 SMS Costs (India)

### MSG91 (Recommended)
- ₹0.15 - ₹0.20 per SMS
- 100 free SMS for testing
- No monthly fees
- **Cost for 1000 votes:** ₹150-200

### Twilio
- ~₹0.60 per SMS
- $15 free credit (~₹1200)
- Very reliable
- **Cost for 1000 votes:** ₹600

**Recommendation:** MSG91 for India ⭐

---

## 🐛 Troubleshooting

### Issue: SMS Not Received

**Check 1:** Environment variables set?
```bash
# Restart server after setting .env
npm run dev
```

**Check 2:** In console mode?
```env
VITE_SMS_SERVICE=console  # OTP in browser console only
```

**Check 3:** MSG91 template approved?
- Check MSG91 dashboard
- Template must be approved first

**Check 4:** Correct mobile number?
- Must be 10 digits
- Must start with 6, 7, 8, or 9

### Issue: "Credentials not configured"

**Solution:**
1. Check `.env` file exists in project root
2. Verify variable names (must start with `VITE_`)
3. Restart dev server
4. Check for typos in variable names

### Issue: OTP Still Shows in Console

**Check:** What's in your `.env`?
```env
VITE_SMS_SERVICE=console  # This logs to console
VITE_SMS_SERVICE=msg91    # This sends real SMS
```

---

## 📚 Documentation

- **Full SMS Guide:** `SMS_INTEGRATION_GUIDE.md`
- **Environment Template:** `.env.example`
- **Code Changes:** `src/services/cmPollService.js`

---

## ✅ Success!

Now your CM Poll sends **real OTP via SMS**! 📱✨

**What happens:**
1. User enters mobile number
2. **Real SMS sent** to their phone
3. User receives OTP
4. User enters OTP
5. Vote recorded

**No auto-fill, no static OTP, all real!** 🎉

---

## 🎯 Quick Commands

```bash
# Start development server
npm run dev

# Check environment variables (Windows)
type .env

# Check environment variables (Linux/Mac)
cat .env

# Test with your own number
# 1. Go to http://localhost:5173
# 2. Scroll to CM Poll
# 3. Enter YOUR mobile number
# 4. Check your phone for SMS!
```

---

## 💡 Pro Tips

1. **Testing:** Use console mode during development
2. **Production:** Use MSG91 or Twilio
3. **Monitoring:** Check MSG91 dashboard for delivery reports
4. **Budget:** Start with 100 free SMS, buy more when needed
5. **Security:** Never commit `.env` file to git

---

**Need Help?**
- Read: `SMS_INTEGRATION_GUIDE.md` for detailed setup
- Check: `.env.example` for configuration reference
- MSG91 Support: support@msg91.com

**Happy Polling!** 🗳️🎊
