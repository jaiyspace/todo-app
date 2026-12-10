create table lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (length(trim(name)) > 0),
  created_at timestamptz default now()
);
create table items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references lists on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  text text not null check (length(trim(text)) > 0),
  done boolean not null default false,
  created_at timestamptz default now()
);
alter table lists enable row level security;
alter table items enable row level security;
create policy "own lists" on lists for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own items" on items for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and list_id in (select id from lists));
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.lists, public.items to authenticated;
