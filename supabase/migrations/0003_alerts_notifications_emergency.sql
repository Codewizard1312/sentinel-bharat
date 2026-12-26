-- Sentinel Bharat — Migration 0003: Alerts, Notifications, Emergency Directory & Family Safety

-- 20. alert_rules
create table if not exists public.alert_rules (
  id uuid primary key default gen_random_uuid(),
  category text not null references public.disaster_types(id),
  min_level public.alert_level not null,
  radius_km numeric(6,2) not null,
  require_verified_source boolean not null default true,
  allow_critical_alarm boolean not null default false,
  is_enabled boolean not null default true,
  created_at timestamptz not null default now()
);

-- 21. user_alerts
create table if not exists public.user_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_id uuid not null references public.disaster_events(id) on delete cascade,
  saved_location_id uuid references public.saved_locations(id) on delete set null,
  alert_level public.alert_level not null,
  distance_km numeric(7,2),
  risk_score integer check (risk_score between 0 and 100),
  created_at timestamptz not null default now(),
  unique(user_id, event_id)
);

-- 22. notification_queue
create table if not exists public.notification_queue (
  id uuid primary key default gen_random_uuid(),
  user_alert_id uuid references public.user_alerts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  channel text not null check (channel in ('web_push','expo_push','fcm','apns','in_app')),
  payload jsonb not null,
  priority text not null default 'normal' check (priority in ('normal','high','critical')),
  status text not null default 'queued' check (status in ('queued','sending','sent','failed','cancelled','expired')),
  attempts integer not null default 0,
  idempotency_key text not null unique,
  scheduled_at timestamptz not null default now(),
  expires_at timestamptz
);

-- 23. notification_deliveries
create table if not exists public.notification_deliveries (
  id uuid primary key default gen_random_uuid(),
  queue_id uuid not null references public.notification_queue(id) on delete cascade,
  provider_receipt_id text,
  status text not null,
  latency_ms integer,
  error_detail text,
  delivered_at timestamptz not null default now()
);

-- 24. alert_acknowledgements
create table if not exists public.alert_acknowledgements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_id uuid not null references public.disaster_events(id) on delete cascade,
  acknowledged_at timestamptz not null default now(),
  unique(user_id, event_id)
);

-- 25. emergency_contacts
create table if not exists public.emergency_contacts (
  id text primary key,
  name text not null,
  number text not null,
  scope text not null check (scope in ('national','state','agency')),
  state text,
  category text not null,
  description text,
  verified_source text not null
);

-- 26. emergency_resources
create table if not exists public.emergency_resources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  resource_type text not null check (resource_type in ('shelter','hospital','fire_station','relief_camp','ndrf_base')),
  state text not null,
  district text,
  location geography(Point, 4326),
  address text,
  phone text,
  verified_source text not null,
  updated_at timestamptz not null default now()
);

-- 27. family_groups
create table if not exists public.family_groups (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  invite_code text not null unique,
  created_at timestamptz not null default now()
);

-- 28. family_group_members
create table if not exists public.family_group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.family_groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','member')),
  share_location_consent boolean not null default false,
  joined_at timestamptz not null default now(),
  unique(group_id, user_id)
);

-- 29. safety_checkins
create table if not exists public.safety_checkins (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.family_groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null check (status in ('safe','need_help','unknown')),
  message text,
  approx_location geography(Point, 4326),
  checked_in_at timestamptz not null default now()
);