alter table items add column if not exists due_date date;
alter table items add column if not exists position double precision not null default extract(epoch from now());
