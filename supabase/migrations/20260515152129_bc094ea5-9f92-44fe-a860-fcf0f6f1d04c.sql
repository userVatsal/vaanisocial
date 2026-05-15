-- Subscriptions table (Stripe webhook writes here)
CREATE TABLE public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  stripe_subscription_id text NOT NULL UNIQUE,
  stripe_customer_id text NOT NULL,
  product_id text NOT NULL,
  price_id text NOT NULL,
  status text NOT NULL DEFAULT 'active',
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean DEFAULT false,
  environment text NOT NULL DEFAULT 'sandbox',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_subscriptions_user ON public.subscriptions(user_id);
CREATE INDEX idx_subscriptions_stripe ON public.subscriptions(stripe_subscription_id);
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "subs_select_own" ON public.subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "subs_service_all" ON public.subscriptions FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- Agent credits ledger (one row per purchase of credits_100_*)
CREATE TABLE public.agent_credits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  credits_total int NOT NULL,
  credits_used int NOT NULL DEFAULT 0,
  source text NOT NULL DEFAULT 'purchase',
  stripe_session_id text UNIQUE,
  environment text NOT NULL DEFAULT 'sandbox',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_agent_credits_user ON public.agent_credits(user_id);
ALTER TABLE public.agent_credits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "credits_select_own" ON public.agent_credits FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "credits_service_all" ON public.agent_credits FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- Bookmarks with folders (Pro folder feature)
CREATE TABLE public.bookmarks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  post_id uuid NOT NULL,
  folder text NOT NULL DEFAULT 'default',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, post_id)
);
CREATE INDEX idx_bookmarks_user_folder ON public.bookmarks(user_id, folder);
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bookmarks_select_own" ON public.bookmarks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "bookmarks_insert_own" ON public.bookmarks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "bookmarks_update_own" ON public.bookmarks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "bookmarks_delete_own" ON public.bookmarks FOR DELETE USING (auth.uid() = user_id);

-- Post edit history (Pro edit feature)
CREATE TABLE public.post_edits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL,
  user_id uuid NOT NULL,
  previous_content text NOT NULL,
  edited_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_post_edits_post ON public.post_edits(post_id);
ALTER TABLE public.post_edits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "post_edits_select_all" ON public.post_edits FOR SELECT USING (true);
CREATE POLICY "post_edits_insert_own" ON public.post_edits FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Allow post owner to UPDATE their own posts (edits)
CREATE POLICY "posts_update_own" ON public.posts FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
ALTER TABLE public.posts ADD COLUMN edited_at timestamptz;

-- Profile Pro perks
ALTER TABLE public.profiles
  ADD COLUMN is_verified boolean NOT NULL DEFAULT false,
  ADD COLUMN theme_color text,
  ADD COLUMN theme_gradient text,
  ADD COLUMN pro_until timestamptz;

-- Helper function: does the user have an active Pro subscription?
CREATE OR REPLACE FUNCTION public.has_active_pro(_user uuid, _env text DEFAULT 'sandbox')
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.subscriptions
    WHERE user_id = _user
      AND environment = _env
      AND product_id = 'vaani_pro'
      AND (
        (status IN ('active','trialing') AND (current_period_end IS NULL OR current_period_end > now()))
        OR (status = 'canceled' AND current_period_end > now())
      )
  );
$$;