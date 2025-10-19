# ✅ MSG91 Setup Verification & Testing

## Your Current Configuration

Based on your `.env` file, you have:

```env
VITE_SMS_SERVICE=msg91
VITE_MSG91_AUTH_KEY=474164AVYJbe5gHH68f3b57cP1
VITE_MSG91_TEMPLATE_ID=68f3b6362bd74b4c092a3112
VITE_MSG91_SENDER_ID=TNELEC
```

---

## ✅ Step-by-Step Testing

### Step 1: Verify MSG91 Template is Approved

1. **Login to MSG91**: https://msg91.com/
2. **Go to**: SMS → Templates
3. **Find Template**: `68f3b6362bd74b4c092a3112`
4. **Check Status**: Must show "Approved" ✅

**If not approved:**
- Wait for approval (usually 1-2 hours)
- Cannot send SMS until approved
- You'll get error: "Template not approved"

---

### Step 2: Add MSG91 Config to `.env` File

Your `.env` file should have these lines at the end:

```env
# CM POLL SMS CONFIGURATION
VITE_SMS_SERVICE=msg91
VITE_MSG91_AUTH_KEY=474164AVYJbe5gHH68f3b57cP1
VITE_MSG91_TEMPLATE_ID=68f3b6362bd74b4c092a3112
VITE_MSG91_SENDER_ID=TNELEC
```

**⚠️ Important:**
- Make sure these lines are in `.env` file (not just `.env.example`)
- No spaces around `=` sign
- No quotes around values

---

### Step 3: Restart Development Server

```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run dev
```

**Why?** Environment variables are only loaded at startup.

---

### Step 4: Test with Your Mobile Number

1. **Open Browser**: http://localhost:5173
2. **Go to CM Poll** section on dashboard
3. **Select a candidate** (e.g., M.K. Stalin)
4. **Enter YOUR mobile number**: `98XXXXXXXX`
5. **Click "Send OTP"**

**Expected Results:**

✅ **Success:**
- You receive SMS on your phone within 5-10 seconds
- SMS says: "Your TN Election Poll OTP is XXXXXX. Valid for 10 minutes."
- Enter the 6-digit OTP
- Vote successfully recorded!

❌ **If Failed:**
- Check console (F12) for errors
- See troubleshooting section below

---

## 🐛 Troubleshooting

### Issue 1: "Template not approved"

**Error in console:**
```
MSG91 Error: Template not approved
```

**Solution:**
1. Check MSG91 Dashboard → Templates
2. Wait for template approval
3. Use a different approved template ID
4. Or use console mode temporarily:
   ```env
   VITE_SMS_SERVICE=console
   ```

---

### Issue 2: "MSG91 credentials not configured"

**Error in console:**
```
MSG91 credentials not configured
```

**Solution:**
1. Verify `.env` file exists in project root
2. Check variable names (must start with `VITE_`)
3. Restart server: `npm run dev`
4. Verify in browser console:
   ```javascript
   console.log(import.meta.env.VITE_SMS_SERVICE)
   // Should show: "msg91"
   ```

---

### Issue 3: SMS Not Received

**Possible Causes:**

**A. Wrong mobile number format**
- Must be 10 digits
- Must start with 6, 7, 8, or 9
- Example: `9876543210` ✅
- Example: `1234567890` ❌

**B. MSG91 account issue**
- Check MSG91 Dashboard → Credits
- Make sure you have credits (free 100 SMS)
- Check delivery reports in dashboard

**C. Network/API issue**
- Check browser console for errors
- Check Network tab (F12) for failed requests
- Try again after a minute

---

### Issue 4: OTP Still Shows in Console

**If you see:**
```
📱 OTP for 9876543210: 123456
⚠️ SMS_SERVICE is set to "console"
```

**Solution:**
Your `.env` is not properly configured. Check:
1. `.env` file exists (not just `.env.example`)
2. Has `VITE_SMS_SERVICE=msg91` line
3. Server restarted after changes

---

## 🧪 Quick Verification Commands

### Check .env file exists:
```bash
# Windows
dir .env

# Linux/Mac
ls -la .env
```

### Check MSG91 config in .env:
```bash
# Windows
type .env | findstr MSG91

# Linux/Mac
grep MSG91 .env
```

Expected output:
```
VITE_MSG91_AUTH_KEY=474164AVYJbe5gHH68f3b57cP1
VITE_MSG91_TEMPLATE_ID=68f3b6362bd74b4c092a3112
VITE_MSG91_SENDER_ID=TNELEC
```

---

## 📊 MSG91 Dashboard Check

After testing, verify in MSG91 Dashboard:

1. **Go to**: Reports → SMS Reports
2. **Check**: Recent messages
3. **You should see**:
   - Status: "Delivered" ✅
   - Mobile: Your number
   - Time: Just now

---

## ✅ Success Checklist

- [ ] `.env` file created in project root
- [ ] MSG91 credentials added to `.env`
- [ ] `VITE_SMS_SERVICE=msg91` set
- [ ] MSG91 template approved
- [ ] Server restarted after `.env` changes
- [ ] Tested with own mobile number
- [ ] SMS received successfully
- [ ] OTP worked and vote recorded

---

## 📱 Expected SMS Format

When you receive the SMS, it should look like:

```
Your TN Election Poll OTP is 123456. Valid for 10 minutes. Do not share.

- TNELEC
```

---

## 🎯 Next Steps After Success

Once SMS is working:

1. **Test Different Scenarios:**
   - Valid votes
   - Duplicate votes (should block)
   - Different candidates
   - Multiple users

2. **Monitor Usage:**
   - Check MSG91 dashboard for credits
   - Monitor delivery reports
   - Watch for failed messages

3. **Production Ready:**
   - Your poll is now fully functional!
   - Users will receive real SMS OTP
   - Ready to deploy!

---

## 💰 Cost Monitoring

**Your free credits:** 100 SMS

**Usage calculation:**
- Each vote = 1 SMS
- 100 votes = 100 SMS = Free!
- After that: ₹0.15-0.20 per SMS

**To add more credits:**
1. MSG91 Dashboard → Recharge
2. Choose plan
3. Add credits

---

## 🔐 Security Tips

1. **Never share** your AUTH_KEY publicly
2. **Don't commit** `.env` to git (already in `.gitignore`)
3. **Use different keys** for dev/production
4. **Monitor** for unusual activity in MSG91 dashboard
5. **Set alerts** in MSG91 for credit threshold

---

## 📞 Support

**If still having issues:**

1. **MSG91 Support:**
   - Email: support@msg91.com
   - Chat: Available in MSG91 dashboard
   - Phone: Check dashboard for contact

2. **Check Files:**
   - `SMS_INTEGRATION_GUIDE.md` - Detailed guide
   - `SMS_QUICK_SETUP.md` - Quick setup
   - Console logs in browser (F12)

3. **Common Fix:**
   - Stop server (Ctrl+C)
   - Restart: `npm run dev`
   - Clear browser cache (Ctrl+Shift+R)
   - Try again

---

## 🎉 Ready to Test!

**Test Command Sequence:**

```bash
# 1. Restart server
npm run dev

# 2. Open browser
# http://localhost:5173

# 3. Go to CM Poll section

# 4. Enter YOUR mobile: 98XXXXXXXX

# 5. Click "Send OTP"

# 6. Check your phone!
```

**You should receive SMS within 5-10 seconds!** 📱✨

---

**Good luck with testing! 🎊**
