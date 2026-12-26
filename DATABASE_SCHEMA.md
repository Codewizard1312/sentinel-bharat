# Database Schema (36 Tables — PostGIS + RLS)

Version-controlled in `supabase/migrations/0001` through `0006`:
- **0001 (Core & Users):** `profiles`, `user_preferences`, `user_locations`, `saved_locations`, `device_tokens`, `push_subscriptions`, `disaster_types`
- **0002 (Events & Pipeline):** `source_registry`, `source_health`, `disaster_events`, `disaster_event_versions`, `event_sources`, `source_observations`, `ingestion_jobs`, `ingestion_logs`, `dead_letter_jobs`, `hazard_zones`, `affected_regions`, `official_warnings`
- **0003 (Alerts & Safety):** `alert_rules`, `user_alerts`, `notification_queue`, `notification_deliveries`, `alert_acknowledgements`, `emergency_contacts`, `emergency_resources`, `family_groups`, `family_group_members`, `safety_checkins`
- **0004 (Community, ML & Audit):** `user_reports`, `report_moderation`, `historical_disasters`, `model_registry`, `model_predictions`, `audit_logs`, `system_metrics`
- **0005:** Row Level Security enabled on all 36 tables, `is_admin()`, `handle_new_user()`, `find_nearby_events()`, `expire_stale_events()`, Realtime publications
- **0006:** Verified reference seed data (20 hazard types, 10 source registry entries, 6 national emergency numbers — ZERO fake disaster events)