-- Canário Car: esquema PostgreSQL (compatível com Supabase). Pode rodar mais de uma vez.
create table if not exists users (
  id uuid primary key default gen_random_uuid(), email text not null unique check (email = lower(email)), name text not null,
  password_hash text not null, role text not null default 'editor' check (role in ('admin','editor')), active boolean not null default true, created_at timestamptz not null default now());
create table if not exists sessions (
  token_hash text primary key, user_id uuid not null references users(id) on delete cascade, expires_at timestamptz not null, created_at timestamptz not null default now());
create table if not exists invites (token_hash text primary key, role text not null default 'admin' check (role in ('admin','editor')), expires_at timestamptz not null, created_at timestamptz not null default now());
create table if not exists vehicles (
  id uuid primary key default gen_random_uuid(), slug text not null unique check (slug ~ '^[a-z0-9-]{2,80}$'), brand text not null, name text not null, version text,
  year int not null check (year between 1900 and 2100), model_year text, price int not null check (price >= 0), promo_price int check (promo_price > 0),
  fuel text, gear text, km int check (km >= 0), options text, note text, entry int check (entry >= 0), category text not null,
  status text not null default 'oculto' check (status in ('ativo','vendido','oculto')), featured boolean not null default false, position int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index if not exists vehicles_status_pos on vehicles (status, position);
create table if not exists media (
  id uuid primary key default gen_random_uuid(), mime text not null, bytes bytea not null, created_at timestamptz not null default now());
create table if not exists photos (
  id uuid primary key default gen_random_uuid(), vehicle_id uuid not null references vehicles(id) on delete cascade, kind text not null default 'foto' check (kind in ('foto','recorte')),
  url text not null, small text not null, depth text, width int not null, height int not null, position int not null default 0);
alter table photos add column if not exists focus real not null default 0.56;
create index if not exists photos_vehicle on photos (vehicle_id, position);
create table if not exists rentals (
  id uuid primary key default gen_random_uuid(), name text not null, year int not null, info text not null default '', tiers jsonb not null, active boolean not null default true, position int not null default 0);
create table if not exists faqs (id uuid primary key default gen_random_uuid(), question text not null, answer text not null, active boolean not null default true, position int not null default 0);
create table if not exists testimonials (id uuid primary key default gen_random_uuid(), author text not null, text text not null, source text not null default '', active boolean not null default false, position int not null default 0);
create table if not exists settings (key text primary key, value jsonb not null, updated_at timestamptz not null default now());
create table if not exists leads (
  id uuid primary key default gen_random_uuid(), kind text not null check (kind in ('compra','aluguel','venda','contato')), name text not null, phone text not null, details jsonb not null default '{}',
  status text not null default 'novo' check (status in ('novo','em contato','concluído')), consent_at timestamptz not null, created_at timestamptz not null default now());
create index if not exists leads_created on leads (created_at desc);
create table if not exists rate_limits (key text not null, slot bigint not null, hits int not null default 1, primary key (key, slot));
create table if not exists audit_log (id bigserial primary key, user_id uuid references users(id) on delete set null, action text not null, entity text not null, entity_id text, at timestamptz not null default now());

-- Só o servidor do site (dono das tabelas) acessa os dados. Sem políticas, a API pública do Supabase não lê nem grava nada.
do $$ declare t text; begin
  foreach t in array array['users','sessions','invites','vehicles','media','photos','rentals','faqs','testimonials','settings','leads','rate_limits','audit_log'] loop
    execute format('alter table %I enable row level security', t);
  end loop; end $$;
