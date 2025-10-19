# 🔐 CM Poll Duplicate Vote Prevention - How It Works

## 📋 Overview

Your CM Poll uses **SHA-256 hashing** to prevent duplicate votes while protecting user privacy. Even if you delete the OTP entry from `cm_poll_otp` table, you **cannot vote again** because the vote is tracked in a separate table using a hashed mobile number.

---

## 🧩 How Duplicate Prevention Works

### System Architecture:

```
┌─────────────────────────────────────────────────────┐
│                  User Voting Flow                   │
└─────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────┐
│ 1. Enter Mobile Number: 8870120252                  │
└─────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────┐
│ 2. System Checks: Has this number voted?            │
│    - Hash mobile: SHA256("8870120252")              │
│    - Result: "abc123def456..." (64-char hash)       │
│    - Query: SELECT * FROM cm_poll_votes             │
│             WHERE mobile_hash = "abc123def456..."   │
└─────────────────────────────────────────────────────┘
                          │
            ┌─────────────┴─────────────┐
            │                           │
            ▼                           ▼
   ┌─────────────────┐         ┌─────────────────┐
   │ Hash NOT Found  │         │  Hash FOUND     │
   │ ✅ ALLOW VOTING │         │ ❌ REJECT       │
   └─────────────────┘         └─────────────────┘
            │                           │
            ▼                           ▼
   ┌─────────────────┐         ┌─────────────────┐
   │ 3. Send OTP     │         │ Show Error:     │
   │    Store in     │         │ "Already voted" │
   │ cm_poll_otp     │         │                 │
   └─────────────────┘         └─────────────────┘
            │
            ▼
   ┌─────────────────┐
   │ 4. Verify OTP   │
   └─────────────────┘
            │
            ▼
   ┌─────────────────┐
   │ 5. Submit Vote  │
   │    INSERT INTO  │
   │  cm_poll_votes  │
   │ (mobile_hash,   │
   │  candidate_id)  │
   └─────────────────┘
```

---

## 🔑 Key Components

### 1. Mobile Number Hashing

**File:** `src/services/cmPollService.js`

```javascript
// Hash mobile number using SHA-256
const hashMobileNumber = (mobileNumber) => {
  return CryptoJS.SHA256(mobileNumber).toString();
};
```

**Example:**
```javascript
Input:  "8870120252"
Output: "a1b2c3d4e5f6...890" (64-character SHA-256 hash)
```

**Why SHA-256?**
- ✅ **One-way encryption** - Cannot reverse to get original number
- ✅ **Deterministic** - Same input always gives same hash
- ✅ **Privacy** - Protects user mobile numbers in database
- ✅ **Security** - Virtually impossible to crack

---

### 2. Two Database Tables

#### Table 1: `cm_poll_otp` (Temporary)
**Purpose:** Store OTPs for verification (temporary storage)

```sql
CREATE TABLE cm_poll_otp (
    id UUID PRIMARY KEY,
    mobile_number VARCHAR(15) NOT NULL,  -- Plain text (for OTP sending)
    otp_code VARCHAR(6) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);
```

**Lifecycle:**
- ✅ Created when OTP is requested
- ✅ Updated when OTP is verified
- ✅ **Can be deleted** after vote is submitted
- ❌ **Does NOT control duplicate votes**

---

#### Table 2: `cm_poll_votes` (Permanent) ⭐ THIS PREVENTS DUPLICATES

**Purpose:** Store actual votes (permanent record)

```sql
CREATE TABLE cm_poll_votes (
    id UUID PRIMARY KEY,
    candidate_id UUID NOT NULL,
    mobile_number VARCHAR(15) NOT NULL,  -- Plain text (for record)
    mobile_hash VARCHAR(64) NOT NULL,     -- SHA-256 hash
    voted_at TIMESTAMP DEFAULT NOW(),
    
    UNIQUE(mobile_hash)  -- ⭐ THIS LINE PREVENTS DUPLICATES
);
```

**Duplicate Prevention:**
```sql
UNIQUE(mobile_hash) -- Database constraint ensures one vote per hash
```

**What this means:**
- ✅ Each `mobile_hash` can only appear **once** in the table
- ✅ Database automatically rejects duplicate inserts
- ✅ **This is the PRIMARY duplicate prevention mechanism**

---

## 🔍 Why Deleting OTP Doesn't Help

### Scenario: You deleted the OTP entry

```sql
-- You did this:
DELETE FROM cm_poll_otp WHERE mobile_number = '8870120252';
```

**Result:** ❌ **You still can't vote again**

**Why?**

1. **Vote is already recorded:**
   ```sql
   SELECT * FROM cm_poll_votes WHERE mobile_hash = 'abc123...';
   -- Returns your vote record ✅
   ```

2. **Duplicate check happens BEFORE OTP:**
   ```javascript
   // In requestOTP() function (line 182):
   const mobileHash = hashMobileNumber(cleanNumber);
   const { data: existingVote } = await supabase
     .from('cm_poll_votes')  // ⭐ Checks votes table, not OTP table
     .select('id')
     .eq('mobile_hash', mobileHash);
   
   if (existingVote) {
     throw new Error('ALREADY_VOTED');  // ❌ Stops here
   }
   ```

