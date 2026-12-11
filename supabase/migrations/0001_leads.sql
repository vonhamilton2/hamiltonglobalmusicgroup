-- Hamilton Global Music Group: leads from the website (talent pool, contact, booking, chat questions).
-- Run once in Supabase > SQL Editor.

-- Who may open the Leads Portal. Add each admin's sign-in email here (see the last lines).
create table if not exists public.admins (
  email text primary key
);
alter table public.admins enable row level security;
-- No policies: nobody can read or change this list from the website.

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where lower(email) = lower(auth.jwt() ->> 'email'));
$$;
grant execute on function public.is_admin() to anon, authenticated;

create table if not exists public.leads (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  kind         text not null,          -- "Talent Pool Submission", "Contact Message", "Chat Question", "Booking Request"
  name         text,
  email        text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone        text,
  details      jsonb not null default '{}'::jsonb,
  status       text not null default 'new' check (status in ('new','reviewing','contacted','signed','closed')),
  notes        text,
  notified_at  timestamptz
);
alter table public.leads enable row level security;

-- The public website may only add new leads. It can never read, change or delete them.
create policy "website adds leads" on public.leads for insert to anon, authenticated
  with check (status = 'new' and notified_at is null and notes is null);
-- Admins see and manage everything.
create policy "admins manage leads" on public.leads for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

grant insert on public.leads to anon, authenticated;
grant select, update, delete on public.leads to authenticated;
grant all on public.leads to service_role;

create index if not exists leads_created_idx on public.leads (created_at desc);

-- Admins (change or add emails as needed):
insert into public.admins (email) values ('vonhamilton2@gmail.com') on conflict do nothing;
insert into public.admins (email) values ('drkarendhamilton@gmail.com') on conflict do nothing;
