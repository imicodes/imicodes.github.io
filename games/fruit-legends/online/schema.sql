create table if not exists public.fruit_saves (
 user_id uuid primary key references auth.users(id) on delete cascade,
 state jsonb not null check (jsonb_typeof(state) = 'object' and octet_length(state::text) <= 262144),
 updated_at timestamptz not null default now()
);
alter table public.fruit_saves enable row level security;
revoke all on public.fruit_saves from anon;
grant select, insert, update on public.fruit_saves to authenticated;
create policy "read own save" on public.fruit_saves for select to authenticated using (auth.uid() = user_id);
create policy "insert own save" on public.fruit_saves for insert to authenticated with check (auth.uid() = user_id);
create policy "update own save" on public.fruit_saves for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
