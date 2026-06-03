-- profiles: new columns
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS location text,
  ADD COLUMN IF NOT EXISTS banner_url text,
  ADD COLUMN IF NOT EXISTS notification_prefs jsonb DEFAULT '{"email":true,"push":true,"likes":true,"replies":true,"reposts":true,"follows":true,"mentions":true}'::jsonb,
  ADD COLUMN IF NOT EXISTS preferred_language text,
  ADD COLUMN IF NOT EXISTS tags text[],
  ADD COLUMN IF NOT EXISTS follower_count integer NOT NULL DEFAULT 0;

-- posts: new columns
ALTER TABLE public.posts
  ADD COLUMN IF NOT EXISTS poll_data jsonb,
  ADD COLUMN IF NOT EXISTS quote_of uuid,
  ADD COLUMN IF NOT EXISTS is_pinned boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS video_url text;

CREATE INDEX IF NOT EXISTS idx_posts_quote_of ON public.posts(quote_of);
CREATE INDEX IF NOT EXISTS idx_posts_user_pinned ON public.posts(user_id, is_pinned) WHERE is_pinned = true;

-- sabhas: visual customisation
ALTER TABLE public.sabhas
  ADD COLUMN IF NOT EXISTS banner_url text,
  ADD COLUMN IF NOT EXISTS icon_emoji text;

-- messages: image support
ALTER TABLE public.messages
  ADD COLUMN IF NOT EXISTS image_url text;

-- bookmark_folders table
CREATE TABLE IF NOT EXISTS public.bookmark_folders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, name)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.bookmark_folders TO authenticated;
GRANT ALL ON public.bookmark_folders TO service_role;

ALTER TABLE public.bookmark_folders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "bookmark_folders_select_own" ON public.bookmark_folders
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "bookmark_folders_insert_own" ON public.bookmark_folders
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "bookmark_folders_update_own" ON public.bookmark_folders
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "bookmark_folders_delete_own" ON public.bookmark_folders
  FOR DELETE USING (auth.uid() = user_id);

-- Follower count maintenance
CREATE OR REPLACE FUNCTION public.sync_follower_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.profiles SET follower_count = follower_count + 1 WHERE id = NEW.following_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.profiles SET follower_count = GREATEST(follower_count - 1, 0) WHERE id = OLD.following_id;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS follows_sync_count_ins ON public.follows;
DROP TRIGGER IF EXISTS follows_sync_count_del ON public.follows;
CREATE TRIGGER follows_sync_count_ins AFTER INSERT ON public.follows
  FOR EACH ROW EXECUTE FUNCTION public.sync_follower_count();
CREATE TRIGGER follows_sync_count_del AFTER DELETE ON public.follows
  FOR EACH ROW EXECUTE FUNCTION public.sync_follower_count();

-- Backfill follower counts
UPDATE public.profiles p SET follower_count = COALESCE((
  SELECT count(*) FROM public.follows f WHERE f.following_id = p.id
), 0);