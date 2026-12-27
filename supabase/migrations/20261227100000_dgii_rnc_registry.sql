create table if not exists public.dgii_rnc_registry (
  rnc text primary key check (rnc ~ '^[0-9]{9}$'),
  legal_name text not null,
  trade_name text,
  status text,
  tax_regime text,
  economic_activity text,
  taxpayer_category text,
  local_office text,
  source_updated_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists dgii_rnc_registry_legal_name_idx
  on public.dgii_rnc_registry using gin (to_tsvector('simple', legal_name));
alter table public.dgii_rnc_registry enable row level security;
revoke all on public.dgii_rnc_registry from anon, authenticated;
