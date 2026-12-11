-- Hamilton Global Music Group: visitor counts, invoice payment links and client invoices,
-- expense receipts, and newsletter unsubscribe. Run once in Supabase > SQL Editor, after 0003_finance.sql.

-- 1) Privacy-friendly page view counter. No cookies, no IP addresses, no names: only the page,
--    where the visitor came from (site name only) and phone or computer.
create table if not exists public.page_views (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  path        text not null check (length(path) <= 200),
  ref         text check (length(ref) <= 120),
  device      text check (device in ('mobile','desktop'))
);
alter table public.page_views enable row level security;
create policy "website counts views" on public.page_views for insert to anon, authenticated with check (true);
create policy "admins read views" on public.page_views for select to authenticated using (public.is_admin());
create policy "admins delete views" on public.page_views for delete to authenticated using (public.is_admin());
grant insert on public.page_views to anon, authenticated;
grant select, delete on public.page_views to authenticated;
grant all on public.page_views to service_role;
create index if not exists page_views_created_idx on public.page_views (created_at desc);

-- 2) Online payment link on invoices, and clients can see their own sent or paid invoices.
alter table public.invoices add column if not exists pay_link text;
drop policy if exists "client reads own invoices" on public.invoices;
create policy "client reads own invoices" on public.invoices for select to authenticated
  using (client_id = public.my_client_id() and status in ('sent','paid'));

-- 3) Receipt photos for expenses (private, admins only).
alter table public.transactions add column if not exists receipt_path text;
insert into storage.buckets (id, name, public) values ('receipts', 'receipts', false) on conflict (id) do nothing;
drop policy if exists "admins manage receipts" on storage.objects;
create policy "admins manage receipts" on storage.objects for all to authenticated
  using (bucket_id = 'receipts' and public.is_admin())
  with check (bucket_id = 'receipts' and public.is_admin());

-- 4) Newsletter unsubscribe. Each newsletter email carries the subscriber's private id in its link.
alter table public.leads drop constraint if exists leads_status_check;
alter table public.leads add constraint leads_status_check
  check (status in ('new','reviewing','contacted','signed','closed','unsubscribed'));
create or replace function public.newsletter_unsubscribe(p_id uuid) returns void
language sql security definer set search_path = public as $$
  update public.leads set status = 'unsubscribed'
  where lower(email) = (select lower(email) from public.leads where id = p_id)
    and kind in ('Newsletter Signup', 'Shop Waitlist');
$$;
revoke all on function public.newsletter_unsubscribe(uuid) from public;
grant execute on function public.newsletter_unsubscribe(uuid) to anon, authenticated;
