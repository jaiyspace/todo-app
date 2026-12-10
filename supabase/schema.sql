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
  with check (user_id = auth.uid()
    and exists (select 1 from lists where id = list_id and user_id = auth.uid()));
alter table items add column if not exists due_date date;
alter table items add column if not exists position double precision not null default extract(epoch from now());
