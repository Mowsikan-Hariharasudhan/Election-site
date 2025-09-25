-- Update party symbol structure to support image URLs
-- Date: 2025-09-02
-- Purpose: Ensure proper structure for party symbols as image URLs

-- Add missing fields to parties table if they don't exist
ALTER TABLE public.parties 
ADD COLUMN IF NOT EXISTS primary_color TEXT DEFAULT '#3B82F6',
ADD COLUMN IF NOT EXISTS secondary_color TEXT DEFAULT '#1E40AF',
ADD COLUMN IF NOT EXISTS logo_url TEXT,
ADD COLUMN IF NOT EXISTS symbol_description TEXT;

-- Update the symbol_url column to ensure it can store image URLs
-- (Already exists as TEXT, so this is just for clarity)
COMMENT ON COLUMN public.parties.symbol_url IS 'URL to the party symbol image stored in Supabase Storage';
COMMENT ON COLUMN public.parties.logo_url IS 'URL to the party logo image stored in Supabase Storage';
COMMENT ON COLUMN public.parties.primary_color IS 'Primary brand color for the party (hex format)';
COMMENT ON COLUMN public.parties.secondary_color IS 'Secondary brand color for the party (hex format)';
COMMENT ON COLUMN public.parties.symbol_description IS 'Text description of the party symbol for accessibility';

-- Create storage bucket for party assets if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('party-assets', 'party-assets', true)
ON CONFLICT (id) DO NOTHING;

-- Set up RLS policies for party assets bucket
CREATE POLICY IF NOT EXISTS "Party assets are publicly accessible" ON storage.objects
FOR SELECT USING (bucket_id = 'party-assets');

CREATE POLICY IF NOT EXISTS "Authenticated users can upload party assets" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'party-assets' AND auth.role() = 'authenticated');

CREATE POLICY IF NOT EXISTS "Authenticated users can update party assets" ON storage.objects
FOR UPDATE USING (bucket_id = 'party-assets' AND auth.role() = 'authenticated');

CREATE POLICY IF NOT EXISTS "Authenticated users can delete party assets" ON storage.objects
FOR DELETE USING (bucket_id = 'party-assets' AND auth.role() = 'authenticated');

-- Sample data update (optional - remove if you have real data)
-- Update existing parties with sample symbol URLs
UPDATE public.parties 
SET 
  symbol_url = CASE short_name
    WHEN 'DMK' THEN 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Rising_sun_flag_of_Dravida_Munnetra_Kazhagam.svg/120px-Rising_sun_flag_of_Dravida_Munnetra_Kazhagam.svg.png'
    WHEN 'AIADMK' THEN 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Two_leaves_symbol_of_AIADMK.svg/120px-Two_leaves_symbol_of_AIADMK.svg.png'
    WHEN 'INC' THEN 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Indian_National_Congress_hand_logo.png/120px-Indian_National_Congress_hand_logo.png'
    WHEN 'BJP' THEN 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Bharatiya_Janata_Party_logo.svg/120px-Bharatiya_Janata_Party_logo.svg.png'
    WHEN 'PMK' THEN NULL -- Will use fallback icon
    ELSE NULL
  END,
  symbol_description = CASE short_name
    WHEN 'DMK' THEN 'Rising Sun'
    WHEN 'AIADMK' THEN 'Two Leaves'
    WHEN 'INC' THEN 'Hand'
    WHEN 'BJP' THEN 'Lotus'
    WHEN 'PMK' THEN 'Mango'
    ELSE 'Party Symbol'
  END,
  primary_color = CASE short_name
    WHEN 'DMK' THEN '#FF0000'
    WHEN 'AIADMK' THEN '#00FF00'
    WHEN 'INC' THEN '#19AAED'
    WHEN 'BJP' THEN '#FF9933'
    WHEN 'PMK' THEN '#FFFF00'
    ELSE '#3B82F6'
  END,
  secondary_color = CASE short_name
    WHEN 'DMK' THEN '#CC0000'
    WHEN 'AIADMK' THEN '#00CC00'
    WHEN 'INC' THEN '#1488C6'
    WHEN 'BJP' THEN '#FF6600'
    WHEN 'PMK' THEN '#CCCC00'
    ELSE '#1E40AF'
  END
WHERE short_name IN ('DMK', 'AIADMK', 'INC', 'BJP', 'PMK');
