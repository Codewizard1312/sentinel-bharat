-- Sentinel Bharat — Migration 0001: Extensions & Core User/Location Tables
create extension if not exists "pgcrypto";
create extension if not exists "postgis";
create extension if not exists "pg_trgm";

create type public.alert_level as enum ('informational', 'advisory', 'watch', 'warning', 'critical');
create type public.verification_status as enum ('official_warning', 'confirmed_observation', 'corroborated_report', 'unverified_report', 'expired', 'cancelled');
create type public.source_tier as enum ('tier_1_official', 'tier_2_scientific', 'tier_3_multilateral', 'tier_4_news', 'tier_5_community');
create type public.user_role as enum ('citizen', 'volunteer', 'moderator', 'admin');

-- 1. profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  phone text,
  preferred_locale text not null default 'en' check (preferred_locale in ('en','hi','bn','ta','te','mr','gu','kn','ml','pa','or','as','ur')),
  role public.user_role not null default 'citizen',
  is_active boolean not null default true,
  consent_location_at timestamptz,
  consent_notifications_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. user_preferences
create table if not exists public.user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  min_alert_level public.alert_level not null default 'watch',
  quiet_hours_enabled boolean not null default false,
  quiet_hours_start time,
  quiet_hours_end time,
  allow_critical_override_quiet boolean not null default true,
  sound_enabled boolean not null default true,
  vibration_enabled boolean not null default true,
  web_push_enabled boolean not null default false,
  mobile_push_enabled boolean not null default false,
  theme text not null default 'dark' check (theme in ('dark','light','system')),
  updated_at timestamptz not null default now()
);

-- 3. user_locations (private ephemeral last-known user position)
create table if not exists public.user_locations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  location geography(Point, 4326) not null,
  accuracy_meters numeric(8,2) check (accuracy_meters is null or accuracy_meters >= 0),
  state text,
  district text,
  recorded_at timestamptz not null default now()
);
create index if not exists idx_user_locations_user_time on public.user_locations(user_id, recorded_at desc);
create index if not exists idx_user_locations_geo on public.user_locations using gist(location);

-- 4. saved_locations
create table if not exists public.saved_locations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null check (char_length(label) between 1 and 80),
  kind text not null default 'home' check (kind in ('home','college','work','family','travel','custom')),
  location geography(Point, 4326) not null,
  state text,
  district text,
  radius_km numeric(6,2) not null default 75 check (radius_km between 5 and 500),
  notify_min_level public.alert_level not null default 'watch',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_saved_locations_user on public.saved_locations(user_id);
create index if not exists idx_saved_locations_geo on public.saved_locations using gist(location);

-- 5. device_tokens (Expo / FCM / APNs)
create table if not exists public.device_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  platform text not null check (platform in ('android','ios','web')),
  provider text not null check (provider in ('expo','fcm','apns','web_push')),
  token text not null unique,
  device_label text,
  is_valid boolean not null default true,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- 6. push_subscriptions (Web Push VAPID)
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. disaster_types (20 extensible hazards)
create table if not exists public.disaster_types (
  id text primary key,
  label_en text not null,
  label_hi text not null,
  default_radius_km numeric(6,2) not null default 50,
  max_impact_radius_km numeric(6,2) not null default 200,
  decay_hours integer not null default 24,
  is_forecastable boolean not null default false,
  safety_actions_en jsonb not null default '[]'::jsonb,
  safety_actions_hi jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);