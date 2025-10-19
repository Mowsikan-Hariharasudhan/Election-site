-- =====================================================
-- SUPABASE EDGE FUNCTION FOR SMS OTP
-- =====================================================
-- This creates a database function to store edge function URL

-- Create a table to store configuration (optional but recommended)
CREATE TABLE IF NOT EXISTS app_config (
    id SERIAL PRIMARY KEY,
    key VARCHAR(255) UNIQUE NOT NULL,
    value TEXT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert edge function URL (update after deploying edge function)
INSERT INTO app_config (key, value) 
VALUES ('edge_function_send_otp', 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/send-otp')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- Grant access
GRANT SELECT ON app_config TO anon, authenticated;

-- Enable RLS
ALTER TABLE app_config ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read config
CREATE POLICY "Anyone can read config"
    ON app_config FOR SELECT
    USING (true);
