create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.sync_events (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  entity text not null,
  record_id text not null,
  operation_id text not null,
  device_id text,
  payload jsonb not null,
  version int default 1,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, entity, record_id)
);

create index if not exists sync_events_user_entity_idx on public.sync_events(user_id, entity);
create index if not exists sync_events_updated_idx on public.sync_events(updated_at desc);

create table if not exists public.analytics_events (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete cascade,
  event_type text not null,
  payload jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create table if not exists public.ai_responses (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete cascade,
  task text not null,
  prompt_hash text,
  response jsonb not null,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.sync_events enable row level security;
alter table public.analytics_events enable row level security;
alter table public.ai_responses enable row level security;

create policy "profiles own rows" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "sync_events own rows" on public.sync_events for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "analytics own rows" on public.analytics_events for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "ai own rows" on public.ai_responses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
