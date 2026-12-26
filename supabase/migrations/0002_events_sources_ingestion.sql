-- Sentinel Bharat — Migration 0002: Events, Sources, Ingestion Pipeline & Geospatial Layers

-- 8. source_registry
create table if not exists public.source_registry (
  id text primary key,
  name text not null,
  short_name text not null,
  category text not null check (category in ('official_india','international_scientific','satellite','weather','news_rss')),
  reliability_tier public.source_tier not null,
  endpoint_url text not null,
  documentation_url text,
  requires_auth boolean not null default false,
  poll_interval_minutes integer not null default 15 check (poll_interval_minutes >= 1),
  data_latency_note text,
  coverage_note text,
  license_note text,
  is_enabled boolean not null default true,
  created_at timestamptz not null default now()
);

-- 9. source_health
create table if not exists public.source_health (
  source_id text primary key references public.source_registry(id) on delete cascade,
  status text not null default 'pending_configuration' check (status in ('online','degraded','offline','pending_configuration','stale')),
  last_checked_at timestamptz not null default now(),
  last_success_at timestamptz,
  latency_ms integer,
  event_count integer not null default 0,
  consecutive_failures integer not null default 0,
  etag text,
  last_error text,
  circuit_open_until timestamptz
);

-- 10. disaster_events
create table if not exists public.disaster_events (
  id uuid primary key default gen_random_uuid(),
  fingerprint text not null unique,
  category text not null references public.disaster_types(id),
  title text not null,
  title_hi text,
  summary text not null,
  summary_hi text,
  alert_level public.alert_level not null,
  verification_status public.verification_status not null,
  location geography(Point, 4326) not null,
  affected_area geography(MultiPolygon, 4326),
  radius_km numeric(7,2),
  state text,
  district text,
  locality text,
  country text not null default 'India',
  magnitude numeric(4,2),
  depth_km numeric(6,2),
  wind_speed_kmh numeric(6,2),
  rainfall_mm numeric(7,2),
  aqi integer,
  published_at timestamptz not null,
  observed_at timestamptz,
  ingested_at timestamptz not null default now(),
  expires_at timestamptz,
  is_active boolean not null default true,
  is_synthetic boolean not null default false,
  version integer not null default 1,
  confidence_score numeric(4,3) not null default 0.5 check (confidence_score between 0 and 1),
  corroboration_count integer not null default 1,
  primary_source_id text not null references public.source_registry(id),
  cap_metadata jsonb,
  safety_actions jsonb not null default '[]'::jsonb,
  tags text[] not null default '{}'::text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_disaster_events_geo on public.disaster_events using gist(location);
create index if not exists idx_disaster_events_area on public.disaster_events using gist(affected_area);
create index if not exists idx_disaster_events_active_time on public.disaster_events(is_active, is_synthetic, published_at desc);
create index if not exists idx_disaster_events_category_state on public.disaster_events(category, state);

-- 11. disaster_event_versions (immutable history)
create table if not exists public.disaster_event_versions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.disaster_events(id) on delete cascade,
  version integer not null,
  snapshot jsonb not null,
  change_reason text,
  changed_at timestamptz not null default now(),
  unique(event_id, version)
);

-- 12. event_sources (provenance mapping)
create table if not exists public.event_sources (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.disaster_events(id) on delete cascade,
  source_id text not null references public.source_registry(id),
  source_event_id text not null,
  source_url text,
  published_at timestamptz not null,
  observed_at timestamptz,
  ingested_at timestamptz not null default now(),
  raw_excerpt jsonb,
  unique(source_id, source_event_id)
);

-- 13. source_observations (satellite/weather raw observations)
create table if not exists public.source_observations (
  id uuid primary key default gen_random_uuid(),
  source_id text not null references public.source_registry(id),
  observation_type text not null,
  location geography(Point, 4326) not null,
  observed_at timestamptz not null,
  ingested_at timestamptz not null default now(),
  metrics jsonb not null default '{}'::jsonb
);
create index if not exists idx_source_obs_time on public.source_observations(observed_at desc);
create index if not exists idx_source_obs_geo on public.source_observations using gist(location);

-- 14. ingestion_jobs
create table if not exists public.ingestion_jobs (
  id uuid primary key default gen_random_uuid(),
  source_id text not null references public.source_registry(id),
  status text not null default 'queued' check (status in ('queued','running','succeeded','failed','cancelled')),
  attempts integer not null default 0,
  max_attempts integer not null default 3,
  locked_by text,
  locked_at timestamptz,
  scheduled_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz,
  error_message text
);
create index if not exists idx_ingestion_jobs_status on public.ingestion_jobs(status, scheduled_at);

-- 15. ingestion_logs
create table if not exists public.ingestion_logs (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.ingestion_jobs(id) on delete set null,
  source_id text not null references public.source_registry(id),
  status text not null,
  records_fetched integer not null default 0,
  records_inserted integer not null default 0,
  records_deduplicated integer not null default 0,
  latency_ms integer,
  message text,
  created_at timestamptz not null default now()
);

-- 16. dead_letter_jobs
create table if not exists public.dead_letter_jobs (
  id uuid primary key default gen_random_uuid(),
  original_job_id uuid,
  source_id text not null references public.source_registry(id),
  payload jsonb,
  error_message text not null,
  failed_at timestamptz not null default now(),
  resolved_at timestamptz
);

-- 17. hazard_zones
create table if not exists public.hazard_zones (
  id uuid primary key default gen_random_uuid(),
  zone_type text not null,
  name text not null,
  severity public.alert_level not null,
  geometry geography(MultiPolygon, 4326) not null,
  source_id text references public.source_registry(id),
  valid_from timestamptz not null default now(),
  valid_until timestamptz
);
create index if not exists idx_hazard_zones_geo on public.hazard_zones using gist(geometry);

-- 18. affected_regions
create table if not exists public.affected_regions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.disaster_events(id) on delete cascade,
  state text not null,
  district text,
  lgd_code text,
  area_desc text
);

-- 19. official_warnings (immutable official CAP 1.2 records)
create table if not exists public.official_warnings (
  id uuid primary key default gen_random_uuid(),
  cap_identifier text not null unique,
  source_id text not null references public.source_registry(id),
  sender text,
  msg_type text not null default 'Alert',
  headline text not null,
  description text,
  instruction text,
  original_severity text,
  internal_level public.alert_level not null,
  urgency text,
  certainty text,
  area_desc text,
  affected_area geography(MultiPolygon, 4326),
  effective_at timestamptz not null,
  expires_at timestamptz,
  raw_xml_hash text,
  is_cancelled boolean not null default false,
  created_at timestamptz not null default now()
);