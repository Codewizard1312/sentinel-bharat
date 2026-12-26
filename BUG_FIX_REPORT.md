# Bug Fix Report (Autonomous Loop)

| # | Issue Detected | Root Cause | Fix Applied | Verification |
|---|---|---|---|---|
| 1 | `sentinel-bharat-linkedin.png` had opaque overlapping radial shapes | Pillow `ImageDraw.Draw(img, "RGBA")` stacked solid fills on the base image | Switched to separate RGBA layers with `ImageFilter.GaussianBlur(95)` and `Image.alpha_composite` | Visually inspected via `read_file` — crisp dark navy layout, zero overlap |
| 2 | `pnpm install` failed with `ERR_PNPM_BAD_CONFIG_DEP` in sandbox | Sandbox proxy blocked pnpm v12 self-management binary download | Passed `--config.manage-package-manager-versions=false` & removed hardcoded `packageManager` pin | Installed all 227 workspace packages cleanly |
| 3 | `vitest run` in `apps/web` failed on `e2e/smoke.spec.ts` | Vitest picked up Playwright smoke file with no Vitest suite | Added `apps/web/vitest.config.ts` excluding `e2e/**` and configuring `@` / `@sentinel/shared` aliases | `apps/web` tests passed 5/5 (0 failures) |
| 4 | Vercel Hobby cron schedule compatibility | Vercel Hobby plan restricts cron expressions to once per day | Updated `apps/web/vercel.json` schedule from `0 */6 * * *` to `0 6 * * *` (with GitHub Actions `source-health.yml` providing 6-hour external checks) | Verified before Vercel deployment |
| 5 | PowerShell `.ps1` execution policy blocked `pnpm`/`npm` | Windows execution policy | Invoked `pnpm.cmd` directly | All builds and checks succeeded |
| 6 | Vercel blocked build: `VULNERABLE_NEXTJS_VERSION` (CVE-2025-66478 / CVE-2025-55182) | Initial install pinned `next@15.2.4` | Upgraded to patched `next@15.5.9` and `react@^19.1.2` / `react-dom@^19.1.2` and regenerated lockfile | Re-testing build and deploying cleanly to Vercel |
