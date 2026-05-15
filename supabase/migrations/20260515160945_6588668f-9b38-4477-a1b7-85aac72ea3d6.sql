ALTER TABLE public.companies
  ADD COLUMN IF NOT EXISTS category text,
  ADD COLUMN IF NOT EXISTS stage text,
  ADD COLUMN IF NOT EXISTS city text;

CREATE INDEX IF NOT EXISTS idx_companies_category ON public.companies(category);
CREATE INDEX IF NOT EXISTS idx_companies_stage ON public.companies(stage);
CREATE INDEX IF NOT EXISTS idx_companies_city ON public.companies(city);
CREATE INDEX IF NOT EXISTS idx_companies_launching_at ON public.companies(launching_at);
CREATE INDEX IF NOT EXISTS idx_companies_created_at ON public.companies(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_company_upvotes_created_at ON public.company_upvotes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_company_upvotes_company_created ON public.company_upvotes(company_id, created_at DESC);