# 🚀 Deploy Supabase Edge Function for SMS

## Why Do We Need This?

**CORS Error Problem:**
- ❌ Cannot call MSG91 API directly from browser
- ❌ Browser security blocks cross-origin requests
- ❌ API keys would be exposed in frontend code

**Solution:**
- ✅ Use Supabase Edge Function (server-side)
- ✅ API keys stored securely on server
- ✅ No CORS issues
- ✅ Secure and scalable

---

## 🎯 Two Options to Deploy

### Option 1: Deploy via Supabase CLI (Recommended) ⭐
### Option 2: Deploy via Supabase Dashboard

---

## Option 1: Deploy via Supabase CLI (5 minutes)

### Step 1: Install Supabase CLI

**Windows:**
```bash
npm install -g supabase
```

**Or use Scoop:**
```bash
scoop bucket add supabase https://github.com/supabase/scoop-bucket.git
scoop install supabase
```

**Verify installation:**
```bash
supabase --version
```

---

### Step 2: Login to Supabase

```bash
supabase login
```

This will open your browser to authenticate.

---

### Step 3: Link Your Project

```bash
supabase link --project-ref yefssrrzhmasenuoduet
```

You'll be asked for your database password (from Supabase dashboard).

---

### Step 4: Deploy the Edge Function

```bash
cd "d:/Clofy Tech/Election Site/Tn_Elect_Historical"
supabase functions deploy send-otp
```

---

### Step 5: Set Environment Variables (Secrets)

```bash
supabase secrets set MSG91_AUTH_KEY=474164AVYJbe5gHH68f3b57cP1
supabase secrets set MSG91_TEMPLATE_ID=68f3b6362bd74b4c092a3112
supabase secrets set MSG91_SENDER_ID=TNELEC
```

---

### Step 6: Test the Function

```bash
curl -i --location --request POST 'https://yefssrrzhmasenuoduet.supabase.co/functions/v1/send-otp' \
  --header 'Authorization: Bearer YOUR_ANON_KEY' \
  --header 'Content-Type: application/json' \
  --data '{"mobileNumber":"8870120252","otpCode":"123456"}'
```

Replace `YOUR_ANON_KEY` with your Supabase anon key.

---

## Option 2: Deploy via Supabase Dashboard (Manual)

### Step 1: Open Supabase Dashboard

1. Go to: https://supabase.com/dashboard
2. Select your project: `yefssrrzhmasenuoduet`
3. Go to: **Edge Functions** (in left sidebar)

---

### Step 2: Create New Function

1. Click: **Create a new function**
2. Name: `send-otp`
3. Click: **Create function**

---

### Step 3: Copy Function Code

1. Open file: `supabase/functions/send-otp/index.ts`
2. **Copy all content**
3. **Paste** into the code editor in Supabase Dashboard
4. Click: **Deploy function**

---

### Step 4: Set Secrets

1. In Edge Functions page, click: **send-otp**
2. Go to: **Secrets** tab
3. Add these secrets:
   - `MSG91_AUTH_KEY` = `474164AVYJbe5gHH68f3b57cP1`
   - `MSG91_TEMPLATE_ID` = `68f3b6362bd74b4c092a3112`
   - `MSG91_SENDER_ID` = `TNELEC`
4. Click: **Save**

---

### Step 5: Test the Function

1. In Edge Functions page, click: **send-otp**
2. Go to: **Invocations** tab
3. Click: **Test**
4. Use this test payload:
   ```json
   {
     "mobileNumber": "8870120252",
     "otpCode": "123456"
   }
   ```
5. Click: **Send request**
6. Check your phone for SMS!

---

## ✅ Verify Deployment

After deploying, verify the function:

### Check Function URL

Your function URL should be:
```
https://yefssrrzhmasenuoduet.supabase.co/functions/v1/send-otp
```

### Test with cURL

```bash
curl -X POST https://yefssrrzhmasenuoduet.supabase.co/functions/v1/send-otp \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SUPABASE_ANON_KEY" \
  -d '{"mobileNumber":"8870120252","otpCode":"123456"}'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "OTP sent successfully",
  "data": { ... }
}
```

