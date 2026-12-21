-- Canário Car 2.0. Valores em centavos, situações completas, modalidades de pagamento, atendimento (CRM) e perfis.
-- Reversão: 002_v2.down.sql
alter table vehicles drop constraint if exists vehicles_status_check;
update vehicles set status = case status when 'ativo' then 'disponivel' when 'oculto' then 'rascunho' else status end;
alter table vehicles alter column status set default 'rascunho';
alter table vehicles add constraint vehicles_status_check check (status in ('rascunho','disponivel','reservado','vendido','arquivado'));
alter table vehicles rename column price to price_cents;
alter table vehicles rename column promo_price to promo_cents;
update vehicles set price_cents = price_cents * 100, promo_cents = promo_cents * 100;
alter table vehicles add column color text, add column engine text, add column description text, add column condition text, add column documents text, add column warranty text, add column reviewed_at date, add column published_at timestamptz;
update vehicles set published_at = created_at where status <> 'rascunho';

create table payment_options (
  vehicle_id uuid not null references vehicles(id) on delete cascade, kind text not null check (kind in ('promissoria','financiamento')),
  entry_cents int check (entry_cents >= 0), entry_rule text not null default 'a_confirmar' check (entry_rule in ('minimo','sugestao','fixa','a_confirmar')),
  note text, active boolean not null default true, primary key (vehicle_id, kind));
insert into payment_options (vehicle_id, kind, entry_cents) select id, 'promissoria', entry * 100 from vehicles where entry is not null;
alter table vehicles drop column entry;
create index vehicles_filtro on vehicles (status, category, price_cents);
create table slug_redirects (old_slug text primary key, vehicle_id uuid not null references vehicles(id) on delete cascade);

alter table photos drop constraint if exists photos_kind_check;
delete from photos where kind = 'recorte';
alter table photos add constraint photos_kind_check check (kind in ('foto','giro'));
alter table photos drop column if exists depth;
alter table photos add column alt text;
alter table media add column private boolean not null default false;

alter table rentals add column status text not null default 'disponivel' check (status in ('disponivel','reservado','manutencao','indisponivel','oculto'));
update rentals set status = 'oculto' where not active;
alter table rentals drop column active;
alter table rentals add column photo text, add column vehicle_id uuid references vehicles(id) on delete set null, add column prices_reviewed_at date;
update rentals set tiers = (select coalesce(jsonb_agg(jsonb_build_object('deposit', (t->>'deposit')::int * 100, 'week', (t->>'week')::int * 100)), '[]') from jsonb_array_elements(tiers) t);

alter table faqs add column category text not null default 'atendimento' check (category in ('compra','promissoria','troca','aluguel','atendimento'));
create table settings_history (id bigserial primary key, key text not null, value jsonb not null, user_id uuid references users(id) on delete set null, at timestamptz not null default now());

alter table users drop constraint if exists users_role_check;
alter table users add constraint users_role_check check (role in ('admin','gestor','vendedor','editor'));
alter table invites drop constraint if exists invites_role_check;
alter table invites add constraint invites_role_check check (role in ('admin','gestor','vendedor','editor'));
alter table invites add column user_id uuid references users(id) on delete cascade;
alter table audit_log add column changes jsonb;

alter table leads drop constraint if exists leads_kind_check, drop constraint if exists leads_status_check;
update leads set status = case status when 'em contato' then 'atendimento' when 'concluído' then 'ganho' else 'novo' end;
alter table leads add constraint leads_kind_check check (kind in ('compra','visita','aluguel','venda','contato'));
alter table leads add constraint leads_status_check check (status in ('novo','triagem','atendimento','negociacao','agendado','ganho','perdido'));
alter table leads add column protocol text unique, add column idempotency_key uuid unique, add column source text not null default 'site' check (source in ('site','whatsapp','telefone','loja','instagram','outro')),
  add column vehicle_id uuid references vehicles(id) on delete set null, add column rental_id uuid references rentals(id) on delete set null, add column modality text, add column price_cents int, add column entry_cents int,
  add column assignee uuid references users(id) on delete set null, add column next_action text, add column next_action_at timestamptz, add column closed_reason text, add column privacy_version text, add column updated_at timestamptz not null default now();
alter table leads alter column consent_at drop not null;
create index leads_fila on leads (status, created_at desc);
create index leads_dono on leads (assignee);
create table lead_events (id bigserial primary key, lead_id uuid not null references leads(id) on delete cascade, user_id uuid references users(id) on delete set null, kind text not null check (kind in ('nota','situacao','responsavel','retorno','sistema')), text text not null, at timestamptz not null default now());
create index lead_events_lead on lead_events (lead_id, id);
create table lead_files (lead_id uuid not null references leads(id) on delete cascade, media_id uuid not null references media(id) on delete cascade, primary key (lead_id, media_id));
create table daily_stats (day date not null, event text not null, ref text not null default '', n int not null default 1, primary key (day, event, ref));

do $$ declare t text; begin
  foreach t in array array['payment_options','slug_redirects','settings_history','lead_events','lead_files','daily_stats'] loop execute format('alter table %I enable row level security', t); end loop;
  -- no Supabase, os perfis públicos da API não recebem nenhuma permissão, além de o RLS já bloquear tudo
  foreach t in array array['anon','authenticated'] loop
    if exists (select 1 from pg_roles where rolname = t) then execute format('revoke all on all tables in schema public from %I', t); execute format('revoke all on all sequences in schema public from %I', t); execute format('alter default privileges in schema public revoke all on tables from %I', t); end if;
  end loop; end $$;
