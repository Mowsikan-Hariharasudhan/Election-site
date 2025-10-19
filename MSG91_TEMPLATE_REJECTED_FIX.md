# 🔴 MSG91 Template REJECTED - How to Fix & Resubmit

## 📋 Current Status

Your template has been **REJECTED** by MSG91:

```
Template: Election
Template ID: 68f3b6362bd74b4c092a3112
Status: ❌ Rejected by MSG91 (v1.0 & v1.1)
Content: "Your TN Election Poll OTP is ##OTP##. Valid for 10 minutes."
```

---

## 🔍 Why Was It Rejected?

MSG91 rejects templates for specific reasons. You need to check the rejection details in your dashboard.

### Common Rejection Reasons:

1. **❌ DLT Registration Required** (Most Common in India)
   - India requires DLT/TRAI registration for all SMS
   - You need a DLT Template ID
   - Must register with your telecom operator first

2. **❌ Sender ID Not Approved**
   - `TNELEC` might not be approved
   - Requires separate sender ID approval

3. **❌ Template Format Issues**
   - Variable format wrong
   - Missing required text
   - Too short/too long

4. **❌ Content Policy Violation**
   - Promotional content in transactional template
   - Restricted keywords
   - Misleading content

5. **❌ Entity ID Missing**
   - India requires Entity ID registration
   - Must be linked to DLT

---

## 🔍 Step 1: Check Rejection Reason

### View Rejection Details:

1. **Go to MSG91 Dashboard:**
   - https://control.msg91.com/

2. **Open Your Template:**
   - SMS → Flows/Templates
   - Click on "Election" template

3. **Look for Rejection Reason:**
   - Should show why it was rejected
   - Take a screenshot and share if needed

4. **Common Places to Find Reason:**
   - Red badge tooltip (hover over "Rejected")
   - Email from MSG91
   - Notification in dashboard
   - Template details page

---

## ✅ Step 2: Fix Based on Rejection Reason

### Fix Option 1: DLT Registration Required (India)

**If rejection says: "DLT Template ID Required" or "Register with DLT"**

#### What is DLT?
- DLT = Distributed Ledger Technology
- Required by TRAI (Telecom Regulatory Authority of India)
- All commercial SMS in India need DLT registration

#### How to Register:

1. **Choose Your Telecom Operator:**
   - Airtel: https://www.airtel.in/business/commercial-communication
   - Jio: https://trueconnect.jio.com/
   - Vodafone Idea: https://www.vilpower.in/
   - BSNL: https://www.ucc-bsnl.co.in/

2. **Register as Entity:**
   - Create account on operator's DLT portal
   - Provide business details (PAN, GST, etc.)
   - Get Entity ID (e.g., 1201234567890123456)

3. **Register Template:**
   - In DLT portal, create content template
   - Content: "Your TN Election Poll OTP is {#var#}. Valid for 10 minutes."
   - Category: Transactional
   - Get DLT Template ID (e.g., 1207168XXXXXX)

4. **Add to MSG91:**
   - Go back to MSG91
   - Edit your template
   - Add DLT Template ID
   - Add Entity ID
   - Resubmit

**Timeline:** DLT registration takes 2-3 days

---

### Fix Option 2: Sender ID Not Approved

**If rejection says: "Sender ID not approved" or "Invalid Sender ID"**

#### Solution A: Use Pre-Approved Sender ID

MSG91 provides default sender IDs:
- `MSGIND` (default)
- `SMSMSG` (alternative)

**Change in your template:**
1. Edit template in MSG91
2. Change Sender ID from `TNELEC` to `MSGIND`
3. Resubmit

**Update in your code:**
```env
# In .env file:
VITE_MSG91_SENDER_ID=MSGIND
```

**Update Edge Function secret:**
- Dashboard → Functions → send-otp → Secrets
- Update: `MSG91_SENDER_ID=MSGIND`

---

#### Solution B: Request Sender ID Approval

**To get `TNELEC` approved:**

1. **Go to MSG91 Dashboard:**
   - Settings → Sender IDs