---

## 🧪 Test in Your App

### Step 1: Update .env (Already Done)

Your `.env` should have:
```env
VITE_SMS_SERVICE=msg91
VITE_SUPABASE_URL=https://yefssrrzhmasenuoduet.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

### Step 2: Restart Server

```bash
npm run dev
```

### Step 3: Test Voting

1. Go to CM Poll
2. Select candidate
3. Enter mobile: `8870120252`
4. Click "Send OTP"
5. **Check your phone for SMS!** 📱

---

## 🐛 Troubleshooting

### Issue 1: "Function not found"

**Error:** 404 Not Found

**Solution:**
- Verify function is deployed
- Check function name is exactly `send-otp`
- Check URL is correct

### Issue 2: "Authorization required"

**Error:** 401 Unauthorized

**Solution:**
- Make sure anon key is correct in `.env`
- Check `VITE_SUPABASE_ANON_KEY` is set

### Issue 3: "MSG91 credentials not configured"

**Error:** In function logs

**Solution:**
- Set secrets via CLI or dashboard
- Verify secret names match exactly
- Redeploy function after setting secrets

### Issue 4: Function logs show errors

**Check Logs:**
1. Supabase Dashboard → Edge Functions
2. Click: `send-otp`
3. Go to: **Logs** tab
4. See recent invocations and errors

---

## 📊 Monitor Function Usage

### View Invocations

1. Supabase Dashboard → Edge Functions
2. Click: `send-otp`
3. Go to: **Invocations** tab
4. See:
   - Request count
   - Success/failure rate
   - Response times
   - Error logs

### View Logs

1. Go to: **Logs** tab
2. Filter by:
   - Time range
   - Status (success/error)
   - Search text

---

## 💰 Pricing

**Supabase Edge Functions:**
- ✅ First 500,000 invocations/month: **FREE**
- ✅ Then: $2 per million invocations
- ✅ More than enough for your poll!

**MSG91 SMS:**
- ₹0.15 per SMS
- 100 free SMS for testing

---

## 🔐 Security Best Practices

1. **Never expose secrets:**
   - Don't put MSG91 keys in frontend
   - Use Edge Function to hide keys
   - Keys stored securely in Supabase

2. **Use environment variables:**
   - Set via `supabase secrets set`
   - Or via Dashboard → Secrets
   - Never hardcode in code

3. **Monitor usage:**
   - Check Edge Function logs
   - Monitor MSG91 dashboard
   - Set up alerts for unusual activity

---

## 📚 Additional Resources

- **Supabase CLI Docs:** https://supabase.com/docs/guides/cli
- **Edge Functions Guide:** https://supabase.com/docs/guides/functions
- **MSG91 API Docs:** https://docs.msg91.com/

---

## ✅ Deployment Checklist

- [ ] Supabase CLI installed (or use dashboard)
- [ ] Linked to project
- [ ] Edge function deployed
- [ ] Secrets set (MSG91 credentials)
- [ ] Function tested
- [ ] Frontend updated (already done)
- [ ] Server restarted
- [ ] Tested with real mobile number
- [ ] SMS received successfully

---

## 🎉 After Deployment

Once deployed, your app will:
1. ✅ No more CORS errors
2. ✅ Send real SMS via MSG91
3. ✅ API keys hidden and secure
4. ✅ Scalable and reliable
5. ✅ Ready for production!

---

## Quick Commands Reference

```bash
# Install CLI
npm install -g supabase

# Login
supabase login

# Link project
supabase link --project-ref yefssrrzhmasenuoduet

# Deploy function
supabase functions deploy send-otp

# Set secrets
supabase secrets set MSG91_AUTH_KEY=your_key
supabase secrets set MSG91_TEMPLATE_ID=your_template
supabase secrets set MSG91_SENDER_ID=TNELEC

# View logs
supabase functions logs send-otp

# Test function
supabase functions serve send-otp
```

---

**Deploy the function and start sending real SMS!** 🚀📱
