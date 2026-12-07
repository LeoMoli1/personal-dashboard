create table if not exists public.dashboard_user_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.dashboard_user_state enable row level security;

create policy "Users can read their own dashboard state"
  on public.dashboard_user_state for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can create their own dashboard state"
  on public.dashboard_user_state for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users can update their own dashboard state"
  on public.dashboard_user_state for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users can delete their own dashboard state"
  on public.dashboard_user_state for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.dashboard_user_state to authenticated;
