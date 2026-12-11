-- Hamilton Global Music Group: bookkeeping, invoices and orders (Back Office only).
-- Run once in Supabase > SQL Editor, after 0002_clients.sql. Admins only; nothing here is public.

create table if not exists public.invoices (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  number       text not null unique,
  client_id    uuid references public.clients(id) on delete set null,
  bill_to      text not null,
  bill_email   text,
  issue_date   date not null default current_date,
  due_date     date,
  items        jsonb not null default '[]'::jsonb,   -- [{"desc":"...","qty":1,"rate":500}]
  tax_rate     numeric(6,3) not null default 0,
  total        numeric(12,2) not null default 0 check (total >= 0),
  status       text not null default 'draft' check (status in ('draft','sent','paid','void')),
  paid_date    date,
  notes        text
);

create table if not exists public.transactions (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  tx_date      date not null default current_date,
  type         text not null check (type in ('income','expense')),
  category     text not null,
  description  text,
  amount       numeric(12,2) not null check (amount > 0),
  method       text,
  client_id    uuid references public.clients(id) on delete set null,
  invoice_id   uuid references public.invoices(id) on delete set null,
  notes        text
);

create table if not exists public.orders (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  order_date     date not null default current_date,
  kind           text not null default 'Service' check (kind in ('Service','Booking','Merch','Other')),
  customer       text not null,
  customer_email text,
  client_id      uuid references public.clients(id) on delete set null,
  item           text not null,
  qty            integer not null default 1 check (qty > 0),
  amount         numeric(12,2) not null default 0 check (amount >= 0),
  status         text not null default 'new' check (status in ('new','in progress','fulfilled','paid','cancelled')),
  notes          text
);

alter table public.invoices enable row level security;
alter table public.transactions enable row level security;
alter table public.orders enable row level security;

create policy "admins manage invoices" on public.invoices for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "admins manage transactions" on public.transactions for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "admins manage orders" on public.orders for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create index if not exists transactions_date_idx on public.transactions (tx_date);
create index if not exists orders_date_idx on public.orders (order_date);
create index if not exists invoices_status_idx on public.invoices (status);

-- Table access for signed-in users (row-level security above still limits this to admins).
grant select, insert, update, delete on public.invoices, public.transactions, public.orders to authenticated;
grant all on public.invoices, public.transactions, public.orders to service_role;
