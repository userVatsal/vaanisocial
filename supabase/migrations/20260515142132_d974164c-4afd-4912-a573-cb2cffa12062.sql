
-- Notifications table
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id UUID NOT NULL,
  actor_id UUID NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('follow','like','reply','repost')),
  post_id UUID,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_notifications_recipient ON public.notifications (recipient_id, created_at DESC);
CREATE INDEX idx_notifications_unread ON public.notifications (recipient_id) WHERE read_at IS NULL;

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY notifications_select_own ON public.notifications FOR SELECT USING (auth.uid() = recipient_id);
CREATE POLICY notifications_update_own ON public.notifications FOR UPDATE USING (auth.uid() = recipient_id);
CREATE POLICY notifications_delete_own ON public.notifications FOR DELETE USING (auth.uid() = recipient_id);

-- Trigger: follow
CREATE OR REPLACE FUNCTION public.notify_on_follow() RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.follower_id <> NEW.following_id THEN
    INSERT INTO public.notifications (recipient_id, actor_id, type)
    VALUES (NEW.following_id, NEW.follower_id, 'follow');
  END IF;
  RETURN NEW;
END;$$;

CREATE TRIGGER trg_notify_follow AFTER INSERT ON public.follows
FOR EACH ROW EXECUTE FUNCTION public.notify_on_follow();

-- Trigger: like
CREATE OR REPLACE FUNCTION public.notify_on_like() RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE author UUID;
BEGIN
  SELECT user_id INTO author FROM public.posts WHERE id = NEW.post_id;
  IF author IS NOT NULL AND author <> NEW.user_id THEN
    INSERT INTO public.notifications (recipient_id, actor_id, type, post_id)
    VALUES (author, NEW.user_id, 'like', NEW.post_id);
  END IF;
  RETURN NEW;
END;$$;

CREATE TRIGGER trg_notify_like AFTER INSERT ON public.likes
FOR EACH ROW EXECUTE FUNCTION public.notify_on_like();

-- Trigger: repost
CREATE OR REPLACE FUNCTION public.notify_on_repost() RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE author UUID;
BEGIN
  SELECT user_id INTO author FROM public.posts WHERE id = NEW.post_id;
  IF author IS NOT NULL AND author <> NEW.user_id THEN
    INSERT INTO public.notifications (recipient_id, actor_id, type, post_id)
    VALUES (author, NEW.user_id, 'repost', NEW.post_id);
  END IF;
  RETURN NEW;
END;$$;

CREATE TRIGGER trg_notify_repost AFTER INSERT ON public.reposts
FOR EACH ROW EXECUTE FUNCTION public.notify_on_repost();

-- Trigger: reply
CREATE OR REPLACE FUNCTION public.notify_on_reply() RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE parent_author UUID;
BEGIN
  IF NEW.reply_to IS NOT NULL THEN
    SELECT user_id INTO parent_author FROM public.posts WHERE id = NEW.reply_to;
    IF parent_author IS NOT NULL AND parent_author <> NEW.user_id THEN
      INSERT INTO public.notifications (recipient_id, actor_id, type, post_id)
      VALUES (parent_author, NEW.user_id, 'reply', NEW.id);
    END IF;
  END IF;
  RETURN NEW;
END;$$;

CREATE TRIGGER trg_notify_reply AFTER INSERT ON public.posts
FOR EACH ROW EXECUTE FUNCTION public.notify_on_reply();
