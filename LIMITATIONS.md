# Known Limitations & External Blockers

1. **Supabase Free-Tier Active Project Limit**: The authenticated Supabase organization (`Codewizard1312's Org`) is already at its free-tier limit of 2 active projects (`attendvision-ai`, `careerpilot-ai`). Per policy, unrelated projects were NOT paused or modified. All 6 SQL migrations (36 tables + PostGIS + RLS) and 3 Edge Functions are delivered in `supabase/` ready to deploy once a slot is freed or upgraded.
2. **Official Government API Keys**: Direct IMD API (`api.imd.gov.in`) requires registration + static IP binding; Copernicus Sentinel requires OAuth credentials. Both adapters are honestly flagged `pending_configuration`.
3. **Free-Tier Hosting**: Vercel Hobby free tier is NOT a guaranteed 24/7 mission-critical emergency service.
4. **OS Notification Restrictions**: Web apps cannot bypass silent mode, Do Not Disturb, or browser autoplay rules. iOS critical alerts require an Apple entitlement not enabled here.
5. **Native App Store Builds**: Mobile Expo source code (`apps/mobile`) is complete and shares `@sentinel/shared`, but Play Store / App Store submission and signed `.apk`/`.ipa` builds require EAS/Apple/Google signing credentials.
6. **Satellite Latency**: NASA FIRMS thermal hotspots reflect 30–180 minute satellite pass latency and include agricultural stubble/industrial flares.