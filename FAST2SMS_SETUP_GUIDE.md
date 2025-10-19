# 🚀 Fast2SMS Integration - Complete Setup Guide

## ✅ Why Fast2SMS is Perfect for You

- ✅ **Indian service** - Made for India
- ✅ **50 free SMS** on signup (no credit card)
- ✅ **No phone verification** needed
- ✅ **Simple API** - One endpoint
- ✅ **Works immediately** for testing
- ✅ **Easy DLT process** for production
- ✅ **₹0.15/SMS** - Very affordable
- ✅ **Instant delivery** to any Indian number

---

## 📋 Step-by-Step Setup (10 Minutes)

### Step 1: Sign Up for Fast2SMS (3 minutes)

1. **Go to:** https://www.fast2sms.com/

2. **Click:** "Sign Up" or "Register"

3. **Fill Details:**
   - Name
   - Email
   - Mobile number
   - Password

4. **Verify:**
   - Verify your email (check inbox)
   - Verify your mobile (OTP will be sent)

5. **Login** to dashboard

---

### Step 2: Get API Key (2 minutes)

1. **After login, go to:**
   - Dashboard → Dev API → API Keys
   - OR: https://www.fast2sms.com/dashboard/dev-api

2. **Copy your API Key:**
   - Looks like: `xxxxxxxxxxxxxxxxxxxxxxxxxxx` (long string)
   - Keep it safe!

3. **Check free credits:**
   - Should show 50 SMS credits
   - Enough for testing!

---

### Step 3: Update Your .env File (1 minute)

Open your `.env` file and update:

```env
# =====================================================
# CM POLL SMS CONFIGURATION - FAST2SMS
# =====================================================
VITE_SMS_SERVICE=fast2sms

# Fast2SMS API Key (from Dashboard → Dev API)
VITE_FAST2SMS_API_KEY=YOUR_API_KEY_HERE

# Fast2SMS Route (use 'otp' for OTP messages)
VITE_FAST2SMS_ROUTE=otp

# Fast2SMS Sender ID (default: FSTSMS, or your approved DLT sender)
VITE_FAST2SMS_SENDER_ID=FSTSMS
```

**Replace:** `YOUR_API_KEY_HERE` with your actual API key from Fast2SMS dashboard

---

### Step 4: Create Fast2SMS Edge Function (2 minutes)

Create file: `supabase/functions/send-otp-fast2sms/index.ts`

```typescript
// Supabase Edge Function to Send OTP via Fast2SMS
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { mobileNumber, otpCode } = await req.json()

    if (!mobileNumber || !otpCode) {
      throw new Error('Mobile number and OTP are required')
    }

    // Get Fast2SMS credentials from environment
    const FAST2SMS_API_KEY = Deno.env.get('FAST2SMS_API_KEY')
    const FAST2SMS_ROUTE = Deno.env.get('FAST2SMS_ROUTE') || 'otp'
    const FAST2SMS_SENDER_ID = Deno.env.get('FAST2SMS_SENDER_ID') || 'FSTSMS'

    if (!FAST2SMS_API_KEY) {
      throw new Error('Fast2SMS API key not configured')
    }

    // Format mobile number (remove +91 if present)
    const cleanMobile = mobileNumber.replace(/^\+?91/, '')

    // Prepare message
    const message = `Your TN Election Poll OTP is ${otpCode}. Valid for 10 minutes. Do not share this code.`

    // Fast2SMS API URL
    const url = new URL('https://www.fast2sms.com/dev/bulkV2')
    url.searchParams.append('authorization', FAST2SMS_API_KEY)
    url.searchParams.append('route', FAST2SMS_ROUTE)
    url.searchParams.append('sender_id', FAST2SMS_SENDER_ID)
    url.searchParams.append('message', message)
    url.searchParams.append('language', 'english')
    url.searchParams.append('flash', '0')
    url.searchParams.append('numbers', cleanMobile)

    // Send SMS via Fast2SMS
    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'cache-control': 'no-cache'
      }
    })

    const result = await response.json()

    // Check response
    if (!result.return || result.return === false) {
      throw new Error(`Fast2SMS Error: ${result.message || 'Failed to send OTP'}`)
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'OTP sent successfully',
        data: result 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )

  } catch (error) {
    console.error('Fast2SMS Error:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    )
  }
})
```

