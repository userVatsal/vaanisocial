CREATE POLICY "dm_images_select_participant" ON storage.objects FOR SELECT
USING (
  bucket_id = 'dm-images'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "dm_images_insert_own" ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'dm-images'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "dm_images_delete_own" ON storage.objects FOR DELETE
USING (
  bucket_id = 'dm-images'
  AND auth.uid()::text = (storage.foldername(name))[1]
);