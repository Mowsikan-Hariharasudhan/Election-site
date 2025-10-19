# 📝 MSG91 Template Creation Guide - Step by Step

## 🔴 Rejection Reason: "Auto Rejected"

**What this means:**
- DLT Template ID is required for India 🇮🇳
- Template was automatically rejected because DLT ID is missing/invalid
- This is mandatory as per TRAI regulations

---

## ✅ How to Fill the Template Form

Based on your screenshot, here's how to fill each field:

### 1️⃣ **Template Name** (Required)
```
TN Election OTP
```
**Or:**
```
Election Poll Verification
```

**Tips:**
- Keep it simple and descriptive
- No special characters
- Describes the purpose

---

### 2️⃣ **Select Sender ID** (Required)

**Option A: Use Default (Recommended for quick approval)** ⭐
```
MSGIND
```

**Option B: Use Your Custom (if approved)**
```
TNELEC
```

**Note:** If `TNELEC` is not in the dropdown, it's not approved yet. Use `MSGIND` for now.

**How to check available Sender IDs:**
- Click the dropdown
- See what options are available
- Choose one that's already there (pre-approved)

---

### 3️⃣ **DLT Template ID** (Required for India) ⚠️

**This is why your template was rejected!**

You need to register on DLT platform first and get a DLT Template ID.

#### Option A: Skip DLT for Now (Use Test Mode) ⭐ FASTEST

**Leave this field EMPTY** and use console mode for testing:
- Your app is already in console mode
- Works perfectly for testing
- No DLT needed
- Switch to real SMS after DLT registration

**When ready for production:**
- Complete DLT registration (see below)
- Come back and fill this field
- Resubmit template

---

#### Option B: Get DLT Template ID (For Production)

**Quick Method - Ask MSG91 to Help:**

1. **Call MSG91 Support:**
   ```
   Phone: +91 88188 88733
   ```

2. **Ask them:**
   > "I need help with DLT registration for OTP template.
   > Can MSG91 handle the DLT registration for me?
   > What's the process and cost?"

3. **They will:**
   - Handle DLT registration for you (usually ₹500-1000)
   - Give you Entity ID and DLT Template ID
   - Takes 2-3 business days

---

#### Option C: DIY DLT Registration (Detailed)

**Step 1: Choose Telecom Operator**

Pick one:
- **Airtel:** https://www.airtel.in/business/commercial-communication
- **Jio:** https://trueconnect.jio.com/
- **Vodafone Idea:** https://www.vilpower.in/
- **BSNL:** https://www.ucc-bsnl.co.in/

**Step 2: Register as Entity**

1. Go to operator's DLT portal
2. Click: Register/Sign Up
3. Provide:
   - Business name
   - PAN card
   - GST number (if applicable)
   - Contact details
4. Submit and wait for approval (1-2 days)
5. Get your **Entity ID** (19 digits, e.g., 1201234567890123456)

**Step 3: Register Template**

1. Login to DLT portal
2. Go to: Templates → Add New Template
3. Fill details:
   - **Category:** Transactional
   - **Content Type:** OTP
   - **Template Content:**
     ```
     Your OTP for TN Election Poll is {#var#}. Valid for 10 minutes.
     ```
   - **Principal Entity:** Your registered entity
   - **Telemarketer:** Same as entity (usually)

4. Submit for approval (1-2 days)
5. Get your **DLT Template ID** (19 digits, e.g., 1207168XXXXXX)

**Step 4: Use in MSG91**

Now you can fill the DLT Template ID field:
```
1207168XXXXXX  (your actual DLT Template ID)
```

---

### 4️⃣ **SMS Content** (Required)

**Important:** Use the format that matches your DLT registration or MSG91's variable format.

#### Format Option 1: MSG91 Variable (If NO DLT) ⭐
```
Your OTP for TN Election Poll is ##OTP##. Valid for 10 minutes.
```

**Why this format:**
- `##OTP##` is MSG91's variable format
- Double hash on both sides
- Simple and clear

---

#### Format Option 2: DLT Variable (If you have DLT)
```
Your OTP for TN Election Poll is {#var#}. Valid for 10 minutes.
```

**Why this format:**
- `{#var#}` is DLT standard format
- Must match EXACTLY with DLT registered template
- Any difference = rejection

---

#### Other Good Templates:

**Minimal:**
```
Your OTP is ##OTP##. Valid for 10 minutes.
```

**With Security:**
```
##OTP## is your OTP for TN Election Poll. Valid for 10 minutes. Do not share.
```

**Professional:**
```
Your verification code is ##OTP##. This OTP is valid for 10 minutes.
```

---

### 5️⃣ **Language**
```
English
```
(Already selected, keep it)

---

### 6️⃣ **Variables**

**Click: "+ Add Variable"**

Then define:
```
Variable Name: OTP
Variable Format: ##OTP##
```

**Or if using DLT format:**
```
Variable Name: var
Variable Format: {#var#}
```

**Note:** The form shows:
```
Variables: Should be defined as ##name##, ##number##, ##email## and so on
```

