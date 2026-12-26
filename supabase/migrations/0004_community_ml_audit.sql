-- Sentinel Bharat — Migration 0004: Community Reports, ML Registry, Historical Data & Audit

-- 30. user_reports
create table if not exists public.user_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  category text not null references public.disaster_types(id),
  title text not null,
  description text not null,
  location geography(Point, 4326) not null,
  state text,
  media_urls text[] not null default '{}'::text[],
  status text not null default 'pending' check (status in ('pending','approved','rejected','duplicate')),
  consent_given boolean not null default true check (consent_given = true),
  created_at timestamptz not null default now()
);

-- 31. report_moderation
create table if not exists public.report_moderation (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.user_reports(id) on delete cascade,
  moderator_id uuid references public.profiles(id) on delete set null,
  decision text not null check (decision in ('approved','rejected','duplicate','escalated')),
  notes text,
  decided_at timestamptz not null default now()
);

-- 32. historical_disasters
create table if not exists public.historical_disasters (
  id uuid primary key default gen_random_uuid(),
  category text not null references public.disaster_types(id),
  title text not null,
  state text,
  location geography(Point, 4326),
  occurred_on date not null,
  severity_label text,
  source_name text not null,
  source_url text,
  metadata jsonb not null default '{}'::jsonb
);

-- 33. model_registry
create table if not exists public.model_registry (
  id uuid primary key default gen_random_uuid(),
  model_name text not null,
  version text not null,
  task text not null,
  metrics jsonb not null,
  limitations text,
  trained_at timestamptz not null default now(),
  is_active boolean not null default false,
  unique(model_name, version)
);

-- 34. model_predictions
create table if not exists public.model_predictions (
  id uuid primary key default gen_random_uuid(),
  model_id uuid references public.model_registry(id) on delete set null,
  event_id uuid references public.disaster_events(id) on delete cascade,
  predicted_label text not null,
  confidence numeric(5,4) check (confidence between 0 and 1),
  features_summary jsonb,
  created_at timestamptz not null default now()
);

-- 35. audit_logs (immutable append-only operational & security trail)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_role text,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_audit_logs_time on public.audit_logs(created_at desc);

-- 36. system_metrics
create table if not exists public.system_metrics (
  id uuid primary key default gen_random_uuid(),
  metric_name text not null,
  metric_value numeric not null,
  labels jsonb not null default '{}'::jsonb,
  recorded_at timestamptz not null default now()
);
create index if not exists idx_system_metrics_name_time on public.system_metrics(metric_name, recorded_at desc);