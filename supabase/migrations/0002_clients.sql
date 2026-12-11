-- Hamilton Global Music Group: client portal (clients, signed agreements, uploaded files).
-- Run once in Supabase > SQL Editor, after 0001_leads.sql.

-- Clients Von invites. A client signs in with the same email address listed here.
create table if not exists public.clients (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  email          text not null unique check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  full_name      text not null,
  artist_name    text,
  phone          text,
  status         text not null default 'Onboarding',      -- shown to the client, e.g. Onboarding, Active, Releasing, On hold
  next_steps     text,                                      -- shown to the client
  message        text,                                      -- note from Von, shown to the client
  private_notes  text,                                      -- admins only, never shown to the client
  required_docs  text[] not null default array['management','media-release'],
  is_minor       boolean not null default false,
  profile        jsonb not null default '{}'::jsonb          -- the client's own onboarding answers
);
alter table public.clients enable row level security;

create or replace function public.my_client_id() returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.clients where lower(email) = lower(auth.jwt() ->> 'email');
$$;
grant execute on function public.my_client_id() to authenticated;

-- Clients read their own row; admins manage everything.
create policy "client reads own record" on public.clients for select to authenticated
  using (id = public.my_client_id());
create policy "admins manage clients" on public.clients for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Clients may update only their own onboarding answers (profile), nothing else.
create or replace function public.save_my_profile(p jsonb) returns void
language sql security definer set search_path = public as $$
  update public.clients set profile = coalesce(p, '{}'::jsonb) where id = public.my_client_id();
$$;
grant execute on function public.save_my_profile(jsonb) to authenticated;

-- Electronic signatures. Each row is a permanent record and cannot be edited or deleted by clients.
create table if not exists public.signatures (
  id           uuid primary key default gen_random_uuid(),
  signed_at    timestamptz not null default now(),
  client_id    uuid not null references public.clients(id) on delete restrict,
  email        text not null,
  doc_key      text not null,
  doc_version  text not null,
  doc_title    text not null,
  typed_name   text not null check (length(trim(typed_name)) >= 3),
  signer_role  text not null default 'Artist' check (signer_role in ('Artist','Parent or guardian')),
  consent      boolean not null check (consent),
  user_agent   text
);
alter table public.signatures enable row level security;
create policy "client signs for self" on public.signatures for insert to authenticated
  with check (client_id = public.my_client_id() and lower(email) = lower(auth.jwt() ->> 'email'));
create policy "client reads own signatures" on public.signatures for select to authenticated
  using (client_id = public.my_client_id());
create policy "admins read signatures" on public.signatures for select to authenticated
  using (public.is_admin());
grant select, insert on public.signatures to authenticated;
grant select, insert, update, delete on public.clients to authenticated;

-- Private file storage. Files live under <client id>/<file name>.
insert into storage.buckets (id, name, public) values ('client-files', 'client-files', false)
on conflict (id) do nothing;

create policy "client uploads own files" on storage.objects for insert to authenticated
  with check (bucket_id = 'client-files' and (storage.foldername(name))[1] = public.my_client_id()::text);
create policy "client reads own files" on storage.objects for select to authenticated
  using (bucket_id = 'client-files' and (storage.foldername(name))[1] = public.my_client_id()::text);
create policy "admins manage client files" on storage.objects for all to authenticated
  using (bucket_id = 'client-files' and public.is_admin())
  with check (bucket_id = 'client-files' and public.is_admin());
