# 🔧 QUICK FIX - MSG91 Not Working

## ✅ FIXED!

**Problem:** Missing `VITE_SMS_SERVICE=msg91` in `.env` file

**Solution:** Added the line to your `.env` file

---

## 🚀 Next Steps:

### 1. Restart Development Server

**IMPORTANT:** You must restart the server for environment variables to load!

```bash
# Stop the current server (Press Ctrl+C in terminal)

# Then restart:
npm run dev
```

### 2. Test Again

1. Open browser: http://localhost:5173
2. Go to CM Poll section
3. Select a candidate
4. Enter your mobile: **8870120252**
5. Click "Send OTP"
6. **Check your phone for SMS!** 📱

---

## ✅ What Should Happen Now:

**Before (Console Mode):**
```
📱 OTP for 8870120252: 219655
⚠️ SMS_SERVICE is set to "console" - OTP not sent via SMS
```

**After (MSG91 Mode):**
- No warning message in console
- SMS sent to your phone
- You receive: "Your TN Election Poll OTP is XXXXXX. Valid for 10 minutes."

---

## 🐛 If Still Not Working:

### Check 1: Verify Environment Variable Loaded
Open browser console (F12) and type:
```javascript
console.log(import.meta.env.VITE_SMS_SERVICE);
```

**Should show:** `"msg91"`  
**If shows:** `undefined` or `"console"` → Server not restarted properly

### Check 2: Server Restarted?
- Make sure you stopped the old server (Ctrl+C)
- Started fresh with `npm run dev`
- Wait for "ready" message

### Check 3: MSG91 Template Approved?
1. Login to MSG91: https://msg91.com/
2. Go to SMS → Templates
3. Find template: `68f3b6362bd74b4c092a3112`
4. Status must be: **"Approved"** ✅

If not approved:
- Wait for approval (1-2 hours)
- Or use console mode temporarily

### Check 4: MSG91 Credits Available?
- Check MSG91 Dashboard
- Should have 100 free SMS credits
- Check Reports → SMS Reports for delivery status

---

## 📱 Your Configuration:

```env
VITE_SMS_SERVICE=msg91
VITE_MSG91_AUTH_KEY=474164AVYJbe5gHH68f3b57cP1
VITE_MSG91_TEMPLATE_ID=68f3b6362bd74b4c092a3112
VITE_MSG91_SENDER_ID=TNELEC
```

---

## ⚡ Quick Test Sequence:

```bash
# 1. Stop server
Ctrl+C

# 2. Restart server
npm run dev

# 3. Wait for "ready" message

# 4. Open browser console (F12) and verify:
console.log(import.meta.env.VITE_SMS_SERVICE);
# Should output: "msg91"

# 5. Test vote with your number
```

---

## 🎯 Expected Result:

After restarting server and testing:
1. ✅ No console warning about "console mode"
2. ✅ SMS received on your phone (8870120252)
3. ✅ OTP is 6 digits
4. ✅ Enter OTP and vote successfully

---

## 💡 Why This Happened:

Environment variables in Vite are loaded **only at startup**. When you:
1. Added `VITE_SMS_SERVICE=msg91` to `.env`
2. But **didn't restart** the server
3. Old server still using old environment (console mode)

**Solution:** Always restart server after changing `.env`!

---

## 📞 Still Having Issues?

1. **Check MSG91 Dashboard:**
   - Reports → SMS Reports
   - See if SMS was attempted
   - Check delivery status

2. **Check Browser Console:**
   - Any error messages?
   - Network tab for API failures?

3. **Try Console Mode First:**
   ```env
   VITE_SMS_SERVICE=console
   ```
   - Restart server
   - Test to verify voting flow works
   - Then switch back to msg91

---

## ✅ Checklist:

- [x] Added `VITE_SMS_SERVICE=msg91` to `.env`
- [ ] **Stopped old server** (Ctrl+C)
- [ ] **Restarted server** (npm run dev)
- [ ] **Tested** with your mobile number
- [ ] **Received SMS** on phone

---

**The fix is applied! Just restart your server and test again!** 🎉
