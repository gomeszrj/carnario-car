-- Cada linha agenda uma unidade física. Uma oferta pode representar carros distintos.
create schema if not exists extensions;
create extension if not exists btree_gist with schema extensions;
create table if not exists public.rental_bookings (
 id uuid primary key default gen_random_uuid(),
 rental_id uuid references public.rentals(id) on delete set null,
 offer text not null,
 unit text not null check(unit ~ '^[A-Z0-9]{2,18}$'),
 customer text not null check(length(customer) between 2 and 90),
 phone text not null check(phone ~ '^[0-9]{10,13}$'),
 starts_on date not null, ends_on date not null check(ends_on > starts_on),
 deposit int not null check(deposit >= 0), week int not null check(week > 0),
 state text not null default 'reservada' check(state in ('reservada','retirada','devolvida','cancelada')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 constraint rental_unit_calendar exclude using gist (unit with =, daterange(starts_on,ends_on,'[)') with &&) where (state in ('reservada','retirada'))
);
alter table public.rental_bookings enable row level security;
create unique index if not exists rental_one_pickup on public.rental_bookings(unit) where state='retirada';
create index if not exists rental_calendar on public.rental_bookings(state,starts_on);
