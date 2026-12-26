# Bug Fix Report (Autonomous Loop)

| # | Issue Detected | Root Cause | Fix Applied | Verification |
|---|---|---|---|---|
| 1 | `sentinel-bharat-linkedin.png` had opaque overlapping radial shapes | Pillow `ImageDraw.Draw(img, "RGBA")` stacked solid fills on the base image | Switched to separate RGBA layers with `ImageFilter.GaussianBlur(95)` and `Image.alpha_composite` | Visually inspected via `read_file` — crisp dark navy layout, zero overlap |
| 2 | `pnpm install` failed with `ERR_PNPM_BAD_CONFIG_DEP` in sandbox | Sandbox proxy blocked pnpm v12 self-management binary download | Passed `--config.manage-package-manager-versions=false` & removed hardcoded `packageManager` pin | Installed all 227 workspace packages cleanly |
| 3 | `vitest run` in `apps/web` failed on `e2e/smoke.spec.ts` | Vitest picked up Playwright smoke file with no Vitest suite | Added `apps/web/vitest.config.ts` excluding `e2e/**` and configuring `@` / `@sentinel/shared` aliases | `apps/web` tests passed 5/5 (0 failures) |
| 4 | Vercel Hobby cron schedule compatibility | Vercel Hobby plan restricts cron expressions to once per day | Updated `apps/web/vercel.json` schedule from `0 */6 * * *` to `0 6 * * *` (with GitHub Actions `source-health.yml` providing 6-hour external checks) | Verified before Vercel deployment |
| 5 | PowerShell `.ps1` execution policy blocked `pnpm`/`npm` | Windows execution policy | Invoked `pnpm.cmd` directly | All builds and checks succeeded |
| 6 | Vercel blocked build: `VULNERABLE_NEXTJS_VERSION` (CVE-2025-66478 / CVE-2025-55182) | Initial install pinned `next@15.2.4` | Upgraded to patched `next@15.5.9` and `react@^19.1.2` / `react-dom@^19.1.2` and regenerated lockfile | Re-testing build and deploying cleanly to Vercel |
| 7 | GDACS /geteventlist/MAP returned HTTP 400 in production | GDACS deprecated unparameterized MAP endpoint | Switched to official GDACS GeoRSS https://www.gdacs.org/xml/rss.xml (480 KB, HTTP 200) | Verified live post-deploy |
| 8 | NDMA SACHET returned 0 parsed items despite HTTP 200 (34 KB) | SACHET serves HTML <dl><dd> bulletin markup instead of raw RSS <item> | Added safe <dd>/<dt> parser + Hindi/Punjabi regional/hazard classification preserving original text | Verified live post-deploy |
| 9 | NASA FIRMS Suomi-NPP 24h CSV had 0 active rows (header only) | Suomi-NPP feed empty for window; NOAA-20 VIIRS (J1_VIIRS_C2_South_Asia_24h.csv) had 2,462 real spots | Switched to NOAA-20 VIIRS 24h CSV (capped top 40 for mobile performance) | Verified live post-deploy |
| 10 | sentinel-bharat-banner.png subtitle clipped behind map panel | Text line too wide for left column | Regenerated banner with alpha compositing and tighter text width | Visually inspected via ead_file — crisp, zero overlap |
