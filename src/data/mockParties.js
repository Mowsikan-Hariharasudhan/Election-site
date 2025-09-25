// Mock parties data for development and testing
export const mockParties = [
  {
    id: 1,
    short_name: 'DMK',
    name_en: 'Dravida Munnetra Kazhagam',
    name_ta: 'திராவிட முன்னேற்றக் கழகம்',
    founded_year: 1949,
    party_type: 'regional',
    is_active: true,
    symbol: 'Rising Sun',
    primary_color: '#FF6B35',
    description_en: 'Founded by C.N. Annadurai in 1949, DMK is one of Tamil Nadu\'s major Dravidian parties.',
    description_ta: 'சி.என். அண்ணாதுரையால் 1949 இல் நிறுவப்பட்ட திமுக, தமிழ்நாட்டின் முக்கிய திராவிட கட்சிகளில் ஒன்று.',
    logo_url: '/images/parties/dmk-logo.png',
    strongholds: ['Chennai Central', 'Thousand Lights', 'Anna Nagar', 'Chepauk-Thiruvallikeni'],
    alliance_history: ['DMK-led alliance'],
    website: 'https://dmk.in',
    headquarters: 'Anna Arivalayam, Chennai',
    current_leader: 'M.K. Stalin'
  },
  {
    id: 2,
    short_name: 'AIADMK',
    name_en: 'All India Anna Dravida Munnetra Kazhagam',
    name_ta: 'அனைத்திந்திய அண்ணா திராவிட முன்னேற்றக் கழகம்',
    founded_year: 1972,
    party_type: 'regional',
    is_active: true,
    symbol: 'Two Leaves',
    primary_color: '#2E8B57',
    description_en: 'Founded by M. G. Ramachandran in 1972, AIADMK has been a dominant force in Tamil Nadu politics.',
    description_ta: 'எம்.ஜி. ராமச்சந்திரனால் 1972 இல் நிறுவப்பட்ட அதிமுக, தமிழ்நாடு அரசியலில் ஒரு ஆதிக்க சக்தியாக உள்ளது.',
    logo_url: '/images/parties/aiadmk-logo.png',
    strongholds: ['Jayalalithaa Nagar', 'Thondamuthur', 'Pollachi', 'Salem'],
    alliance_history: ['AIADMK-led alliance', 'NDA'],
    website: 'https://aiadmk.com',
    headquarters: 'MGR Race Course Road, Chennai',
    current_leader: 'Edappadi K. Palaniswami'
  },
  {
    id: 3,
    short_name: 'INC',
    name_en: 'Indian National Congress',
    name_ta: 'இந்திய தேசிய காங்கிரஸ்',
    founded_year: 1885,
    party_type: 'national',
    is_active: true,
    symbol: 'Hand',
    primary_color: '#1E40AF',
    description_en: 'India\'s oldest political party, INC has played a significant role in Tamil Nadu politics.',
    description_ta: 'இந்தியாவின் மிகப் பழமையான அரசியல் கட்சியான காங்கிரஸ், தமிழ்நாடு அரசியலில் முக்கிய பங்கு வகித்துள்ளது.',
    logo_url: '/images/parties/inc-logo.png',
    strongholds: ['Kanyakumari', 'Vilavancode', 'Nagercoil', 'Sivaganga'],
    alliance_history: ['UPA', 'DMK alliance'],
    website: 'https://inc.in',
    headquarters: '24, Akbar Road, New Delhi',
    current_leader: 'Mallikarjun Kharge'
  },
  {
    id: 4,
    short_name: 'BJP',
    name_en: 'Bharatiya Janata Party',
    name_ta: 'பாரதீய ஜனதா கட்சி',
    founded_year: 1980,
    party_type: 'national',
    is_active: true,
    symbol: 'Lotus',
    primary_color: '#FF8C00',
    description_en: 'India\'s largest political party by membership, BJP has been expanding its presence in Tamil Nadu.',
    description_ta: 'உறுப்பினர்களின் எண்ணிக்கையில் இந்தியாவின் மிகப்பெரிய அரசியல் கட்சியான பாஜக, தமிழ்நாட்டில் தனது இருப்பை விரிவுபடுத்துகிறது.',
    logo_url: '/images/parties/bjp-logo.png',
    strongholds: ['Modakurichi', 'Coimbatore South', 'Kanyakumari'],
    alliance_history: ['NDA', 'AIADMK alliance'],
    website: 'https://bjp.org',
    headquarters: '6-A, Deen Dayal Upadhyaya Marg, New Delhi',
    current_leader: 'J.P. Nadda'
  },
  {
    id: 5,
    short_name: 'PMK',
    name_en: 'Pattali Makkal Katchi',
    name_ta: 'பட்டாலி மக்கள் கட்சி',
    founded_year: 1989,
    party_type: 'regional',
    is_active: true,
    symbol: 'Mango',
    primary_color: '#8B4513',
    description_en: 'PMK represents the Vanniyar community and has significant influence in northern Tamil Nadu.',
    description_ta: 'வன்னியர் சமுதாயத்தை பிரதிநிதித்துவப்படுத்தும் பாமக, வடக்கு தமிழ்நாட்டில் குறிப்பிடத்தக்க செல்வாக்கு பெற்றுள்ளது.',
    logo_url: '/images/parties/pmk-logo.png',
    strongholds: ['Dharmapuri', 'Krishnagiri', 'Vellore', 'Tiruvannamalai'],
    alliance_history: ['DMK alliance', 'AIADMK alliance', 'NDA'],
    website: 'https://pmk.in',
    headquarters: 'Vanniyar Sangam Building, Chennai',
    current_leader: 'Anbumani Ramadoss'
  },
  {
    id: 6,
    short_name: 'MDMK',
    name_en: 'Marumalarchi Dravida Munnetra Kazhagam',
    name_ta: 'மறுமலர்ச்சி திராவிட முன்னேற்றக் கழகம்',
    founded_year: 1994,
    party_type: 'regional',
    is_active: true,
    symbol: 'Top',
    primary_color: '#800080',
    description_en: 'Founded by Vaiko, MDMK is known for its pro-Tamil and pro-Sri Lankan Tamil stance.',
    description_ta: 'வைகோவால் நிறுவப்பட்ட மதிமுக, தமிழ் சார்பு மற்றும் இலங்கை தமிழர்களுக்கு ஆதரவான நிலைப்பாட்டிற்கு பெயர் பெற்றது.',
    logo_url: '/images/parties/mdmk-logo.png',
    strongholds: ['Sivakasi', 'Nilgiris', 'Erode'],
    alliance_history: ['DMK alliance', 'Left Front'],
    website: 'https://mdmk.org.in',
    headquarters: 'Kalaignar Arivalayam, Chennai',
    current_leader: 'Vaiko'
  },
  {
    id: 7,
    short_name: 'VCK',
    name_en: 'Viduthalai Chiruthaigal Katchi',
    name_ta: 'விடுதலை சிறுத்தைகள் கட்சி',
    founded_year: 1992,
    party_type: 'regional',
    is_active: true,
    symbol: 'Pot',
    primary_color: '#000080',
    description_en: 'VCK represents Dalit interests and has been an important ally in Tamil Nadu politics.',
    description_ta: 'தலித் நலன்களை பிரதிநிதித்துவப்படுத்தும் விசிக, தமிழ்நாடு அரசியலில் முக்கிய கூட்டாளியாக உள்ளது.',
    logo_url: '/images/parties/vck-logo.png',
    strongholds: ['Villupuram', 'Chidambaram', 'Tindivanam'],
    alliance_history: ['DMK alliance'],
    website: 'https://vck.in',
    headquarters: 'Periyar Thidal, Chennai',
    current_leader: 'Thol. Thirumavalavan'
  },
  {
    id: 8,
    short_name: 'TVK',
    name_en: 'Tamilaga Vettri Kazhagam',
    name_ta: 'தமிழக வெற்றி கழகம்',
    founded_year: 2023,
    party_type: 'regional',
    is_active: true,
    symbol: 'Elephant',
    primary_color: '#8A2BE2',
    description_en: 'Founded by actor Vijay, TVK is the newest political party in Tamil Nadu.',
    description_ta: 'நடிகர் விஜயால் நிறுவப்பட்ட தவிக, தமிழ்நாட்டின் புதிய அரசியல் கட்சியாகும்.',
    logo_url: '/images/parties/tvk-logo.png',
    strongholds: ['Chennai South', 'Neyveli'],
    alliance_history: ['Independent'],
    website: 'https://tvk.party',
    headquarters: 'Panaiyur, Chennai',
    current_leader: 'Vijay'
  },
  {
    id: 9,
    short_name: 'NTK',
    name_en: 'Naam Tamilar Katchi',
    name_ta: 'நாம் தமிழர் கட்சி',
    founded_year: 2010,
    party_type: 'regional',
    is_active: true,
    symbol: 'Mike',
    primary_color: '#DC143C',
    description_en: 'NTK advocates for Tamil nationalism and independent Tamil Nadu.',
    description_ta: 'என்டிகே தமிழ் தேசியவாதம் மற்றும் சுதந்திர தமிழ்நாட்டிற்கு வழிகாட்டுகிறது.',
    logo_url: '/images/parties/ntk-logo.png',
    strongholds: ['Various constituencies'],
    alliance_history: ['Independent'],
    website: 'https://naamtamilarkatchi.com',
    headquarters: 'Seeman Nagar, Chennai',
    current_leader: 'Seeman'
  },
  {
    id: 10,
    short_name: 'DMDK',
    name_en: 'Desiya Murpokku Dravida Kazhagam',
    name_ta: 'தேசிய முற்போக்கு திராவிட கழகம்',
    founded_year: 2005,
    party_type: 'regional',
    is_active: true,
    symbol: 'Murasu',
    primary_color: '#228B22',
    description_en: 'Founded by actor-politician Vijayakanth, DMDK has been a significant third force.',
    description_ta: 'நடிகர்-அரசியல்வாதி விஜயகாந்தால் நிறுவப்பட்ட தேமுதிக, குறிப்பிடத்தக்க மூன்றாம் சக்தியாக இருந்துள்ளது.',
    logo_url: '/images/parties/dmdk-logo.png',
    strongholds: ['Rishivandiyam', 'Vridhachalam'],
    alliance_history: ['AIADMK alliance', 'PWF'],
    website: 'https://dmdk.in',
    headquarters: 'Captain House, Chennai',
    current_leader: 'Premalatha Vijayakanth'
  }
];

