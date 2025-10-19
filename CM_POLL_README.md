# CM Candidate Poll Feature

## பண்புகள் (Features)

### English
- **Opinion Poll**: Users can vote for their preferred Chief Minister candidate
- **OTP Verification**: Mobile number-based authentication via OTP
- **Real-time Results**: Live poll results with animated charts
- **Duplicate Prevention**: One vote per mobile number
- **Beautiful UI**: Clean, modern design with smooth animations
- **Bilingual Support**: Tamil and English language support

### தமிழில்
- **கருத்துக்கணிப்பு**: பயனர்கள் தங்களுக்கு பிடித்த முதலமைச்சர் வேட்பாளருக்கு வாக்களிக்க முடியும்
- **OTP சரிபார்ப்பு**: மொபைல் எண் அடிப்படையிலான OTP மூலம் அங்கீகாரம்
- **நேரடி முடிவுகள்**: அனிமேஷன் விளக்கப்படங்களுடன் நேரடி கருத்துக்கணிப்பு முடிவுகள்
- **நகல் தடுப்பு**: ஒரு மொபைல் எண்ணுக்கு ஒரு வாக்கு மட்டும்
- **அழகான UI**: சுத்தமான, நவீன வடிவமைப்பு மென்மையான அனிமேஷன்களுடன்
- **இரு மொழி ஆதரவு**: தமிழ் மற்றும் ஆங்கில மொழி ஆதரவு

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React)                      │
├─────────────────────────────────────────────────────────┤
│  CMPoll Component                                        │
│  ├── Candidate Selection UI                             │
│  ├── Mobile Number Input                                │
│  ├── OTP Verification                                   │
│  └── Success/Results Display                            │
├─────────────────────────────────────────────────────────┤
│  CMPollResults Component                                 │
│  ├── Real-time Vote Counts                              │
│  ├── Animated Progress Bars                             │
│  └── Live Updates via Supabase Realtime                 │
└─────────────────────────────────────────────────────────┘
                           ↕
┌─────────────────────────────────────────────────────────┐
│              Service Layer (cmPollService.js)           │
├─────────────────────────────────────────────────────────┤
│  ├── requestOTP()         - Generate & send OTP         │
│  ├── verifyOTP()          - Validate OTP code          │
│  ├── submitVote()         - Record vote                │
│  ├── getPollResults()     - Fetch results              │
│  └── subscribeToPollResults() - Real-time updates      │
└─────────────────────────────────────────────────────────┘
                           ↕
┌─────────────────────────────────────────────────────────┐
│                  Supabase Backend                        │
├─────────────────────────────────────────────────────────┤
│  Tables:                                                 │
│  ├── cm_candidates        - Candidate master data       │
│  ├── cm_poll_votes        - Vote records               │
│  └── cm_poll_otp          - OTP verification           │
│                                                          │
│  Functions:                                              │
│  ├── get_cm_poll_results() - Aggregate results         │
│  └── cleanup_expired_otps() - Housekeeping             │
│                                                          │
│  Real-time:                                              │
│  └── Postgres Changes Subscription                      │
└─────────────────────────────────────────────────────────┘
```

## File Structure

```
src/
├── components/
│   └── CMPoll/
│       ├── CMPoll.jsx              # Main poll component
│       └── CMPollResults.jsx       # Results display component
├── services/
│   └── cmPollService.js            # API service layer
└── pages/
    └── historical-timeline-dashboard/
        └── index.jsx               # Dashboard (includes CM Poll)

supabase/
└── migrations/
    └── 20251018000000_create_cm_poll_tables.sql
```

## Database Schema

### cm_candidates
```sql
- id (UUID, PK)
- name (VARCHAR)
- name_tamil (VARCHAR)
- party_name (VARCHAR)
- party_name_tamil (VARCHAR)
- party_symbol_url (TEXT)
- candidate_image_url (TEXT)
- display_order (INTEGER)
- is_featured (BOOLEAN)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### cm_poll_votes
```sql
- id (UUID, PK)
- candidate_id (UUID, FK)
- mobile_number (VARCHAR) - Encrypted
- mobile_hash (VARCHAR) - SHA256 hash for uniqueness
- voted_at (TIMESTAMP)
- ip_address (INET)
- user_agent (TEXT)
```

### cm_poll_otp
```sql
- id (UUID, PK)
- mobile_number (VARCHAR)
- otp_code (VARCHAR)
- is_verified (BOOLEAN)
- expires_at (TIMESTAMP)
- created_at (TIMESTAMP)
- attempts (INTEGER)
```

## User Flow

### வாக்களிக்கும் முறை (Voting Process)

```
1. Candidate Selection
   └─> User clicks on a candidate card
       
2. Mobile Number Entry
   └─> Enter 10-digit mobile number
   └─> System checks if already voted
       └─> If yes: Show error "Already voted"
       └─> If no: Generate & send OTP
       
3. OTP Verification
   └─> Enter 6-digit OTP
   └─> System validates OTP
       └─> If invalid: Show error
       └─> If valid: Proceed to vote
       
4. Vote Submission
   └─> Record vote in database
   └─> Hash mobile number for privacy
   
5. Success & Results
   └─> Show success message
   └─> Display live poll results
   └─> Real-time updates as others vote
```

## Component Details

### CMPoll Component

**Props:**
- None (uses language context)

