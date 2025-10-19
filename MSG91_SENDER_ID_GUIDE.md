# 📝 Add Sender ID - Quick Guide

## 🎯 What You're Seeing

The "Add Sender ID Details" popup appeared because you don't have any approved Sender IDs in your MSG91 account yet.

**Sender ID** = The name that appears when SMS is received (like "MSGIND", "TNELEC", etc.)

---

## ⚡ RECOMMENDED: Cancel This and Use Default Sender ID

### Option 1: Use MSG91's Default Sender ID ⭐ FASTEST

**Instead of creating a new Sender ID:**

1. **Click: "Cancel"** on this popup

2. **Go back** and check if dropdown has default options:
   - Look for: `MSGIND`
   - Or: `SMSMSG`
   - These are MSG91's pre-approved sender IDs

3. **If you see default IDs:**
   - Select `MSGIND` from dropdown
   - Continue creating template
   - Skip sender ID creation

4. **If dropdown is empty:**
   - Follow Option 2 below

---

## 📋 Option 2: Create New Sender ID (Takes 1-3 Days)

### Fill the "Add Sender ID Details" Form:

#### **Select Destination Country:**
```
India
```
(Type and select from dropdown)

---

#### **Sender ID (Header):**
```
TNELEC
```

**Rules (click "Rules" link to see):**
- ✅ 6 characters (alphabets only for India)
- ✅ Must represent your organization/service
- ✅ Cannot use generic words
- ✅ Must be unique

**Alternative Sender IDs if TNELEC is taken:**
- `TNOTP` (6 chars)
- `TNPOLL` (6 chars)
- `ELECT` (5 chars) - might not be allowed
- `VOTING` (6 chars)

---

### **For India - Additional Requirements:**

The note says:
> "Help Doc for Indian DLT entity/PE ID Click Here."

**This means you need:**
1. **Entity ID** (from DLT registration)
2. **Principal Entity (PE) ID** (from DLT registration)

**If you click that link, it will ask for:**
- Entity ID: 19-digit number
- PE ID: 19-digit number

**Problem:** You don't have these yet (need DLT registration first)

---

## ⚠️ The Problem