// Mock performance data for parties
export const mockPartyPerformance = {
  1: { // DMK
    totalContests: 1847,
    totalWins: 982,
    winPercentage: 53.2,
    bestYear: { year: 1971, seats: 184, voteShare: 48.4 },
    worstYear: { year: 1991, seats: 2, voteShare: 24.1 },
    avgVoteShare: 32.4,
    peakPeriods: ['1967-1976', '1996-2011', '2021-present']
  },
  2: { // AIADMK
    totalContests: 1184,
    totalWins: 756,
    winPercentage: 63.9,
    bestYear: { year: 1991, seats: 164, voteShare: 36.2 },
    worstYear: { year: 1996, seats: 4, voteShare: 30.2 },
    avgVoteShare: 34.8,
    peakPeriods: ['1977-1996', '2001-2016']
  },
  3: { // INC
    totalContests: 2156,
    totalWins: 831,
    winPercentage: 38.5,
    bestYear: { year: 1957, seats: 161, voteShare: 46.1 },
    worstYear: { year: 2021, seats: 18, voteShare: 2.8 },
    avgVoteShare: 25.1,
    peakPeriods: ['1952-1967']
  },
  4: { // BJP
    totalContests: 234,
    totalWins: 6,
    winPercentage: 2.6,
    bestYear: { year: 2021, seats: 4, voteShare: 2.6 },
    worstYear: { year: 2006, seats: 0, voteShare: 2.5 },
    avgVoteShare: 3.2,
    peakPeriods: ['2021-present']
  },
  5: { // PMK
    totalContests: 156,
    totalWins: 35,
    winPercentage: 22.4,
    bestYear: { year: 2006, seats: 18, voteShare: 5.2 },
    worstYear: { year: 2016, seats: 1, voteShare: 5.3 },
    avgVoteShare: 5.3,
    peakPeriods: ['2001-2006']
  }
};

// Regional performance data
export const mockRegionalData = {
  'Chennai': {
    DMK: { wins: 45, contests: 67 },
    AIADMK: { wins: 22, contests: 67 },
    INC: { wins: 15, contests: 45 },
    BJP: { wins: 1, contests: 12 }
  },
  'Coimbatore': {
    AIADMK: { wins: 32, contests: 45 },
    DMK: { wins: 13, contests: 45 },
    BJP: { wins: 2, contests: 15 },
    INC: { wins: 5, contests: 23 }
  },
  'Salem': {
    AIADMK: { wins: 28, contests: 34 },
    DMK: { wins: 16, contests: 34 },
    INC: { wins: 8, contests: 25 }
  },
  'Madurai': {
    DMK: { wins: 25, contests: 34 },
    AIADMK: { wins: 19, contests: 34 },
    INC: { wins: 12, contests: 28 }
  }
};

export default mockParties;