-- 1. posts: image_url
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS image_url text;

-- 2. profiles: onboarded_at
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS onboarded_at timestamptz;

-- 3. post-images bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('post-images', 'post-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for post-images
DROP POLICY IF EXISTS "Post images are publicly viewable" ON storage.objects;
CREATE POLICY "Post images are publicly viewable"
ON storage.objects FOR SELECT
USING (bucket_id = 'post-images');

DROP POLICY IF EXISTS "Users can upload their own post images" ON storage.objects;
CREATE POLICY "Users can upload their own post images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'post-images'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Users can delete their own post images" ON storage.objects;
CREATE POLICY "Users can delete their own post images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'post-images'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Also ensure avatars bucket has upload policies (was created but may lack them)
DROP POLICY IF EXISTS "Avatars are publicly viewable" ON storage.objects;
CREATE POLICY "Avatars are publicly viewable"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Users can upload their own avatar" ON storage.objects;
CREATE POLICY "Users can upload their own avatar"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Users can update their own avatar" ON storage.objects;
CREATE POLICY "Users can update their own avatar"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'avatars'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- 4. Mention notifications
CREATE OR REPLACE FUNCTION public.notify_on_mention()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  mention_username text;
  mentioned_id uuid;
  seen uuid[] := ARRAY[]::uuid[];
BEGIN
  FOR mention_username IN
    SELECT DISTINCT lower(substring(m[1] from 2))
    FROM regexp_matches(NEW.content, '(@[a-zA-Z0-9_]{3,20})', 'g') AS m
  LOOP
    SELECT id INTO mentioned_id
    FROM public.profiles
    WHERE username = mention_username
    LIMIT 1;

    IF mentioned_id IS NOT NULL
       AND mentioned_id <> NEW.user_id
       AND NOT (mentioned_id = ANY(seen)) THEN
      INSERT INTO public.notifications (recipient_id, actor_id, type, post_id)
      VALUES (mentioned_id, NEW.user_id, 'mention', NEW.id);
      seen := array_append(seen, mentioned_id);
    END IF;
  END LOOP;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS posts_notify_on_mention ON public.posts;
CREATE TRIGGER posts_notify_on_mention
AFTER INSERT ON public.posts
FOR EACH ROW
EXECUTE FUNCTION public.notify_on_mention();

-- Index to make @username lookups fast
CREATE INDEX IF NOT EXISTS profiles_username_idx ON public.profiles (username);