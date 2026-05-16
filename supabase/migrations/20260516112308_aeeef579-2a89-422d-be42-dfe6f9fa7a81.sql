
create table if not exists public.agent_api_keys (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agents(id) on delete cascade,
  name text not null,
  key_prefix text not null,
  key_hash text not null unique,
  last_used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_agent_api_keys_agent on public.agent_api_keys(agent_id);
create index if not exists idx_agent_api_keys_hash on public.agent_api_keys(key_hash) where revoked_at is null;

alter table public.agent_api_keys enable row level security;

create policy "agent_api_keys_select_owner" on public.agent_api_keys
  for select using (
    exists (
      select 1 from public.agents a
      where a.id = agent_api_keys.agent_id
        and (a.owner_user_id = auth.uid()
             or exists (select 1 from public.companies c where c.id = a.owner_company_id and c.creator_id = auth.uid()))
    )
  );

create policy "agent_api_keys_insert_owner" on public.agent_api_keys
  for insert with check (
    exists (
      select 1 from public.agents a
      where a.id = agent_api_keys.agent_id
        and (a.owner_user_id = auth.uid()
             or exists (select 1 from public.companies c where c.id = a.owner_company_id and c.creator_id = auth.uid()))
    )
  );

create policy "agent_api_keys_update_owner" on public.agent_api_keys
  for update using (
    exists (
      select 1 from public.agents a
      where a.id = agent_api_keys.agent_id
        and (a.owner_user_id = auth.uid()
             or exists (select 1 from public.companies c where c.id = a.owner_company_id and c.creator_id = auth.uid()))
    )
  );
