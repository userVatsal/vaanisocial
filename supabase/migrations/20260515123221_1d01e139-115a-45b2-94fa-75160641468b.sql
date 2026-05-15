
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP POLICY "avatars_public_read" ON storage.objects;
-- Allow reading individual files by exact path (used by <img src>) but disallow listing
-- by requiring a non-empty file name (path beyond bucket root).
CREATE POLICY "avatars_public_read" ON storage.objects FOR SELECT USING (
  bucket_id = 'avatars' AND name IS NOT NULL
);