---

### Step 5: Update cmPollService.js (2 minutes)

Update the `sendViaFast2SMS` function in `src/services/cmPollService.js`:

**Find this section:**
```javascript
/**
 * Fast2SMS Integration (Popular in India)
 */
const sendViaFast2SMS = async (mobileNumber, otpCode) => {
  // Placeholder - implement based on Fast2SMS API docs
  console.log('Fast2SMS integration needed');
  throw new Error('Fast2SMS not configured yet');
};
```

**Replace with:**
```javascript
/**
 * Fast2SMS Integration (Popular in India)
 * Uses Supabase Edge Function to avoid CORS
 */
const sendViaFast2SMS = async (mobileNumber, otpCode) => {
  try {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Supabase configuration missing');
    }

    // Call Supabase Edge Function
    const edgeFunctionUrl = `${supabaseUrl}/functions/v1/send-otp-fast2sms`;
    
    const response = await fetch(edgeFunctionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseKey}`
      },
      body: JSON.stringify({
        mobileNumber: mobileNumber,
        otpCode: otpCode
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to send OTP');
    }

    const result = await response.json();
    console.log('✅ Fast2SMS Response:', result);
    return result;

  } catch (error) {
    console.error('❌ Fast2SMS Error:', error);
    throw error;
  }
};
```

---

### Step 6: Deploy Edge Function

#### Option A: Via Supabase Dashboard (Easiest)

1. **Go to:** https://supabase.com/dashboard/project/yefssrrzhmasenuoduet/functions

2. **Click:** "Create a new function"

3. **Function Name:** `send-otp-fast2sms`

4. **Copy-paste the code** from Step 4 above

5. **Click:** "Deploy function"

6. **Add Secrets:**
   - Click on function → **Secrets** tab
   - Add:
     - `FAST2SMS_API_KEY` = `your_api_key_from_fast2sms`
     - `FAST2SMS_ROUTE` = `otp`
     - `FAST2SMS_SENDER_ID` = `FSTSMS`

---

#### Option B: Via CLI

```bash
# Make sure you're in project directory
cd "d:/Clofy Tech/Election Site/Tn_Elect_Historical"

# Deploy function
supabase functions deploy send-otp-fast2sms

