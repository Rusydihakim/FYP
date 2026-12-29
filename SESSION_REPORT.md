# AthleteFit Pro — Session Task Report

**Date:** 2026-12-30  
**Workspace:** `/Users/kodi/Documents/FYP/athletefit-pro`  
**Supabase Project:** `tbzzoamfhdlbrbyqopbk`

---

## 1. Tasks Completed

### Services Started & Restarted
- Started and restarted the full local stack:
  - **Next.js Web Portal** (`apps/web`) — `http://localhost:3000` (LAN: `http://192.168.100.124:3000`)
  - **FastAPI AI Engine** (`services/ai-engine`) — `http://127.0.0.1:8000` (Docs: `http://127.0.0.1:8000/docs`)
  - **Expo Mobile App** (`apps/mobile`) — Metro: `exp://192.168.100.124:8081`

### Web Login Issues Fixed
1. **Cross-origin dev resource blocking (`192.168.100.124`)**
   - **Cause:** Next.js 16 blocked dev JS/font assets when accessed over LAN IP, preventing React hydration and causing the login form to fall back to a plain HTML `POST /login`.
   - **Fix:** Added `allowedDevOrigins: ['192.168.100.124', 'localhost', '127.0.0.1']` to `athletefit-pro/apps/web/next.config.mjs`.
2. **Server-side middleware Supabase timeout**
   - **Cause:** Next.js middleware (`apps/web/src/lib/supabase/middleware.ts`) tried to verify sessions via `supabase.auth.getUser()` while the dev server was running inside an offline sandbox, resulting in `AuthRetryableFetchError: fetch failed` and redirecting back to `/login?redirectTo=%2Fathlete%2Fdashboard`.
   - **Fix:** Restarted the Next.js dev server with outbound network access enabled.

### Realtime Chat Sync Fixed (Web & Mobile)
- **Cause:** None of the chat screens subscribed to Supabase Realtime or polled for updates; messages were only fetched once on mount/thread switch.
- **Fix:** Added Supabase Realtime (`postgres_changes` on `chat_messages`, filtered by `thread_id`), a 3-second fallback sync, and duplicate-message guards to:
  - `athletefit-pro/apps/web/src/app/(coach-portal)/portal/messages/page.tsx`
  - `athletefit-pro/apps/web/src/app/(athlete-web)/athlete/messages/page.tsx`
  - `athletefit-pro/apps/mobile/src/screens/athlete/MessagesScreen.tsx`
- Verified TypeScript compilation (`tsc --noEmit`) passed for both `apps/web` and `apps/mobile`.

---

## 2. Verification & Test Results

| Check | Result | Notes |
| :--- | :--- | :--- |
| Web TypeScript (`tsc --noEmit`) | Pass | 0 errors |
| Mobile TypeScript (`tsc --noEmit`) | Pass | 0 errors |
| AI Engine (`pytest -v`) | Pass | 30 / 30 passed (`0.33s`) |
| Monorepo Tests (`npm test` with `.env.local`) | 19 Pass, 1 Fail | Unauthenticated RLS check passed; authenticated athlete isolation check **failed** |
| Demo Accounts Login Check | Pass | All 6 accounts verified with `DemoPass123!` |
| AI Engine `/health` | Pass | `{"status":"ok","service":"athletefit-ai-engine","version":"1.0.0"}` |

### Critical Finding: Live RLS Policy Leak
When signed in as `joe.marler@harlequins.com`, querying `daily_readiness_logs` returned **52 rows across all 4 athletes** instead of only Joe's own records. Unauthenticated reads are properly blocked (0 rows).

---

## 3. Verified Demo Accounts

All accounts use password **`DemoPass123!`**:

| Name | Role | Email (Username) |
| :--- | :--- | :--- |
| Mark Evans | `head_coach` | `headcoach@harlequins.com` |
| Dr. Sarah Jenkins | `physio` | `physio@harlequins.com` |
| Joe Marler | `athlete` | `joe.marler@harlequins.com` |
| Jack Walker | `athlete` | `jack.walker@harlequins.com` |
| Marcus Smith | `athlete` | `marcus.smith@harlequins.com` |
| Luke Northmore | `athlete` | `luke.northmore@harlequins.com` |