So for OTP, it should be: `##OTP##`

---

## 🎯 RECOMMENDED: Fill Form Like This (For Quick Testing)

### Without DLT (Use Console Mode):

```
Template Name: TN Election OTP Test
Sender ID: MSGIND (select from dropdown)
DLT Template ID: [LEAVE EMPTY]
SMS Content: Your OTP is ##OTP##. Valid for 10 minutes.
Language: English
Variable: Click "+ Add Variable", enter "OTP" with format ##OTP##
```

**Then:**
- Click: **Create**
- Template will still likely get rejected (no DLT)
- **BUT you can continue using console mode for testing!**

---

## 🚀 RECOMMENDED: Use Console Mode (Already Working!)

### Why This is Best for Now:

✅ **No DLT registration needed**  
✅ **No MSG91 approval waiting**  
✅ **Works immediately**  
✅ **Perfect for testing**  
✅ **Already enabled in your app**  

### How It Works:

Your `.env` already has:
```env
VITE_SMS_SERVICE=console
```

**Test now:**
```bash
npm start
```

1. Vote in CM Poll
2. Enter mobile: `8870120252`
3. OTP appears in browser console (F12)
4. Copy and paste OTP
5. Vote successfully! ✅

---

## 📅 For Production (Later):

### When You Want Real SMS:

**Option 1: Let MSG91 Handle DLT** ⭐ EASIEST
```
1. Call: +91 88188 88733
2. Ask: "Please handle DLT registration for me"
3. Pay: ₹500-1000 (one-time)
4. Wait: 2-3 business days
5. MSG91 gives you DLT IDs
6. Create template with DLT ID
7. Get approval
8. Switch .env to: VITE_SMS_SERVICE=msg91
```

**Option 2: DIY DLT Registration**
```
1. Register on Airtel/Jio/Vi/BSNL DLT portal
2. Get Entity ID (2-3 days)
3. Register template, get DLT Template ID (2-3 days)
4. Create MSG91 template with DLT ID
5. Wait for approval (1-2 days)
6. Switch .env to: VITE_SMS_SERVICE=msg91
```

**Total Time:** 5-7 days minimum

---

## ⚡ FASTEST Path Forward (Recommended)

### For Immediate Testing (TODAY):

**Do Nothing!**
- ✅ Console mode already works
- ✅ No need to fix MSG91 template now
- ✅ Test all functionality
- ✅ Develop and test your app

### When Ready for Production:

**Step 1: Call MSG91**
```
Phone: +91 88188 88733
Request: "Please handle DLT registration and template approval"
```

**Step 2: Wait 2-3 days**

**Step 3: Update .env**
```env
VITE_SMS_SERVICE=msg91
VITE_MSG91_TEMPLATE_ID=NEW_APPROVED_TEMPLATE_ID
```

**Step 4: Update Edge Function Secret**
```
Dashboard → Functions → send-otp → Secrets
Update: MSG91_TEMPLATE_ID=NEW_APPROVED_TEMPLATE_ID
```

**Step 5: Restart app**
```bash
npm start
```

**Step 6: Test - SMS works! 📱**

---

## 🎯 Summary & Action Plan

### Current Status:
❌ Template auto-rejected (DLT missing)  
✅ Console mode working perfectly  
🧪 Can test entire app functionality  

### Immediate Action (NOW):
✅ **Continue using console mode**  
✅ **No need to create template right now**  
✅ **Focus on developing/testing your app**  

### For Production (Later):
📞 **Call MSG91:** +91 88188 88733  
💰 **Pay for DLT service:** ~₹500-1000  
⏰ **Wait:** 2-3 business days  
🔄 **Switch to msg91 mode**  
📱 **SMS works!**  

---

## 🆕 If You Still Want to Create Template Now

### Fill the form like this:

| Field | Value |
|-------|-------|
| **Template Name** | `TN Election OTP Test` |
| **Sender ID** | `MSGIND` (select from dropdown) |
| **DLT Template ID** | Leave **EMPTY** (or enter if you have one) |
| **SMS Content** | `Your OTP is ##OTP##. Valid for 10 minutes.` |
| **Language** | `English` |
| **Variables** | Click "+ Add Variable": Name=`OTP`, Format=`##OTP##` |

**Click:** Create

**Expected:**
- Will likely get rejected again (no DLT)
- OR might get approved if they allow without DLT
- Either way, console mode works!

---

## 📞 Contact MSG91 Support

**For any help:**

```
Phone: +91 88188 88733
Email: support@msg91.com

Ask about:
- DLT registration service
- Express template approval
- Pre-approved templates
- Alternative solutions
```

---

## ✅ My Recommendation

**Don't create a new template right now.**

**Instead:**
1. ✅ Keep using console mode (already working)
2. ✅ Focus on testing and developing your app
3. ✅ When ready for production, call MSG91
4. ✅ Let them handle DLT (easiest path)
5. ✅ Switch to SMS after DLT approval

**Your app is fully functional with console mode!** 🎉

---

**Continue testing with console mode - it's perfect for development!**