3. **OTP table is irrelevant for duplicate checks:**
   - `cm_poll_otp` = Temporary verification only
   - `cm_poll_votes` = Permanent vote record (controls duplicates)

---

## ✅ How to Vote Again from Same Number (For Testing)

### Option 1: Delete from `cm_poll_votes` table ⭐ RECOMMENDED

This is what you need to delete to vote again!

#### Via Supabase Dashboard:

1. **Go to:** https://supabase.com/dashboard/project/yefssrrzhmasenuoduet/editor
2. **Click:** Table Editor → `cm_poll_votes`
3. **Find your vote:**
   - Look for your `mobile_number`: `8870120252`
   - OR calculate hash and search by `mobile_hash`
4. **Delete the row** (click ⋮ → Delete)
5. **Now you can vote again!** ✅

---

#### Via SQL Editor:

1. **Go to:** https://supabase.com/dashboard/project/yefssrrzhmasenuoduet/sql
2. **Run this query:**

```sql
-- Option A: Delete by mobile number (plain text)
DELETE FROM cm_poll_votes 
WHERE mobile_number = '8870120252';

-- Option B: Delete by mobile hash (more secure)
-- First, calculate the hash of your number, then:
-- For mobile "8870120252", the hash would be generated by SHA-256
-- You can find it in the table or calculate it
```

3. **Click:** Run
4. **Result:** Vote deleted ✅
5. **Now you can vote again!**

---

### Option 2: Calculate Hash and Delete ⭐ MORE PRECISE

Since the duplicate check uses `mobile_hash`, here's how to find and delete your exact vote:

#### Step 1: Calculate Your Hash

Open browser console on your app and run:

```javascript
// Import CryptoJS (already loaded in your app)
const mobileNumber = "8870120252";
const hash = CryptoJS.SHA256(mobileNumber).toString();
console.log("Your mobile hash:", hash);

// Example output:
// "a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456"
```

#### Step 2: Delete by Hash

In Supabase SQL Editor:

```sql
-- Replace with your actual hash
DELETE FROM cm_poll_votes 
WHERE mobile_hash = 'a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456';
```

---

### Option 3: Delete ALL Test Votes (Nuclear Option)

**⚠️ WARNING: This deletes ALL votes in the poll!**

```sql
-- Use only for testing/development
TRUNCATE TABLE cm_poll_votes;
```

---

## 🧪 Testing Workflow

### For Development Testing:

1. **Test Vote:**
   - Select candidate
   - Enter mobile: `8870120252`
   - Get OTP
   - Vote successfully ✅

2. **Try to vote again:**
   - Enter same mobile: `8870120252`
   - Click "Send OTP"
   - See error: "You have already voted" ✅

3. **Reset for another test:**
   ```sql
   DELETE FROM cm_poll_votes WHERE mobile_number = '8870120252';
   ```

4. **Vote again:**
   - Enter mobile: `8870120252`
   - Should work now! ✅

---

## 📊 Database Schema Summary

### Relationships:

```
┌──────────────────────┐
│   cm_poll_otp        │  Temporary
│────────────────────  │
│ id                   │
│ mobile_number        │ ← Plain text (for SMS)
│ otp_code             │
│ expires_at           │
│ is_verified          │
└──────────────────────┘
         │
         │ (No foreign key)
         │
         ▼
┌──────────────────────┐
│  cm_poll_votes       │  Permanent ⭐
│────────────────────  │
│ id                   │
│ candidate_id         │ → References cm_candidates
│ mobile_number        │ ← Plain text (for records)
│ mobile_hash          │ ← SHA-256 hash (UNIQUE) ⭐
│ voted_at             │
└──────────────────────┘
         │
         │ (Foreign key)
         ▼
┌──────────────────────┐
│  cm_candidates       │
│────────────────────  │
│ id                   │
│ name                 │
│ party_name           │
│ photo_url            │
└──────────────────────┘
```

---

## 🔐 Privacy & Security

### Data Storage:

| Column | Type | Purpose | Visible in DB |
|--------|------|---------|--------------|
| `mobile_number` | Plain text | For records/audit | ✅ Yes (admin only) |
| `mobile_hash` | SHA-256 | Duplicate prevention | ✅ Yes (cannot reverse) |

### Security Measures:

1. **SHA-256 Hashing:**
   - ✅ Cannot reverse to get original number
   - ✅ Industry-standard encryption
   - ✅ Same number always produces same hash

2. **Database Constraint:**
   ```sql
   UNIQUE(mobile_hash)
   ```
   - ✅ Prevents duplicates at database level
   - ✅ Works even if frontend checks fail
   - ✅ Atomic operation (no race conditions)

3. **Multiple Checks:**
   - ✅ Before sending OTP (`requestOTP()`)
   - ✅ Before submitting vote (`submitVote()`)
   - ✅ Database unique constraint (final safeguard)

