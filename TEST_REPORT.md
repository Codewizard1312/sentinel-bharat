# Test Report — Sentinel Bharat v1.0.0

## Automated Checks Executed Locally

| Suite | Command | Result | Details |
|---|---|---|---|
| Shared TypeScript Check | `pnpm --filter @sentinel/shared typecheck` | PASS | 0 errors (strict mode) |
| Web TypeScript Check | `pnpm --filter @sentinel/web typecheck` | PASS | 0 errors (strict mode) |
| Shared Unit & Scenario Tests | `pnpm --filter @sentinel/shared test` | PASS | **10 / 10 passed** (20 hazards, 36 states/UTs, UTC→IST, expiry, haversine, CAP & quake severity mapping, critical alarm safety gates, deduplication, state extraction, geospatial risk, Zod validation) |
| Web Security & Classifier Tests | `pnpm --filter @sentinel/web test` | PASS | **5 / 5 passed** (SSRF allowlist, XXE rejection, safe RSS stripping, rate limiting, disaster text classifier) |
| Python ML Training & Eval | `python ml/train_classifier.py` | PASS | Temporal LinearSVC Acc `0.8438` / Macro F1 `0.8354`; LogReg Acc `0.7500` / Macro F1 `0.7291`; East-India Geo Holdout Acc `0.7857` |
| Production Build | `pnpm --filter @sentinel/web build` | PASS | 27/27 static pages + 9 dynamic API routes + `/events/[id]`, First Load JS shared: `101 kB` |
| Secret Scan | PowerShell regex sweep | PASS | **0 leaks** across 182 files |

## Not Yet Run / External Dependencies
- Live Playwright browser E2E against deployed URL (will run post-deployment smoke verification via HTTP & browser checks where available).
- Supabase live RLS database integration tests (blocked by Supabase free-tier 2-active-project limit; migrations reviewed statically).
- Signed Android/iOS EAS native store builds (requires signing credentials).