2. **Request New Sender ID:**
   - Click: Add New Sender ID
   - Enter: `TNELEC`
   - Purpose: Transactional OTP
   - Upload documents (if required)

3. **Wait for Approval:**
   - Takes 1-3 days
   - Once approved, resubmit template

---

### Fix Option 3: Template Format Issues

**If rejection says: "Invalid format" or "Variable error"**

#### Correct Template Format:

```
Your TN Election Poll OTP is ##OTP##. Valid for 10 minutes. Do not share this code.
```

**Key Points:**
- ✅ Variable: `##OTP##` (double hash on both sides)
- ✅ OR: `{#var#}` (DLT format)
- ✅ Length: 25-160 characters
- ✅ Clear purpose mentioned
- ✅ Security note added

#### Alternative Templates:

**Option 1 (Simpler):**
```
Your OTP is ##OTP##. Valid for 10 minutes.
```

**Option 2 (More Detailed):**
```
##OTP## is your one-time password for TN Election Poll. Valid for 10 minutes. Do not share with anyone.
```

**Option 3 (DLT Format):**
```
Your OTP for TN Election Poll is {#var#}. Valid for 10 minutes.
```

---

### Fix Option 4: Content Policy Violation

**If rejection says: "Policy violation" or "Prohibited content"**

**Remove/Avoid:**
- ❌ Promotional words: "Free", "Win", "Prize", "Offer"
- ❌ URLs or links
- ❌ Phone numbers
- ❌ Special characters (except ##OTP##)
- ❌ ALL CAPS text
- ❌ Emojis

**Use Instead:**
- ✅ Simple, clear language
- ✅ Professional tone
- ✅ Transactional purpose
- ✅ Standard OTP format

---

## 🔄 Step 3: Resubmit Template

### Method A: Edit Existing Template

1. **Go to MSG91:**
   - SMS → Flows/Templates

2. **Click: "+ Add Version"**
   - This creates v1.2

3. **Make Your Changes:**
   - Fix based on rejection reason
   - Update content
   - Add DLT IDs if required
   - Change sender ID if needed

4. **Submit for Approval:**
   - Click: Save & Submit
   - Wait for approval (2-24 hours)

---

### Method B: Create New Template

If editing doesn't work, create fresh template:

1. **Go to MSG91:**
   - SMS → Create New Flow

2. **Template Details:**
   - Name: `TN Election OTP v2`
   - Type: Flow
   - Category: Transactional

3. **Add SMS Node:**
   - Content: (Use one of the formats above)
   - Sender ID: `MSGIND` (or approved ID)
   - Variable: `##OTP##`

4. **If India - Add DLT:**
   - Entity ID: (from DLT registration)
   - DLT Template ID: (from DLT registration)

5. **Submit for Approval**

6. **Get New Template ID:**
   - After creation, note the new Flow ID
   - Update in your code

---

## 🇮🇳 Special Instructions for India (DLT Required)

### Quick DLT Registration Guide:

#### Option A: Via MSG91 DLT Service (Easiest)

MSG91 offers DLT registration service:

1. **Contact MSG91:**
   - Phone: +91 88188 88733
   - Email: support@msg91.com
   - Ask: "I need DLT registration for OTP template"

2. **Provide:**
   - Business name
   - PAN card
   - GST number (if applicable)
   - Template content

3. **Timeline:**
   - 2-3 business days
   - MSG91 handles registration

4. **Cost:**
   - Usually ₹500-1000 one-time
   - Check with MSG91

---

#### Option B: DIY DLT Registration

1. **Choose Operator:**
   - Airtel, Jio, Vodafone Idea, or BSNL

2. **Register Entity:**
   - Go to operator's DLT portal
   - Create account with business details
   - Get Entity ID

3. **Register Template:**
   - Add content template in DLT portal
   - Match exactly with MSG91 template
   - Get DLT Template ID

4. **Link to MSG91:**
   - Add IDs in MSG91 template
   - Resubmit

---

## ⚡ FASTEST Solution (For Testing NOW)

### Option 1: Use Default MSG91 Template

MSG91 might have pre-approved OTP templates:

1. **Check MSG91 Dashboard:**
   - SMS → Templates
   - Look for: Pre-approved or Sample templates
   - Filter by: OTP or Transactional

2. **If Found:**
   - Note the Template ID
   - Use that instead of creating new

3. **Update Your Code:**
   ```env
   # In .env:
   VITE_MSG91_TEMPLATE_ID=NEW_APPROVED_TEMPLATE_ID
   ```
   
   - Edge Function Secrets: Update `MSG91_TEMPLATE_ID`

---

### Option 2: Continue with Console Mode

**For immediate testing (while fixing MSG91):**

Your `.env` is already set to console mode:
```env
VITE_SMS_SERVICE=console
```

**Keep testing with console logging until:**
- ✅ Template is fixed and approved
- ✅ DLT registration complete (if required)
- ✅ Then switch back to `msg91`

---

## 📞 Get Help from MSG91

### Call MSG91 Support (Recommended)

**Phone:** +91 88188 88733

**What to ask:**
> "Hi, my template was rejected. 
> Template ID: 68f3b6362bd74b4c092a3112
> Can you tell me the rejection reason and how to fix it?
> 
> Do I need DLT registration?
> Which sender ID should I use?
> Can you help expedite approval?"

**They will:**
- ✅ Tell you exact rejection reason
- ✅ Guide you on DLT (if required)
- ✅ Suggest approved sender IDs
- ✅ Help with resubmission

---

## 📋 Action Checklist

**Do these in order:**

### Immediate (Today):
- [ ] Call MSG91: +91 88188 88733
- [ ] Ask for rejection reason
- [ ] Ask if DLT required
- [ ] Ask for pre-approved template IDs (if any)
- [ ] Continue using console mode for testing

### If DLT NOT Required:
- [ ] Fix template based on reason
- [ ] Change sender ID to `MSGIND`
- [ ] Resubmit for approval
- [ ] Wait 2-24 hours
- [ ] Switch to `msg91` mode

### If DLT Required:
- [ ] Ask MSG91 to handle DLT (easiest)
- [ ] OR register yourself (2-3 days)
- [ ] Add Entity ID and DLT Template ID
- [ ] Resubmit template
- [ ] Continue with console mode meanwhile

---

## 🎯 Recommended Approach

### For Quick Testing:
✅ **Keep using console mode** - Already working!
```env
VITE_SMS_SERVICE=console
```

### For Production:
1. **Call MSG91 today:** +91 88188 88733
2. **Ask them to handle DLT** (if required)
3. **Use their pre-approved template** (if available)
4. **OR wait for your template approval** after fixes

---

## 📝 Template Samples (Pre-Approved Format)

Try these formats when resubmitting:

### Sample 1 (Minimal):
```
##OTP## is your OTP. Valid for 10 minutes.
```

### Sample 2 (Standard):
```
Your OTP is ##OTP##. Valid for 10 minutes. Do not share.
```

### Sample 3 (Detailed):
```
##OTP## is your one-time password for TN Election Poll. Valid for 10 minutes.
```

### Sample 4 (DLT Format):
```
Your OTP for verification is {#var#}. Valid for 10 minutes.
```

---

## ✅ Summary

### Current Situation:
❌ Template **REJECTED** by MSG91  
🔴 Both v1.0 and v1.1 versions rejected  
❓ Need to find rejection reason  

### Immediate Action:
📞 **Call MSG91:** +91 88188 88733  
💬 **Ask:** "Why was template rejected? How to fix?"  

### Meanwhile:
✅ **Console mode works** - Keep testing  
⏳ **Wait for guidance** from MSG91  
🔄 **Resubmit** after fixing  

### After Approval:
```env
VITE_SMS_SERVICE=msg91
```
📱 **SMS will work!**

---

**Call MSG91 support NOW to get specific guidance!**  
**Phone: +91 88188 88733**