*Club invite code referenced in tests/placeholders:* `HARLEQUINS-2026` / `HARLEQ2026`.

---

## 4. Wearable Linking Guide

### A. Quick Test via Webhook (Works Today)
1. Add `SUPABASE_SERVICE_ROLE_KEY` to `athletefit-pro/apps/web/.env.local` (from Supabase → Project Settings → API).
2. Confirm endpoint is live:
   ```bash
   curl http://localhost:3000/api/wearables/webhook
   ```
3. Send a sample telemetry packet:
   ```bash
   curl -X POST http://localhost:3000/api/wearables/webhook \
     -H "Content-Type: application/json" \
     -d '{
       "provider": "garmin",
       "event_type": "heart_rate_sample",
       "idempotency_key": "demo-sync-001",
       "user_id": "d0000000-0000-0000-0000-000000000001",
       "telemetry": {
         "heart_rate": 148,
         "hr_zone": 4,
         "speed_mps": 6.2,
         "distance_meters": 320,
         "calories_burned": 45
       }
     }'
   ```
4. Verify new readings appear in `athlete_telemetry_samples` and are deduplicated in `webhook_event_logs`.

### B. Connecting Real Hardware (Production Path)
- **Apple Health (iOS):** Requires an Expo Dev Build / EAS Build (not Expo Go), `react-native-health`, HealthKit entitlement in `app.json`, and `HKHealthStore` wiring in `apps/mobile/src/services/wearables/appleHealth.ts`.
- **Cloud APIs (Garmin / Fitbit / Mi Health):** Register a developer app, implement OAuth2 token storage, map provider user ID to Supabase `athlete_id`, and point the provider webhook to `https://<your-domain>/api/wearables/webhook`.
- Normalize readings via `normalizeWearableReading()` in `apps/mobile/src/services/wearables/syncAdapter.ts`.

---

## 5. Free Hosting Stack

| Component | Recommended Host | Key Notes |
| :--- | :--- | :--- |
| Database, Auth & Realtime | **Supabase** | Free tier pauses after 7 days of inactivity — wake before demos |
| Web Portal (`apps/web`) | **Vercel** | Root dir: `athletefit-pro/apps/web`; add Supabase env vars |
| AI Engine (`services/ai-engine`) | **Render** (or Hugging Face Spaces / Koyeb) | Start: `uvicorn main:app --host 0.0.0.0 --port $PORT` |
| Alternative Combined Host | **Railway** | Free trial credits; convenient for short demos |
| Mobile App (`apps/mobile`) | **Expo Go + EAS Build** | Expo Go for live demo; EAS preview build for standalone `.apk` |
| Domain / HTTPS | **Default host URLs** or **Cloudflare** | Free HTTPS included on Vercel and Render |

---

## 6. Remaining Action Items (Next Steps)

1. **Fix live Supabase RLS policies (High Priority)**
   - Restrict athlete reads on `daily_readiness_logs` (and `athlete_injuries`) to `auth.uid() = athlete_id`.
   - Allow cross-athlete reads only for staff roles (`coach`, `head_coach`, `physio`, `admin`) in the same organization.
   - Ensure `ALTER TABLE athlete_injuries ENABLE ROW LEVEL SECURITY;` is included in `packages/database/supabase/migrations/0001_schema.sql`.
   - Re-run `npm test` with `.env.local` loaded to verify `rls-security.test.ts` passes 2/2.
2. **Integrate AI Engine into Web & Mobile**
   - Currently no calls exist from `apps/web` or `apps/mobile` to `/recommendations` or `/readiness-audit`.
   - Add an AI engine URL env var (e.g., `NEXT_PUBLIC_AI_ENGINE_URL`) and wire endpoints into workout/plan and coach analytics views.
3. **Enable Realtime Replication in Supabase Dashboard**
   - Toggle `chat_messages` **ON** under Database → Replication for instant (<1s) pushes (3s polling fallback is already active).
4. **Populate `.env.example` and `seed.sql`**
   - Both files are currently empty; add env key placeholders and demo SQL seed data for reproducibility.
5. **Version & Git Housekeeping**
   - Consider upgrading React 18 → React 19 later (Next.js 16 warns React 18 support will be removed in Next.js 17).
   - Commit and push your local changes (currently ahead of `origin/main`).
