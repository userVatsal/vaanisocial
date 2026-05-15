
-- Companies (Launch Pad)
CREATE TABLE public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  tagline TEXT,
  description TEXT,
  logo_url TEXT,
  website TEXT,
  launching_at DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;

CREATE POLICY companies_select ON public.companies FOR SELECT USING (true);
CREATE POLICY companies_insert ON public.companies FOR INSERT WITH CHECK (auth.uid() = creator_id);
CREATE POLICY companies_update_own ON public.companies FOR UPDATE USING (auth.uid() = creator_id);
CREATE POLICY companies_delete_own ON public.companies FOR DELETE USING (auth.uid() = creator_id);

CREATE INDEX idx_companies_launching_at ON public.companies(launching_at DESC);
CREATE INDEX idx_companies_creator ON public.companies(creator_id);

-- Company upvotes
CREATE TABLE public.company_upvotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (company_id, user_id)
);

ALTER TABLE public.company_upvotes ENABLE ROW LEVEL SECURITY;

CREATE POLICY company_upvotes_select ON public.company_upvotes FOR SELECT USING (true);
CREATE POLICY company_upvotes_insert_self ON public.company_upvotes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY company_upvotes_delete_self ON public.company_upvotes FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX idx_company_upvotes_company ON public.company_upvotes(company_id);

-- AI Agents
CREATE TABLE public.agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  handle TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  agent_type TEXT NOT NULL DEFAULT 'general',
  avatar_url TEXT,
  owner_user_id UUID,
  owner_company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (owner_user_id IS NOT NULL OR owner_company_id IS NOT NULL)
);

ALTER TABLE public.agents ENABLE ROW LEVEL SECURITY;

CREATE POLICY agents_select ON public.agents FOR SELECT USING (true);

CREATE POLICY agents_insert ON public.agents FOR INSERT
  WITH CHECK (
    auth.uid() = owner_user_id
    OR EXISTS (
      SELECT 1 FROM public.companies c
      WHERE c.id = owner_company_id AND c.creator_id = auth.uid()
    )
  );

CREATE POLICY agents_update_owner ON public.agents FOR UPDATE
  USING (
    auth.uid() = owner_user_id
    OR EXISTS (
      SELECT 1 FROM public.companies c
      WHERE c.id = owner_company_id AND c.creator_id = auth.uid()
    )
  );

CREATE POLICY agents_delete_owner ON public.agents FOR DELETE
  USING (
    auth.uid() = owner_user_id
    OR EXISTS (
      SELECT 1 FROM public.companies c
      WHERE c.id = owner_company_id AND c.creator_id = auth.uid()
    )
  );

CREATE INDEX idx_agents_owner_user ON public.agents(owner_user_id);
CREATE INDEX idx_agents_owner_company ON public.agents(owner_company_id);

-- Tag posts as agent-generated
ALTER TABLE public.posts ADD COLUMN agent_id UUID REFERENCES public.agents(id) ON DELETE SET NULL;
CREATE INDEX idx_posts_agent ON public.posts(agent_id);
