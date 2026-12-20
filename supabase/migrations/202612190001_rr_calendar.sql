-- Run once as the database administrator. Only the calendar date is public.
begin;

create table public.rr_calendar_owners (
  user_id uuid primary key references auth.users (id) on delete cascade
);
create table public.rr_booked_dates (
  booked_on date primary key
);

alter table public.rr_calendar_owners enable row level security;
alter table public.rr_booked_dates enable row level security;

revoke all on public.rr_calendar_owners, public.rr_booked_dates from public, anon, authenticated;
grant select on public.rr_calendar_owners to authenticated;
grant select on public.rr_booked_dates to anon, authenticated;
grant insert, delete on public.rr_booked_dates to authenticated;

-- An account can check its own membership. Only the DB admin grants it.
create policy "Read own membership" on public.rr_calendar_owners
  for select to authenticated using (user_id = (select auth.uid()));

create policy "View calendar dates" on public.rr_booked_dates
  for select to anon, authenticated using (true);

create policy "Owners lock dates" on public.rr_booked_dates
  for insert to authenticated with check (
    exists (select 1 from public.rr_calendar_owners where user_id = (select auth.uid()))
    and booked_on >= (now() at time zone 'Asia/Kolkata')::date
    and booked_on < (date_trunc('month', now() at time zone 'Asia/Kolkata') + interval '12 months')::date
  );

create policy "Owners reopen dates" on public.rr_booked_dates
  for delete to authenticated using (
    exists (select 1 from public.rr_calendar_owners where user_id = (select auth.uid()))
    and booked_on >= (now() at time zone 'Asia/Kolkata')::date
  );

-- Only the one-column date table belongs in the public change feed.
alter publication supabase_realtime add table public.rr_booked_dates;
commit;
