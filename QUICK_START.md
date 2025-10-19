# 🚀 Quick Start Guide - CM Poll Feature

## தமிழில் / In Tamil
**3 நிமிடங்களில் CM கருத்துக்கணிப்பைத் தொடங்குங்கள்!**

## English
**Start the CM Poll feature in 3 minutes!**

---

## Step 1️⃣: Install Dependencies (1 minute)

### Windows Users:
```bash
install-cm-poll.bat
```

### Linux/Mac Users:
```bash
chmod +x install-cm-poll.sh
./install-cm-poll.sh
```

### OR Manually:
```bash
npm install crypto-js
```

✅ **Checkpoint**: You should see "✅ Dependencies installed successfully"

---

## Step 2️⃣: Setup Database (1 minute)

### Go to Supabase Dashboard

1. **Login**: https://supabase.com/dashboard
2. **Select your project**: `Tn_Elect_Historical`
3. **Click**: SQL Editor (in left sidebar)
4. **Click**: "New Query"

### Copy & Paste SQL

1. **Open file**: `supabase/migrations/20251018000000_create_cm_poll_tables.sql`
2. **Select all** (Ctrl+A / Cmd+A)
3. **Copy** (Ctrl+C / Cmd+C)
4. **Paste** in SQL Editor
5. **Click**: "Run" button (or press Ctrl+Enter)

### Verify

You should see:
```
Success. No rows returned
```

✅ **Checkpoint**: Run this to verify tables were created:
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_name LIKE 'cm_%';
```

You should see:
- cm_candidates
- cm_poll_otp
- cm_poll_votes

---

## Step 3️⃣: Test the Feature (1 minute)

### Start Development Server
```bash
npm run dev
```

### Open Browser
Navigate to: http://localhost:5173 (or your dev URL)

### Find CM Poll
1. You're on the **Dashboard** (landing page)
2. **Scroll down** past the quick stats cards
3. You'll see: **"நீங்கள் விரும்பும் முதலமைச்சர் வேட்பாளர் யார்?"**

### Test Vote Flow

1. **Click** on any candidate (e.g., M.K. Stalin)
2. **Enter mobile**: `9876543210` (or any 10-digit number starting with 6-9)
3. **Click** "Send OTP"
4. **Check console** (F12 → Console tab) for development OTP
5. **Enter OTP** (6 digits shown in console)
6. **Click** "Verify"
7. **See success** ✅ message
8. **View results** below

✅ **Checkpoint**: You should see live poll results with your vote counted!

---

## 🎉 Success! You're Done!

### What You Should See:

#### Candidate Section ✅
- 4 featured candidates in a row
- "More Candidates" button
- Smooth animations on hover

#### After Voting ✅
- Success message with selected candidate
- Live poll results
- Animated progress bars
- Vote counts and percentages

#### Real-time Updates ✅
- Open another browser tab
- Vote with different number
- Watch first tab update automatically!

---

## 🐛 Quick Troubleshooting

### Problem: "Cannot find module 'crypto-js'"
**Solution**: 
```bash
npm install crypto-js
```

### Problem: "Table cm_candidates does not exist"
**Solution**: Run the SQL migration in Supabase SQL Editor

### Problem: "Already voted with this number"
**Solution**: This is expected! Each number can vote once. For testing:
```sql
-- Run in Supabase SQL Editor to reset votes
DELETE FROM cm_poll_votes;
```

### Problem: OTP not showing
**Solution**: Check browser console (F12 → Console). OTP is logged there in development.

### Problem: Results not updating in real-time
**Solution**: 
1. Check Supabase Dashboard → Database → Replication
2. Ensure "cm_poll_votes" table has replication enabled

---

## 📚 Next Steps

### For Development:
- ✅ Feature is working!
- 📖 Read `CM_POLL_README.md` for full documentation
- 🎨 Check `CM_POLL_VISUAL_GUIDE.md` for UI details

### For Production:
1. **Setup SMS Service**
   - Choose Twilio or MSG91
   - Add credentials to `.env`
   - Update `cmPollService.js`

2. **Remove Dev OTP Logging**
   ```javascript
   // In cmPollService.js, remove:
   console.log(`OTP for ${cleanNumber}: ${otpCode}`);
   ```

3. **Add Security**
   - Rate limiting
   - CAPTCHA
   - IP tracking
   - Fraud detection

4. **Deploy**
   ```bash
   npm run build
   ```

---

## 🎯 Feature Checklist

After testing, you should have:

- [x] Installed crypto-js dependency
- [x] Created database tables in Supabase
- [x] Seen CM Poll on dashboard
- [x] Successfully voted for a candidate
- [x] Received OTP (in console)
- [x] Verified OTP
- [x] Saw vote recorded
- [x] Viewed live results
- [x] Tested duplicate vote prevention

---

## 💡 Pro Tips

### Tip 1: Test Multiple Votes
Open multiple incognito windows and vote with different numbers to see real-time updates.

### Tip 2: View Database
```sql
-- See all votes
SELECT * FROM cm_poll_votes;

-- See current results
SELECT * FROM get_cm_poll_results();

-- See all candidates
SELECT * FROM cm_candidates ORDER BY display_order;
```

### Tip 3: Reset Everything
```sql
-- Clear all votes (testing only!)
TRUNCATE cm_poll_votes CASCADE;
TRUNCATE cm_poll_otp CASCADE;
```

### Tip 4: Add Your Own Candidates
```sql
INSERT INTO cm_candidates (
    name, name_tamil, 
    party_name, party_name_tamil,
    display_order, is_featured
) VALUES (
    'Your Candidate', 'உங்கள் வேட்பாளர்',
    'Your Party', 'உங்கள் கட்சி',
    9, false
);
```

---

## 📞 Need Help?

### Documentation
- 📖 Full Setup: `CM_POLL_SETUP.md`
- 📖 Feature Docs: `CM_POLL_README.md`
- 📖 Visual Guide: `CM_POLL_VISUAL_GUIDE.md`
- 📖 Summary: `IMPLEMENTATION_SUMMARY.md`

### Common Files
- **Frontend**: `src/components/CMPoll/CMPoll.jsx`
- **Service**: `src/services/cmPollService.js`
- **Database**: `supabase/migrations/20251018000000_create_cm_poll_tables.sql`
- **Dashboard**: `src/pages/historical-timeline-dashboard/index.jsx`

### Check Logs
- **Browser**: F12 → Console
- **Supabase**: Dashboard → Logs → Postgres Logs
- **Network**: F12 → Network tab

---

## 🎊 Congratulations!

You've successfully set up the CM Candidate Poll feature!

**What's Working:**
- ✅ 8 candidates (4 featured + 4 others)
- ✅ OTP-based voting
- ✅ Duplicate prevention
- ✅ Live results
- ✅ Real-time updates
- ✅ Beautiful animations
- ✅ Tamil/English support

**Start polling!** 🗳️

---

**Quick Start Version**: 1.0.0  
**Total Time**: ~3 minutes  
**Difficulty**: Easy ⭐⭐☆☆☆