**To create a Sender ID for India, you need:**
1. ✅ Sender ID name (you have: `TNELEC`)
2. ❌ **DLT Entity ID** (you don't have - need registration)
3. ❌ **DLT PE ID** (you don't have - need registration)

**Without DLT registration:**
- Sender ID request will be rejected
- OR will be stuck pending
- Takes 1-3 days for approval even with DLT

---

## ✅ RECOMMENDED APPROACH

### **Cancel This Form and Use Console Mode**

**Why:**
- ✅ Creating Sender ID needs DLT (2-3 days)
- ✅ Sender ID approval takes 1-3 days
- ✅ Template needs DLT too (rejected earlier)
- ✅ **Total time:** 5-7 days minimum
- ✅ Console mode works NOW

**What to do:**

1. **Click: "Cancel"** on this popup

2. **Close the template creation form**

3. **Continue using console mode:**
   ```bash
   npm start
   # OTP shows in browser console (F12)
   ```

4. **Test your entire app** with console mode

5. **When ready for production:**
   - Call MSG91: +91 88188 88733
   - Ask them to handle DLT + Sender ID
   - Takes 2-3 days
   - Then create template with approved IDs

---

## 🚀 Alternative: Try Creating Without DLT (Might Work)

### If you want to try anyway:

**Fill the form:**

| Field | Value |
|-------|-------|
| **Select Destination Country** | `India` |
| **Sender ID (Header)** | `TNELEC` |

**Then:**
- Click "Create"
- It will ask for DLT Entity ID and PE ID
- If you don't have them, request will be rejected/pending

**Expected result:**
- ❌ Rejected (no DLT)
- OR 🟡 Pending approval (if allowed without DLT)
- ⏰ Takes 1-3 days even if approved

---

## 📞 FASTEST Solution: Call MSG91

**Phone:** +91 88188 88733

**What to ask:**
> "Hi, I'm trying to create a template for OTP but:
> 1. I don't have any Sender IDs
> 2. I don't have DLT registration
> 3. Can you help me set this up?
> 
> Can MSG91 handle the DLT registration and Sender ID approval for me?
> What's the process and timeline?"

**They will:**
- ✅ Explain the exact process
- ✅ Offer DLT registration service
- ✅ Tell you about default sender IDs you can use
- ✅ Give you timeline and costs

---

## 🎯 Step-by-Step Action Plan

### For Immediate Testing (TODAY):

**Option A: Cancel and Use Console Mode** ⭐ RECOMMENDED
```
1. Click "Cancel" on popup
2. Close template creation
3. Keep using console mode (already working!)
4. Test your app fully
5. When ready for production, call MSG91
```

---

### For Production (Later):

**Step 1: Call MSG91**
```
Phone: +91 88188 88733
Request: Complete setup (DLT + Sender ID + Template)
Cost: ~₹500-1000
Time: 2-3 business days
```

**Step 2: They'll Handle:**
- ✅ DLT Entity registration
- ✅ DLT Template registration
- ✅ Sender ID approval
- ✅ Template approval

**Step 3: You Get:**
- ✅ Approved Sender ID (e.g., TNELEC)
- ✅ Approved Template with DLT
- ✅ Entity ID and all required IDs

**Step 4: Update Your App:**
```env
# In .env:
VITE_SMS_SERVICE=msg91
VITE_MSG91_SENDER_ID=TNELEC
VITE_MSG91_TEMPLATE_ID=NEW_APPROVED_ID
```

**Step 5: SMS Works!** 📱

---

## 💡 Alternative: Check for Default Sender IDs

### Before canceling, try this:

1. **Click "Cancel"** on the popup

2. **Click "Select Sender ID" dropdown again**

3. **Check if there are any options:**
   - `MSGIND` - MSG91's default
   - `SMSMSG` - Alternative default
   - Any other pre-approved IDs

4. **If you find any:**
   - ✅ Use that!
   - ✅ Continue creating template
   - ✅ No need to create new Sender ID

5. **If dropdown is completely empty:**
   - ❌ You need to create one
   - ⏰ Takes 1-3 days
   - OR use console mode instead

---

## 🎯 Summary

### Current Situation:
- ❌ No approved Sender IDs in your account
- ❌ Need DLT registration to create Sender ID for India
- ❌ This will take 5-7 days total
- ✅ Console mode works perfectly NOW

### Recommended Action:
```
1. Click "Cancel" ←
2. Close template form
3. Continue with console mode
4. Call MSG91 when ready for production
```

### If You Want to Try Anyway:
```
Select Country: India
Sender ID: TNELEC
Click Create
(Will likely fail without DLT)
```

---

## ⚡ Quick Decision Guide

**Do you need real SMS working TODAY?**
- ❌ **No** → Use console mode (already working!)
- ✅ **Yes** → Call MSG91 for express DLT service

**Are you just testing/developing?**
- ✅ **Yes** → Use console mode (perfect for testing!)
- ❌ **No** → Need to complete DLT registration

**Can you wait 5-7 days for SMS?**
- ✅ **Yes** → Complete DLT registration process
- ❌ **No** → Use console mode for now

---

## 📋 What I Recommend RIGHT NOW

**Click "Cancel" and close this form.**

**Your app is fully functional with console mode!**

```bash
npm start
# Vote → Enter mobile → OTP in console → Copy → Vote! ✅
```

**When you're ready to launch publicly:**
- Call MSG91
- Get DLT done properly
- Switch to real SMS
- Takes 2-3 days with MSG91's help

**Don't waste time on forms now - test your app instead!** 🚀

---

**My advice: Cancel this, keep using console mode, focus on your app!**
