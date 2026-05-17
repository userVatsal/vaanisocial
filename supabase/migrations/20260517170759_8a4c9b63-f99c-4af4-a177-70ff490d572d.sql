
-- 1. post_edits: restrict SELECT to post author (and editor)
DROP POLICY IF EXISTS post_edits_select_all ON public.post_edits;
CREATE POLICY post_edits_select_author ON public.post_edits
  FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.posts p
      WHERE p.id = post_edits.post_id AND p.user_id = auth.uid()
    )
  );

-- 2. agent_api_keys: add DELETE policy for owners
CREATE POLICY agent_api_keys_delete_owner ON public.agent_api_keys
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.agents a
      WHERE a.id = agent_api_keys.agent_id
        AND (
          a.owner_user_id = auth.uid()
          OR EXISTS (
            SELECT 1 FROM public.companies c
            WHERE c.id = a.owner_company_id AND c.creator_id = auth.uid()
          )
        )
    )
  );

-- 3. Set search_path on email queue helpers
ALTER FUNCTION public.enqueue_email(text, jsonb) SET search_path = public, pgmq;
ALTER FUNCTION public.move_to_dlq(text, text, bigint, jsonb) SET search_path = public, pgmq;
ALTER FUNCTION public.delete_email(text, bigint) SET search_path = public, pgmq;
ALTER FUNCTION public.read_email_batch(text, integer, integer) SET search_path = public, pgmq;

-- 4. Revoke EXECUTE from anon/authenticated for internal SECURITY DEFINER functions
-- Email queue helpers (service_role only)
REVOKE EXECUTE ON FUNCTION public.enqueue_email(text, jsonb) FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb) FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.delete_email(text, bigint) FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.read_email_batch(text, integer, integer) FROM anon, authenticated, public;

-- Trigger-only functions (never called directly)
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.notify_on_reply() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.notify_on_repost() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.notify_on_follow() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.notify_on_like() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.notify_on_mention() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.touch_conversation() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.auto_verify_pro() FROM anon, authenticated, public;

-- Helper functions used only inside RLS policies
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.has_active_pro(uuid, text) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.is_conversation_participant(uuid, uuid) FROM anon, public;

-- 5. Restrict file listing on public buckets (direct URL reads still work because buckets are public)
DROP POLICY IF EXISTS "Avatar images are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Post images are publicly accessible" ON storage.objects;

CREATE POLICY "Avatars: owners can list own"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Post images: owners can list own"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'post-images' AND auth.uid()::text = (storage.foldername(name))[1]);
