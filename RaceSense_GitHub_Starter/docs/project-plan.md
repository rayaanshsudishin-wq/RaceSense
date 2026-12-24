# RaceSense master plan — v2
24 December 2026 | Proposed GitHub baseline | Project engineer: Rayaansh Sudish

## Objective
Deliver a documented and tested RC telemetry prototype before Rayaansh's mid-May 2027 automotive internship window. Preserve the independent low-voltage telemetry design in [v1](baseline-v1.md). In v2, extend the original Android scope with a GitHub-hosted web dashboard, reproducible server-side analytics, cross-day comparisons, run-specific weather and a gated GNSS extension. No implementation or acceptance test is claimed complete merely because a plan exists.

## Scope changes and architecture
1. Keep original RC remote/drivetrain unchanged. ESP32 powers from its own 5 V USB source; inspect delivered modules before wiring. Bench test sensors individually, then integrate, then mount. No water mist. Follow v1 wiring safety and verify pinouts/voltages.
2. ESP32 generates immutable device-scoped UUID run IDs offline, samples at nominal 10 Hz, archives to SD, uploads authenticated HTTPS batches to Laravel/MySQL, replays unacknowledged records without duplication. Keep local CSV for evidence and recovery. Reboots/new armed sessions create new runs. Capture monotonic elapsed time plus nullable UTC.
3. Laravel is the source of truth for run metadata, canonical performance metrics and data quality. Android Kotlin/Compose and a web dashboard consume the same versioned read API. Device credentials never go to a browser or app. Private operational dashboard can be hosted with the backend for same-origin authentication; GitHub Pages serves static portfolio front-end only.
4. GitHub stores source, roadmap, sanitized evidence, engineering log and release artifacts. Use a private repository during development. Do not publish Pages until validation and owner approval. If repo plan doesn't allow private Pages, choose a separate public demo repository or approved public release; no automatic permission change.
5. Record tests with group/track, run date, surface, measured wheel circumference, mass, battery condition, starting casing temperature, operator code and configuration version. Weather is supplementary context, not proof of causation.
6. GPS/GNSS is a planned conditional extension. Buy a UART breakout only after reviewing its logic, antenna, dimensions, weight and power. Reserve UART2 pins provisionally (classic ESP32 GPIO16 RX / GPIO17 TX; verify board variant). GNSS outdoors and only for approximate route/speed comparison; wheel speed remains primary. Optional phone location/manual coarse test site initially for weather. No coordinates published by default.

## Releases and phases
See [ROADMAP](../ROADMAP.md) for all phases and acceptance gates. TEL-000–016 retain v1 numbering. TEL-014 now focuses on Android history/comparison client; TEL-020 moves metric calculation to shared API and freezes definitions. TEL-017 becomes portfolio preparation, not final publication.

- **R1 — Bench instrumentation:** TEL-000–008. Inspect components arriving this weekend, begin ESP32/OLED/IMU; IR sensor may be delayed. No permanent soldering until validated bench operation.
- **R2 — Cloud and app:** TEL-009–014. Backend, HTTPS, resilient upload, Android. TEL-020 can start in parallel with API fixtures.
- **R3 — Vehicle validation:** TEL-015–017. Mount, controlled runs, evidence and portfolio preparation.
- **R4 — Extended insights:** TEL-018 optional GNSS, TEL-019 weather, TEL-020 canonical analytics, TEL-021 web dashboard. Include run/day filters and comparisons; exact published location excluded.
- **R5 — Release:** TEL-022 full end-to-end verification and privacy review; TEL-023 manual publication and post-deployment smoke check. All required phases must be verified; conditional GNSS must be verified if opted in, or explicitly deferred with reason. No publishing from every commit.

## Timing (planning targets)
24–27 Dec 2026: inspection, tools, repository, standalone modules. 28 Dec–3 Jan: independent sensors, bench/SD, API fixtures. 4–17 Jan 2027: backend, online ingest, Android foundation, real samples, canonical analytics fixtures. 18–31 Jan: controlled mounting/runs, Android & web client, first demo. February: weather, optional GNSS, comparisons, repeated validation and documentation. March buffer for release validation and portfolio review before mid-May. Dates are estimates, not commitments.

## Data and comparison
Run ID UUID is distinct from editable display label (e.g., RS-20270109-01). Multiple runs per day are supported, local date derived in the configured test-site timezone from known UTC. If clock is unavailable, retain unknown date until explicit operator confirmation; never use upload day as test day. Run metadata includes experiment group, track ID (non-identifying), surface, protocol, calibration snapshot, firmware, stop reason, sample completeness, and weather snapshot link. Date range/track/surface filters and run IDs select comparisons across days. See [contract](analytics-contract.md).

## Validation gates
- Electrical: v1 pin/power checks, stable 15-min bench, no RC control modification or mechanical interference.
- Telemetry: verified sensor readings and pulse counts; sampling gaps flagged; two-minute disconnected SD backlog recovered; immutable run and sequence IDs; duplicate retries acknowledged without duplication.
- Analytics: stationary-to-motion definition, peak qualification, gap/null behaviour, cross-day and mismatched calibration tests, late-arrival recomputation, shared Android/web values from fixtures.
- Weather: exact source, observation/model timestamp, units, missing/offline response handling; manually recorded surface condition retained separately.
- GNSS if in scope: outdoor fix and no-fix transitions, fix age/accuracy, GNSS vs measured track reference, distinguish wheel and GNSS speed; indoor unavailable state.
- Web: synthetic vs real explicit, live/stale/offline states, accessible comparison, mobile layout, no secrets or private coordinates in browser payload, CORS and rate-limit tests.
- Release: redacted demo only, owner approves exposure, final validated code, repository and workflow, API and DB backups, release tag and demo video. Test the deployed URL as an unauthenticated visitor and check revocation of public demo access.

## Evidence
Record date, issue/phase, actual hardware/configuration, expected vs observed results, error or uncertainty, screenshot/log/test file and commit hash. Keep raw sensitive evidence private; public portfolio uses approved redacted results. Report failed tests before advancing. Use controlled flat course trials; repeat each condition at least 3 times when practical and compare median/spread, not just best run. Do not claim automotive grade accuracy, road safety, causal weather effects, or validated GPS lap timing.