**State:**
- `featuredCandidates` - Top 4 candidates
- `otherCandidates` - Remaining candidates
- `selectedCandidate` - Currently selected candidate
- `step` - Current step: 'select' | 'mobile' | 'otp' | 'success'
- `mobileNumber` - User's mobile number
- `otp` - 6-digit OTP array
- `sessionToken` - OTP verification session
- `pollResults` - Live poll results

**Key Features:**
- Animated candidate cards with hover effects
- Horizontal scrollable "More Candidates" section
- Step-by-step voting process
- Real-time result updates via Supabase subscriptions

### CMPollResults Component

**Props:**
- `results` - Array of poll results
- `language` - Current language ('en' | 'ta')

**Features:**
- Animated progress bars
- Leading candidate badge
- Vote percentages and counts
- Live update indicator
- Responsive grid layout

## Animations

### Framer Motion Animations Used:

1. **Candidate Cards**
   - Initial: `opacity: 0, y: 20`
   - Animate: `opacity: 1, y: 0`
   - Hover: `scale: 1.05, y: -5`
   - Tap: `scale: 0.98`

2. **Progress Bars**
   - Width animation from 0 to percentage
   - Shimmer effect overlay
   - Staggered animation delay

3. **Step Transitions**
   - Slide animations between steps
   - Scale animations for success state
   - Fade in/out for error messages

4. **Real-time Updates**
   - Pulse animation for "Live" badge
   - Smooth data transitions

## Security Features

### 1. Privacy Protection
- Mobile numbers are hashed using SHA-256
- Original numbers stored encrypted
- No public exposure of voter data

### 2. Duplicate Vote Prevention
- Unique constraint on mobile_hash
- Server-side validation
- Client-side pre-check

### 3. OTP Security
- 6-digit random code
- 10-minute expiration
- Maximum 3 attempts
- Auto-cleanup of expired OTPs

### 4. Row Level Security (RLS)
```sql
-- Read-only access to candidates
CREATE POLICY "Anyone can view cm_candidates"
    ON cm_candidates FOR SELECT
    USING (true);

-- Controlled vote insertion
CREATE POLICY "Anyone can insert votes"
    ON cm_poll_votes FOR INSERT
    WITH CHECK (true);
```

## API Methods

### cmPollService.js

```javascript
// Request OTP
requestOTP(mobileNumber: string)
  → Returns: { success, message, otpId, developmentOTP }

// Verify OTP
verifyOTP(mobileNumber: string, otpCode: string)
  → Returns: { success, message, sessionToken }

// Submit Vote
submitVote(sessionToken: string, candidateId: UUID, mobileNumber: string)
  → Returns: { success, message, voteId }

// Get Poll Results
getPollResults()
  → Returns: Array<PollResult>

// Subscribe to Real-time Results
subscribeToPollResults(callback: Function)
  → Returns: RealtimeSubscription

// Check if Voted
checkIfVoted(mobileNumber: string)
  → Returns: { hasVoted: boolean, votedAt: timestamp }
```

## Customization

### Adding New Candidates

```sql
INSERT INTO cm_candidates (
    name, 
    name_tamil, 
    party_name, 
    party_name_tamil, 
    display_order, 
    is_featured
) VALUES (
    'Candidate Name',
    'வேட்பாளர் பெயர்',
    'Party Name',
    'கட்சி பெயர்',
    9,
    false
);
```

### Changing Featured Candidates

```sql
-- Remove from featured
UPDATE cm_candidates 
SET is_featured = false 
WHERE name = 'Current Featured';

-- Add to featured
UPDATE cm_candidates 
SET is_featured = true 
WHERE name = 'New Featured';
```

### Styling

The component uses Tailwind CSS classes. Customize colors in `tailwind.config.js`:

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: '#your-color',
        // ... other colors
      }
    }
  }
}
```

## Performance Optimization

1. **Lazy Loading**: Consider code-splitting the CMPoll component
2. **Memoization**: Results are memoized with useMemo
3. **Debouncing**: OTP input has implicit debouncing
4. **Subscription Management**: Proper cleanup on unmount

## Accessibility

- ✅ Keyboard navigation support
- ✅ ARIA labels on interactive elements
- ✅ Screen reader friendly
- ✅ High contrast mode compatible
- ✅ Focus indicators
- ✅ Semantic HTML

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Future Enhancements

- [ ] Email verification option
- [ ] Social media sharing of results
- [ ] PDF export of results
- [ ] Regional breakdown of votes
- [ ] Time-based poll results chart
- [ ] Admin dashboard for poll management
- [ ] Multiple concurrent polls
- [ ] Poll scheduling (start/end dates)

## Troubleshooting

### Common Issues

**Issue**: OTP not sent
- **Solution**: Check SMS service configuration
- **Dev Mode**: OTP is logged to console

**Issue**: Already voted error
- **Solution**: This is expected behavior
- **Dev Mode**: Clear votes from database for testing

**Issue**: Real-time not working
- **Solution**: Check Supabase Realtime is enabled
- **Verify**: RLS policies allow SELECT

**Issue**: Animations stuttering
- **Solution**: Reduce motion in system settings
- **Check**: GPU acceleration enabled

## Credits

**Built with:**
- React 18
- Framer Motion
- Supabase
- Tailwind CSS
- Lucide Icons
- crypto-js

**Design Inspiration:**
- Material Design principles
- Indian election commission websites
- Modern polling platforms

---

## Support

For issues or questions:
1. Check the CM_POLL_SETUP.md guide
2. Review Supabase logs
3. Check browser console for errors
4. Verify database connections

---

**Version**: 1.0.0  
**Last Updated**: October 18, 2025  
**Author**: Clofy Tech
