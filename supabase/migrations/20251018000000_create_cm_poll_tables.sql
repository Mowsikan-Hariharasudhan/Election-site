-- =====================================================
-- CM CANDIDATE POLL SYSTEM
-- =====================================================
-- This migration creates tables for the CM candidate polling feature
-- Run this in Supabase SQL Editor

-- Table: cm_candidates
-- Stores all CM candidates for the poll
CREATE TABLE IF NOT EXISTS cm_candidates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    name_tamil VARCHAR(255) NOT NULL,
    party_name VARCHAR(255) NOT NULL,
    party_name_tamil VARCHAR(255) NOT NULL,
    party_symbol_url TEXT,
    candidate_image_url TEXT,
    display_order INTEGER DEFAULT 999,
    is_featured BOOLEAN DEFAULT false, -- true for the top 4 candidates
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: cm_poll_votes
-- Stores all votes cast in the poll
CREATE TABLE IF NOT EXISTS cm_poll_votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID NOT NULL REFERENCES cm_candidates(id) ON DELETE CASCADE,
    mobile_number VARCHAR(15) NOT NULL,
    mobile_hash VARCHAR(64) NOT NULL, -- Hashed version for privacy
    voted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ip_address INET,
    user_agent TEXT,
    UNIQUE(mobile_hash) -- Ensure one vote per mobile number
);

