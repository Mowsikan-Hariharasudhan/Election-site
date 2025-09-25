-- Migration: Add party_themes table for audio metadata

CREATE TABLE IF NOT EXISTS public.party_themes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  short_name TEXT NOT NULL REFERENCES public.parties(short_name) ON DELETE CASCADE,
  title_en TEXT NOT NULL,
  title_ta TEXT NOT NULL,
  artist_en TEXT NOT NULL,
  artist_ta TEXT NOT NULL,
  duration INTEGER NOT NULL,
  audio_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Seed sample theme data
INSERT INTO public.party_themes (short_name, title_en, title_ta, artist_en, artist_ta, duration, audio_url) VALUES
('DMK', 'Arise Tamil People', 'எழுக தமிழ் மக்களே', 'DMK Cultural Wing', 'திமுக கலை அணி', 245, '/assets/audio/dmk-theme.mp3'),
('AIADMK', 'Golden Era Song', 'பொன்னான காலம்', 'AIADMK Artists', 'அதிமுக கலைஞர்கள்', 198, '/assets/audio/aiadmk-theme.mp3'),
('INC', 'Unity March', 'ஒற்றுமை பாடல்', 'Congress Musicians', 'காங்கிரஸ் இசைக்கலைஞர்கள்', 167, '/assets/audio/inc-theme.mp3'),
('BJP', 'Lotus Blooms', 'தாமரை மலர்கிறது', 'BJP Cultural Team', 'பாஜக கலைக்குழு', 189, '/assets/audio/bjp-theme.mp3'),
('PMK', 'Vanniyar Pride', 'வன்னியர் பெருமை', 'PMK Singers', 'பமக பாடகர்கள்', 156, '/assets/audio/pmk-theme.mp3');