# Set secrets
supabase secrets set FAST2SMS_API_KEY=your_api_key_here
supabase secrets set FAST2SMS_ROUTE=otp
supabase secrets set FAST2SMS_SENDER_ID=FSTSMS
```

---

### Step 7: Test! (1 minute)

```bash
# Restart your app
npm start
```

**Then:**
1. Go to CM Poll
2. Select a candidate
3. Enter mobile: `8870120252`
4. Click "Send OTP"
5. **Check your phone!** 📱
6. SMS should arrive in 5-10 seconds!

---

## 🧪 Testing Checklist

### Pre-Flight Check:
- [ ] Fast2SMS account created
- [ ] API key copied from dashboard
- [ ] Updated `.env` with API key
- [ ] Updated `cmPollService.js` code
- [ ] Created Edge Function file
- [ ] Deployed Edge Function
- [ ] Added secrets in Supabase
- [ ] Restarted dev server

### Test Flow:
- [ ] Open app
- [ ] Select candidate
- [ ] Enter mobile number
- [ ] Click "Send OTP"
- [ ] Check browser console (no errors)
- [ ] Check phone for SMS
- [ ] Enter OTP
- [ ] Vote successfully!

---

## 🐛 Troubleshooting

### Error: "Fast2SMS API key not configured"

**Solution:**
- Check Edge Function secrets are set
- Dashboard → Functions → send-otp-fast2sms → Secrets
- Add `FAST2SMS_API_KEY`

---

### Error: "Insufficient balance"

**Solution:**
- Check Fast2SMS dashboard → Wallet
- Should have 50 free SMS
- If 0, recharge wallet

---

### Error: "Invalid API Key"

**Solution:**
- Copy API key again from Fast2SMS dashboard
- Make sure no extra spaces
- Update in both .env and Edge Function secrets

---

### SMS not received

**Possible reasons:**
1. **Wrong mobile number format**
   - Should be 10 digits: `8870120252`
   - NOT: `+918870120252` or `918870120252`

2. **Network delay**
   - Wait 30 seconds
   - Check spam/blocked messages

3. **DND (Do Not Disturb) enabled**
   - Some networks block promotional SMS
   - Use `route=otp` (already set) for transactional

4. **Check Fast2SMS logs**
   - Dashboard → Reports → SMS Reports
   - See delivery status

---

## 📊 Fast2SMS API Response

### Success Response:
```json
{
  "return": true,
  "request_id": "xyz123",
  "message": ["SMS sent successfully"]
}
```

### Error Response:
```json
{
  "return": false,
  "message": "Insufficient balance"
}
```

---

## 💰 Pricing & Credits

### Free Credits:
- **50 SMS** on signup
- Perfect for testing!

### Paid Plans:
- **₹0.15/SMS** - Transactional (OTP)
- **₹0.10/SMS** - Promotional
- Minimum recharge: ₹50 (333 SMS)

### Recommended for Testing:
- Use 50 free SMS for development
- Recharge ₹100 for beta testing (666 SMS)
- Scale up for production

---

## 🇮🇳 DLT Registration (For Production)

Fast2SMS makes DLT easier than MSG91:

### When Needed:
- ✅ Free SMS work **without DLT**
- ✅ For production/bulk SMS, DLT required
- ✅ Fast2SMS helps with DLT registration

### How to Register:

1. **Go to Fast2SMS Dashboard:**
   - DLT → Register

2. **Fill Business Details:**
   - Company name
   - PAN card
   - GST (optional)

3. **Fast2SMS Handles It:**
   - They submit to telecom operator
   - Takes 2-3 business days
   - Get Entity ID and Template ID

4. **Update Configuration:**
   - Use DLT sender ID
   - All set for production!

---

## 📱 Test Numbers

### Your Number:
```
8870120252
```

### Other Test Numbers (if you have multiple):
```
Just use real Indian mobile numbers
Fast2SMS works with any 10-digit number!
```

---

## ✅ Success Indicators

After setup, you should see:

**In Browser Console:**
```
✅ Fast2SMS Response: { return: true, ... }
```

**On Phone:**
```
📱 SMS from FSTSMS:
"Your TN Election Poll OTP is 123456. Valid for 10 minutes. Do not share this code."
```

**In Fast2SMS Dashboard:**
```
Reports → SMS Reports → Status: Success
```

---

## 🎯 Quick Reference

### Fast2SMS Dashboard URLs:

| Feature | URL |
|---------|-----|
| **API Keys** | https://www.fast2sms.com/dashboard/dev-api |
| **SMS Reports** | https://www.fast2sms.com/dashboard/sms-report |
| **Wallet** | https://www.fast2sms.com/dashboard/wallet |
| **DLT** | https://www.fast2sms.com/dashboard/dlt |
| **Documentation** | https://docs.fast2sms.com/ |

---

## 🔧 Configuration Summary

### .env File:
```env
VITE_SMS_SERVICE=fast2sms
VITE_FAST2SMS_API_KEY=your_api_key_here
VITE_FAST2SMS_ROUTE=otp
VITE_FAST2SMS_SENDER_ID=FSTSMS
```

### Edge Function Secrets:
```
FAST2SMS_API_KEY=your_api_key_here
FAST2SMS_ROUTE=otp
FAST2SMS_SENDER_ID=FSTSMS
```

---

## 🎉 After Successful Setup

Your CM Poll will:
- ✅ Send real SMS to any Indian mobile
- ✅ OTP arrives in 5-10 seconds
- ✅ No phone verification needed
- ✅ 50 free SMS for testing
- ✅ Professional SMS delivery
- ✅ Ready for production (after DLT)

---

## 📞 Fast2SMS Support

**If you need help:**

- **Email:** support@fast2sms.com
- **Dashboard:** Help/Support section
- **Documentation:** https://docs.fast2sms.com/
- **WhatsApp:** Available in dashboard

---

**Ready to set up Fast2SMS? I'll help you with each step!** 🚀
