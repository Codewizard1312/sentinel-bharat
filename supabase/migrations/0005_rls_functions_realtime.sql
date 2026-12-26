-- Sentinel Bharat — Migration 0005: Row Level Security, Security Helpers, Functions & Realtime

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin' and is_active = true
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  insert into public.user_preferences (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Enable RLS on ALL 36 tables
alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.user_locations enable row level security;
alter table public.saved_locations enable row level security;
alter table public.device_tokens enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.disaster_types enable row level security;
alter table public.source_registry enable row level security;
alter table public.source_health enable row level security;
alter table public.disaster_events enable row level security;
alter table public.disaster_event_versions enable row level security;
alter table public.event_sources enable row level security;
alter table public.source_observations enable row level security;
alter table public.ingestion_jobs enable row level security;
alter table public.ingestion_logs enable row level security;
alter table public.dead_letter_jobs enable row level security;
alter table public.hazard_zones enable row level security;
alter table public.affected_regions enable row level security;
alter table public.official_warnings enable row level security;
alter table public.alert_rules enable row level security;
alter table public.user_alerts enable row level security;
alter table public.notification_queue enable row level security;
alter table public.notification_deliveries enable row level security;
alter table public.alert_acknowledgements enable row level security;
alter table public.emergency_contacts enable row level security;
alter table public.emergency_resources enable row level security;
alter table public.family_groups enable row level security;
alter table public.family_group_members enable row level security;
alter table public.safety_checkins enable row level security;
alter table public.user_reports enable row level security;
alter table public.report_moderation enable row level security;
alter table public.historical_disasters enable row level security;
alter table public.model_registry enable row level security;
alter table public.model_predictions enable row level security;
alter table public.audit_logs enable row level security;
alter table public.system_metrics enable row level security;

-- Public read-only policies (NEVER expose synthetic events to public users)
create policy "public_read_disaster_types" on public.disaster_types for select using (true);
create policy "public_read_source_registry" on public.source_registry for select using (true);
create policy "public_read_source_health" on public.source_health for select using (true);
create policy "public_read_live_events" on public.disaster_events for select using (is_synthetic = false);
create policy "public_read_event_sources" on public.event_sources for select using (true);
create policy "public_read_hazard_zones" on public.hazard_zones for select using (true);
create policy "public_read_affected_regions" on public.affected_regions for select using (true);
create policy "public_read_official_warnings" on public.official_warnings for select using (true);
create policy "public_read_emergency_contacts" on public.emergency_contacts for select using (true);
create policy "public_read_emergency_resources" on public.emergency_resources for select using (true);
create policy "public_read_historical_disasters" on public.historical_disasters for select using (true);
create policy "public_read_active_models" on public.model_registry for select using (is_active = true);

-- Private user-owned policies
create policy "users_own_profile_read" on public.profiles for select using (auth.uid() = id or public.is_admin());
create policy "users_own_profile_update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));
create policy "users_own_prefs" on public.user_preferences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users_own_locations" on public.user_locations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users_own_saved_locations" on public.saved_locations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users_own_device_tokens" on public.device_tokens for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users_own_push_subs" on public.push_subscriptions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users_own_alerts_read" on public.user_alerts for select using (auth.uid() = user_id);
create policy "users_own_acks" on public.alert_acknowledgements for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users_insert_reports" on public.user_reports for insert with check (auth.uid() = user_id);
create policy "users_read_own_or_approved_reports" on public.user_reports for select using (auth.uid() = user_id or status = 'approved' or public.is_admin());

-- Family group privacy: strictly scoped to group members
create policy "family_group_member_read" on public.family_groups for select using (
  owner_id = auth.uid() or exists (select 1 from public.family_group_members m where m.group_id = id and m.user_id = auth.uid())
);
create policy "family_group_owner_write" on public.family_groups for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "family_members_read" on public.family_group_members for select using (
  user_id = auth.uid() or exists (select 1 from public.family_group_members m where m.group_id = group_id and m.user_id = auth.uid())
);
create policy "safety_checkins_member_read" on public.safety_checkins for select using (
  exists (select 1 from public.family_group_members m where m.group_id = group_id and m.user_id = auth.uid())
);
create policy "safety_checkins_own_insert" on public.safety_checkins for insert with check (
  user_id = auth.uid() and exists (select 1 from public.family_group_members m where m.group_id = group_id and m.user_id = auth.uid())
);

-- Admin-only operational policies
create policy "admin_read_ingestion_jobs" on public.ingestion_jobs for select using (public.is_admin());
create policy "admin_read_ingestion_logs" on public.ingestion_logs for select using (public.is_admin());
create policy "admin_read_dead_letters" on public.dead_letter_jobs for select using (public.is_admin());
create policy "admin_read_audit_logs" on public.audit_logs for select using (public.is_admin());
create policy "admin_read_metrics" on public.system_metrics for select using (public.is_admin());
create policy "admin_read_moderation" on public.report_moderation for all using (public.is_admin());
create policy "admin_read_event_versions" on public.disaster_event_versions for select using (public.is_admin());
create policy "admin_read_notif_queue" on public.notification_queue for select using (public.is_admin() or auth.uid() = user_id);
create policy "admin_read_notif_deliveries" on public.notification_deliveries for select using (public.is_admin());
create policy "admin_read_predictions" on public.model_predictions for select using (public.is_admin());

-- Spatial query helper: nearby active real events within radius_km
create or replace function public.find_nearby_events(p_lat double precision, p_lng double precision, p_radius_km double precision default 250)
returns table (
  id uuid,
  category text,
  title text,
  alert_level public.alert_level,
  verification_status public.verification_status,
  distance_km double precision,
  published_at timestamptz
)
language sql stable
as $$
  select
    e.id, e.category, e.title, e.alert_level, e.verification_status,
    round((ST_Distance(e.location, ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326)::geography) / 1000.0)::numeric, 1)::double precision as distance_km,
    e.published_at
  from public.disaster_events e
  where e.is_active = true
    and e.is_synthetic = false
    and (e.expires_at is null or e.expires_at > now())
    and ST_DWithin(e.location, ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326)::geography, p_radius_km * 1000.0)
  order by distance_km asc
  limit 100;
$$;

-- Automatic retention cleanup (callable via pg_cron)
create or replace function public.expire_stale_events()
returns integer
language plpgsql security definer set search_path = public
as $$
declare v_count integer;
begin
  update public.disaster_events
     set is_active = false,
         verification_status = case when verification_status = 'cancelled' then 'cancelled' else 'expired' end,
         updated_at = now()
   where is_active = true
     and expires_at is not null
     and expires_at <= now();
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- Realtime publications
alter publication supabase_realtime add table public.disaster_events;
alter publication supabase_realtime add table public.official_warnings;
alter publication supabase_realtime add table public.source_health;