-- Table: cm_poll_otp
-- Stores OTP verification codes (temporary)
CREATE TABLE IF NOT EXISTS cm_poll_otp (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mobile_number VARCHAR(15) NOT NULL,
    otp_code VARCHAR(6) NOT NULL,
    is_verified BOOLEAN DEFAULT false,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    attempts INTEGER DEFAULT 0
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_cm_poll_votes_candidate ON cm_poll_votes(candidate_id);
CREATE INDEX IF NOT EXISTS idx_cm_poll_votes_mobile_hash ON cm_poll_votes(mobile_hash);
CREATE INDEX IF NOT EXISTS idx_cm_poll_votes_voted_at ON cm_poll_votes(voted_at);
CREATE INDEX IF NOT EXISTS idx_cm_poll_otp_mobile ON cm_poll_otp(mobile_number);
CREATE INDEX IF NOT EXISTS idx_cm_poll_otp_expires ON cm_poll_otp(expires_at);
CREATE INDEX IF NOT EXISTS idx_cm_candidates_display_order ON cm_candidates(display_order);
CREATE INDEX IF NOT EXISTS idx_cm_candidates_featured ON cm_candidates(is_featured);

-- Function: Clean up expired OTPs (run periodically)
CREATE OR REPLACE FUNCTION cleanup_expired_otps()
RETURNS void AS $$
BEGIN
    DELETE FROM cm_poll_otp WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Function: Get poll results with vote counts
CREATE OR REPLACE FUNCTION get_cm_poll_results()
RETURNS TABLE (
    candidate_id UUID,
    candidate_name VARCHAR,
    candidate_name_tamil VARCHAR,
    party_name VARCHAR,
    party_name_tamil VARCHAR,
    party_symbol_url TEXT,
    candidate_image_url TEXT,
    vote_count BIGINT,
    vote_percentage NUMERIC,
    display_order INTEGER,
    is_featured BOOLEAN
) AS $$
DECLARE
    total_votes BIGINT;
BEGIN
    -- Get total votes
    SELECT COUNT(*) INTO total_votes FROM cm_poll_votes;
    
    -- Return results with percentages
    RETURN QUERY
    SELECT 
        c.id,
        c.name,
        c.name_tamil,
        c.party_name,
        c.party_name_tamil,
        c.party_symbol_url,
        c.candidate_image_url,
        COALESCE(COUNT(v.id), 0) as vote_count,
        CASE 
            WHEN total_votes > 0 THEN ROUND((COALESCE(COUNT(v.id), 0)::NUMERIC / total_votes::NUMERIC) * 100, 2)
            ELSE 0
        END as vote_percentage,
        c.display_order,
        c.is_featured
    FROM cm_candidates c
    LEFT JOIN cm_poll_votes v ON c.id = v.candidate_id
    GROUP BY c.id, c.name, c.name_tamil, c.party_name, c.party_name_tamil, 
             c.party_symbol_url, c.candidate_image_url, c.display_order, c.is_featured
    ORDER BY vote_count DESC, c.display_order ASC;
END;
$$ LANGUAGE plpgsql;

-- Enable Row Level Security (RLS)
ALTER TABLE cm_candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE cm_poll_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE cm_poll_otp ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Allow read access to everyone
CREATE POLICY "Anyone can view cm_candidates"
    ON cm_candidates FOR SELECT
    USING (true);

CREATE POLICY "Anyone can view poll results"
    ON cm_poll_votes FOR SELECT
    USING (true);

-- RLS Policies: Allow insert for voting (will be validated by function)
CREATE POLICY "Anyone can insert votes"
    ON cm_poll_votes FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Anyone can insert OTP"
    ON cm_poll_otp FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Anyone can update their OTP"
    ON cm_poll_otp FOR UPDATE
    USING (true);

-- Insert sample CM candidates data
INSERT INTO cm_candidates (name, name_tamil, party_name, party_name_tamil, party_symbol_url, display_order, is_featured) VALUES
-- Featured candidates (Top 4)
('M.K. Stalin', 'மு.க. ஸ்டாலின்', 'Dravida Munnetra Kazhagam', 'திராவிட முன்னேற்ற கழகம்', '/assets/images/party-symbols/dmk.png', 1, true),
('Edappadi K. Palaniswami', 'எடப்பாடி கே. பழனிசாமி', 'All India Anna Dravida Munnetra Kazhagam', 'அனைத்திந்திய அண்ணா திராவிட முன்னேற்ற கழகம்', '/assets/images/party-symbols/aiadmk.png', 2, true),
('Vijay', 'விஜய்', 'Tamilaga Vettri Kazhagam', 'தமிழக வெற்றி கழகம்', '/assets/images/party-symbols/tvk.png', 3, true),
('Seeman', 'சீமான்', 'Naam Tamilar Katchi', 'நாம் தமிழர் கட்சி', '/assets/images/party-symbols/ntk.png', 4, true),

-- Other candidates
('Anbumani Ramadoss', 'அன்புமணி ராமதாஸ்', 'Pattali Makkal Katchi', 'பாட்டாளி மக்கள் கட்சி', '/assets/images/party-symbols/pmk.png', 5, false),
('Thirumavalavan', 'திருமாவளவன்', 'Viduthalai Chiruthaigal Katchi', 'விடுதலை சிறுத்தைகள் கட்சி', '/assets/images/party-symbols/vck.png', 6, false),
('K. Annamalai', 'கே. அண்ணாமலை', 'Bharatiya Janata Party', 'பாரதிய ஜனதா கட்சி', '/assets/images/party-symbols/bjp.png', 7, false),
('T.T.V. Dhinakaran', 'டி.டி.வி. தினகரன்', 'Amma Makkal Munnetra Kazhagam', 'அம்மா மக்கள் முன்னேற்ற கழகம்', '/assets/images/party-symbols/ammk.png', 8, false);

-- Grant necessary permissions
GRANT SELECT ON cm_candidates TO anon, authenticated;
GRANT SELECT ON cm_poll_votes TO anon, authenticated;
GRANT INSERT ON cm_poll_votes TO anon, authenticated;
GRANT INSERT, UPDATE ON cm_poll_otp TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_cm_poll_results() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION cleanup_expired_otps() TO anon, authenticated;

-- Create a view for real-time poll results
CREATE OR REPLACE VIEW cm_poll_results_live AS
SELECT * FROM get_cm_poll_results();

GRANT SELECT ON cm_poll_results_live TO anon, authenticated;
