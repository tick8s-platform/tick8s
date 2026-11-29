-- District artists roster, star ratings, and creator follows.

CREATE TABLE IF NOT EXISTS public.artists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug varchar(100) UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name varchar(160) NOT NULL,
  role_title varchar(160) NOT NULL,
  genre varchar(120) NOT NULL,
  initials varchar(4) NOT NULL,
  district varchar(100) NOT NULL,
  state varchar(100) NOT NULL DEFAULT 'Bihar',
  bio text NOT NULL DEFAULT '',
  expertise jsonb NOT NULL DEFAULT '[]'::jsonb,
  languages text[] NOT NULL DEFAULT '{}',
  set_duration varchar(80) NOT NULL DEFAULT '60 min live set',
  instagram_handle varchar(100),
  image_url text,
  tone text NOT NULL DEFAULT 'mint' CHECK (tone IN ('mint', 'amber', 'blue')),
  featured_carousel boolean NOT NULL DEFAULT false,
  past_appearances jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_verified boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.artist_stars (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id uuid NOT NULL REFERENCES public.artists(id) ON DELETE CASCADE,
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  client_key varchar(80) NOT NULL CHECK (client_key ~ '^[A-Za-z0-9_-]{8,80}$'),
  stars smallint NOT NULL CHECK (stars BETWEEN 1 AND 5),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (artist_id, client_key)
);

CREATE TABLE IF NOT EXISTS public.artist_follows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id uuid NOT NULL REFERENCES public.artists(id) ON DELETE CASCADE,
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  client_key varchar(80) NOT NULL CHECK (client_key ~ '^[A-Za-z0-9_-]{8,80}$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (artist_id, client_key)
);

CREATE INDEX IF NOT EXISTS artists_district_idx ON public.artists(district);
CREATE INDEX IF NOT EXISTS artists_name_trgm_idx ON public.artists USING gin(name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS artist_stars_artist_idx ON public.artist_stars(artist_id);
CREATE INDEX IF NOT EXISTS artist_follows_artist_idx ON public.artist_follows(artist_id);

CREATE TRIGGER touch_updated_at_artists
  BEFORE UPDATE ON public.artists
  FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();

CREATE TRIGGER touch_updated_at_artist_stars
  BEFORE UPDATE ON public.artist_stars
  FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();

ALTER TABLE public.artists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artist_stars ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artist_follows ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.artists, public.artist_stars, public.artist_follows FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.artists TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.artist_stars, public.artist_follows TO authenticated;
GRANT ALL ON public.artists, public.artist_stars, public.artist_follows TO service_role;

CREATE POLICY artists_public_read ON public.artists
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY artist_stars_self ON public.artist_stars
  FOR ALL TO authenticated
  USING (user_id = private.current_user_id())
  WITH CHECK (user_id = private.current_user_id());

CREATE POLICY artist_follows_self ON public.artist_follows
  FOR ALL TO authenticated
  USING (user_id = private.current_user_id())
  WITH CHECK (user_id = private.current_user_id());
