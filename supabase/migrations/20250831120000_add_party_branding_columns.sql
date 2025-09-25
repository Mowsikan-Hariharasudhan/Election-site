-- Add party branding columns to parties table
-- This migration adds columns for storing party visual identity data

ALTER TABLE parties 
ADD COLUMN IF NOT EXISTS primary_color VARCHAR(7) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS secondary_color VARCHAR(7) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS icon_name VARCHAR(50) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS logo_url TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS symbol_description TEXT DEFAULT NULL;

-- Add comments for documentation
COMMENT ON COLUMN parties.primary_color IS 'Primary brand color in hex format (e.g., #FF0000)';
COMMENT ON COLUMN parties.secondary_color IS 'Secondary brand color in hex format (e.g., #00FF00)';
COMMENT ON COLUMN parties.icon_name IS 'Icon name from the icon library (e.g., Sun, Leaf, Hand)';
COMMENT ON COLUMN parties.logo_url IS 'URL to party logo image';
COMMENT ON COLUMN parties.symbol_description IS 'Text description of party symbol';

-- Update existing parties with their known branding data
UPDATE parties SET 
  primary_color = '#DC2626',
  secondary_color = '#FEE2E2',
  icon_name = 'Sun',
  symbol_description = 'Rising Sun'
WHERE short_name = 'DMK';

UPDATE parties SET 
  primary_color = '#16A34A',
  secondary_color = '#DCFCE7',
  icon_name = 'Leaf',
  symbol_description = 'Two Leaves'
WHERE short_name = 'AIADMK';

UPDATE parties SET 
  primary_color = '#2563EB',
  secondary_color = '#DBEAFE',
  icon_name = 'Hand',
  symbol_description = 'Hand'
WHERE short_name = 'INC';

UPDATE parties SET 
  primary_color = '#EA580C',
  secondary_color = '#FED7AA',
  icon_name = 'Flower2',
  symbol_description = 'Lotus'
WHERE short_name = 'BJP';

UPDATE parties SET 
  primary_color = '#CA8A04',
  secondary_color = '#FEF3C7',
  icon_name = 'Cherry',
  symbol_description = 'Mango'
WHERE short_name = 'PMK';

UPDATE parties SET 
  primary_color = '#9333EA',
  secondary_color = '#F3E8FF',
  icon_name = 'Star',
  symbol_description = 'Star'
WHERE short_name = 'MDMK';

UPDATE parties SET 
  primary_color = '#1D4ED8',
  secondary_color = '#DBEAFE',
  icon_name = 'Mountain',
  symbol_description = 'Pot'
WHERE short_name = 'VCK';

UPDATE parties SET 
  primary_color = '#0D9488',
  secondary_color = '#CCFBF1',
  icon_name = 'Shield',
  symbol_description = 'Eagle'
WHERE short_name = 'DMDK';

UPDATE parties SET 
  primary_color = '#4F46E5',
  secondary_color = '#E0E7FF',
  icon_name = 'Zap',
  symbol_description = 'Thunder'
WHERE short_name = 'TVK';

UPDATE parties SET 
  primary_color = '#DB2777',
  secondary_color = '#FCE7F3',
  icon_name = 'Flag',
  symbol_description = 'Flag'
WHERE short_name = 'NTK';

-- Create index for faster lookups by short_name
CREATE INDEX IF NOT EXISTS idx_parties_short_name ON parties(short_name);

-- Add constraint to ensure primary_color follows hex format
ALTER TABLE parties ADD CONSTRAINT check_primary_color_format 
CHECK (primary_color IS NULL OR primary_color ~ '^#[0-9A-Fa-f]{6}$');

ALTER TABLE parties ADD CONSTRAINT check_secondary_color_format 
CHECK (secondary_color IS NULL OR secondary_color ~ '^#[0-9A-Fa-f]{6}$');
