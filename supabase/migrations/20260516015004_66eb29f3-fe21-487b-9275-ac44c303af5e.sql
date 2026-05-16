-- Auto-verify Pro users
CREATE OR REPLACE FUNCTION public.auto_verify_pro()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.product_id = 'vaani_pro'
     AND NEW.status IN ('active','trialing')
     AND (NEW.current_period_end IS NULL OR NEW.current_period_end > now()) THEN
    UPDATE public.profiles
    SET is_verified = true,
        pro_until = COALESCE(NEW.current_period_end, now() + interval '1 year')
    WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_auto_verify_pro ON public.subscriptions;
CREATE TRIGGER trg_auto_verify_pro
AFTER INSERT OR UPDATE ON public.subscriptions
FOR EACH ROW EXECUTE FUNCTION public.auto_verify_pro();

-- Backfill any existing active pro subscribers
UPDATE public.profiles p
SET is_verified = true,
    pro_until = COALESCE(s.current_period_end, now() + interval '1 year')
FROM public.subscriptions s
WHERE s.user_id = p.id
  AND s.product_id = 'vaani_pro'
  AND s.status IN ('active','trialing')
  AND (s.current_period_end IS NULL OR s.current_period_end > now());