---

## 🐛 Common Issues

### Issue 1: "Already voted" but can't find vote in database

**Solution:** Check by hash, not mobile number

```sql
-- Wrong (might miss records):
SELECT * FROM cm_poll_votes WHERE mobile_number = '8870120252';

-- Correct (uses hash like the app does):
-- First get the hash from browser console:
-- CryptoJS.SHA256("8870120252").toString()
-- Then search:
SELECT * FROM cm_poll_votes WHERE mobile_hash = 'your_hash_here';
```

---

### Issue 2: Deleted vote but still says "already voted"

**Possible causes:**

1. **Browser cache:** Clear browser cache or use incognito mode
2. **Multiple entries:** Check if there are multiple entries with different hashes (whitespace issue)
3. **Wrong table:** Make sure you deleted from `cm_poll_votes`, not `cm_poll_otp`

**Solution:**
```sql
-- Check all votes for this number (including with spaces):
SELECT * FROM cm_poll_votes WHERE mobile_number LIKE '%8870120252%';

-- Delete all matches:
DELETE FROM cm_poll_votes WHERE mobile_number LIKE '%8870120252%';
```

---

### Issue 3: Want to allow re-voting (change poll rules)

If you want users to be able to vote multiple times:

**Option A: Remove unique constraint** (permanent change)
```sql
ALTER TABLE cm_poll_votes DROP CONSTRAINT cm_poll_votes_mobile_hash_key;
```

**Option B: Add time-based voting** (vote once per day/week)
```sql
-- Modify unique constraint to include date
ALTER TABLE cm_poll_votes 
DROP CONSTRAINT cm_poll_votes_mobile_hash_key;

ALTER TABLE cm_poll_votes 
ADD CONSTRAINT cm_poll_votes_mobile_date_unique 
UNIQUE (mobile_hash, DATE(voted_at));
```

---

## 📚 Code References

### Key Functions:

1. **Hash Generation:**
   ```javascript
   // File: src/services/cmPollService.js (line 9)
   const hashMobileNumber = (mobileNumber) => {
     return CryptoJS.SHA256(mobileNumber).toString();
   };
   ```

2. **Duplicate Check (Before OTP):**
   ```javascript
   // File: src/services/cmPollService.js (line 182)
   const { data: existingVote } = await supabase
     .from('cm_poll_votes')
     .select('id')
     .eq('mobile_hash', mobileHash);
   
   if (existingVote) {
     throw new Error('ALREADY_VOTED');
   }
   ```

3. **Duplicate Check (Before Vote):**
   ```javascript
   // File: src/services/cmPollService.js (line 314)
   const { data: existingVote } = await supabase
     .from('cm_poll_votes')
     .select('id')
     .eq('mobile_hash', mobileHash)
     .single();
   
   if (existingVote) {
     throw new Error('ALREADY_VOTED');
   }
   ```

4. **Vote Insertion:**
   ```javascript
   // File: src/services/cmPollService.js (line 325)
   const { data, error } = await supabase
     .from('cm_poll_votes')
     .insert({
       candidate_id: candidateId,
       mobile_number: cleanNumber,
       mobile_hash: mobileHash  // ⭐ UNIQUE constraint
     });
   ```

---

## ✅ Quick Commands

### View Your Votes:
```sql
SELECT * FROM cm_poll_votes 
WHERE mobile_number = '8870120252';
```

### Delete Your Vote (to test again):
```sql
DELETE FROM cm_poll_votes 
WHERE mobile_number = '8870120252';
```

### View All Votes:
```sql
SELECT 
  v.mobile_number,
  v.mobile_hash,
  c.name as candidate_name,
  v.voted_at
FROM cm_poll_votes v
JOIN cm_candidates c ON v.candidate_id = c.id
ORDER BY v.voted_at DESC;
```

### Reset Entire Poll:
```sql
-- ⚠️ WARNING: Deletes all votes!
TRUNCATE TABLE cm_poll_votes;
```

---

## 🎯 Summary

### How Duplicate Prevention Works:
1. ✅ Mobile number is hashed using SHA-256
2. ✅ Hash is checked in `cm_poll_votes` table
3. ✅ Database UNIQUE constraint prevents duplicate hashes
4. ✅ Check happens BEFORE sending OTP

### Why Deleting OTP Doesn't Work:
- ❌ `cm_poll_otp` = Temporary (for verification only)
- ✅ `cm_poll_votes` = Permanent (controls duplicates)

### How to Vote Again (Testing):
1. Delete from `cm_poll_votes` table (not `cm_poll_otp`)
2. Use SQL: `DELETE FROM cm_poll_votes WHERE mobile_number = 'YOUR_NUMBER';`
3. Or find by hash and delete

### Database Tables:
- `cm_poll_otp` → Temporary OTP storage
- `cm_poll_votes` → Permanent vote records ⭐ (has UNIQUE constraint on mobile_hash)
- `cm_candidates` → Candidate information

---

**To vote again from the same number, delete the entry from `cm_poll_votes`, not `cm_poll_otp`!**
