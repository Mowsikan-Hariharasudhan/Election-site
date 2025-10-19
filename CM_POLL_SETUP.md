# CM Candidate Poll Setup Instructions

## Overview
This document provides setup instructions for the CM Candidate Poll feature.

## 1. Install Required Dependencies

Run the following command in your project root:

```bash
npm install crypto-js
```

## 2. Run Database Migration

1. Open your Supabase Dashboard
2. Navigate to SQL Editor
3. Copy the entire content from: `supabase/migrations/20251018000000_create_cm_poll_tables.sql`
4. Paste it into the SQL Editor
5. Click "Run" to execute the migration

This will create:
- `cm_candidates` table (stores all CM candidates)
- `cm_poll_votes` table (stores all votes)
- `cm_poll_otp` table (stores OTP verification codes)
- Functions for poll results and OTP cleanup
- Sample candidate data (M.K.Stalin, EPS, Vijay, Seeman, and others)

## 3. Add Custom Styles

The component uses the `scrollbar-hide` utility class. Add this to your `src/styles/index.css` or main CSS file:

```css
/* Hide scrollbar for horizontal scroll */
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}

.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
```

## 4. Update Candidate Images (Optional)

To add candidate images:

1. Add candidate photos to `public/assets/images/candidates/`
2. Update the database records:

```sql
UPDATE cm_candidates 
SET candidate_image_url = '/assets/images/candidates/stalin.jpg'
WHERE name = 'M.K. Stalin';

-- Repeat for other candidates
```

## 5. Configure OTP Service (Production)

For production, integrate a real SMS service:

### Option A: Twilio
```javascript
// In cmPollService.js, update requestOTP function:
import twilio from 'twilio';

const client = twilio(ACCOUNT_SID, AUTH_TOKEN);

await client.messages.create({
  body: `Your OTP is: ${otpCode}`,
  from: '+1234567890', // Your Twilio number
  to: cleanNumber
});
```

### Option B: MSG91 (India)
```javascript
const axios = require('axios');

await axios.post('https://api.msg91.com/api/v5/otp', {
  template_id: 'YOUR_TEMPLATE_ID',
  mobile: cleanNumber,
  authkey: 'YOUR_AUTH_KEY',
  otp: otpCode
});
```

### Option C: Supabase Edge Functions (Recommended)

Create a Supabase Edge Function to send OTPs:

```bash
supabase functions new send-otp
```

## 6. Environment Variables

Add these to your `.env` file:

```env
# SMS Service (choose one)
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_phone_number

# OR MSG91
MSG91_AUTH_KEY=your_auth_key
MSG91_TEMPLATE_ID=your_template_id

# OR other SMS service
SMS_SERVICE_API_KEY=your_api_key
```

## 7. Test the Feature

1. Start your development server:
```bash
npm run dev
```

2. Navigate to the dashboard (landing page)
3. You should see the CM Poll section below the quick stats
4. For development, the OTP will be logged to the console
5. Test the complete flow:
   - Select a candidate
   - Enter mobile number
   - Verify OTP (check console for dev OTP)
   - Submit vote
   - View results

## 8. Security Considerations

### Production Checklist:
- [ ] Remove development OTP logging from console
- [ ] Implement rate limiting for OTP requests
- [ ] Add CAPTCHA for vote submission
- [ ] Enable IP-based duplicate vote detection
- [ ] Set up OTP cleanup cron job
- [ ] Configure proper CORS settings
- [ ] Add monitoring for suspicious voting patterns

### Rate Limiting Example:
```sql
-- Add to migration to limit OTP requests
CREATE TABLE IF NOT EXISTS otp_rate_limit (
    ip_address INET PRIMARY KEY,
    request_count INTEGER DEFAULT 1,
    window_start TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## 9. Monitoring & Analytics

Set up monitoring for:
- Total votes cast
- Votes per hour
- OTP success/failure rates
- Popular candidates
- Geographic distribution (if tracking IP)

## 10. Troubleshooting

### Issue: OTP not received
- Check console for development OTP
- Verify SMS service credentials
- Check Supabase logs for errors

### Issue: "Already voted" error
- Clear the mobile hash in database for testing:
```sql
DELETE FROM cm_poll_votes WHERE mobile_hash = 'hash_value';
```

### Issue: Real-time results not updating
- Check Supabase real-time settings
- Verify subscription in browser console
- Check RLS policies

## 11. Data Management

### View Current Results:
```sql
SELECT * FROM get_cm_poll_results();
```

### Reset Poll (Testing Only):
```sql
TRUNCATE cm_poll_votes CASCADE;
TRUNCATE cm_poll_otp CASCADE;
```

### Export Results:
```sql
COPY (SELECT * FROM get_cm_poll_results()) 
TO '/path/to/results.csv' 
WITH CSV HEADER;
```

## Support
For issues or questions, check:
- Supabase Dashboard > Logs
- Browser Console
- Network Tab for API errors
