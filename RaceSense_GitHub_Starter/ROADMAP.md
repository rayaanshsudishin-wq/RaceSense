# RaceSense project roadmap

**0/23 required phases verified (0%).**

Conditional phases are tracked separately until approved. A plan or starter preview is not a verified engineering phase.

| Phase | Milestone | Work | Scope | Status | Acceptance gate | Evidence |
|---|---|---|---|---|---|---|
| TEL-000 | R1 | Project foundation | Required | Pending | Repository, tools, docs and inventory created; risks tracked. | — |
| TEL-001 | R1 | Hardware receipt and inspection | Required | Pending | Actual pinouts, power rails and parts checked; no unsafe wiring. | — |
| TEL-002 | R1 | ESP32 setup | Required | Pending | Build/flash, serial, reboot and Wi-Fi verified. | — |
| TEL-003 | R1 | OLED I2C | Required | Pending | Address, controller and stable display verified. | — |
| TEL-004 | R1 | MPU6050 | Required | Pending | Calibration/axes recorded; stable shared I2C bench test. | — |
| TEL-005 | R1 | Temperature sensor | Required | Pending | Async readings, reference comparison and disconnect flags. | — |
| TEL-006 | R1 | Wheel speed | Required | Pending | 20 rotations counted accurately; no false counts; safe clearance. | — |
| TEL-007 | R1 | microSD logging | Required | Pending | Known 100 rows read back; missing-card and restart tested. | — |
| TEL-008 | R1 | Integrated firmware | Required | Pending | 15-min 10 Hz bench test; valid gaps and flags. | — |
| TEL-009 | R2 | Laravel/MySQL API | Required | Pending | Migrations, scoped access, validation and duplicate tests pass. | — |
| TEL-010 | R2 | HTTPS backend deployment | Required | Pending | TLS, private DB, smoke tests and backup/restore. | — |
| TEL-011 | R2 | Cloud recovery | Required | Pending | 2-min outage and SD replay; no duplicates. | — |
| TEL-012 | R2 | Android foundation | Required | Pending | Authenticated app reads seeded API. | — |
| TEL-013 | R2 | Android live telemetry | Required | Pending | Freshness and stale status validated. | — |
| TEL-014 | R2 | Android run history | Required | Pending | Filters, chart, comparison and export work with API. | — |
| TEL-015 | R3 | Vehicle mounting | Required | Pending | Steering/suspension clear, wiring secured, original RC intact. | — |
| TEL-016 | R3 | Controlled runs | Required | Pending | Reference checks, repeatability and calibrated error recorded. | — |
| TEL-017 | R3 | Portfolio preparation | Required | Pending | Sanitized diagrams, logs, evidence and draft demo. | — |
| TEL-018 | R4 | GNSS extension (conditional) | Conditional | Pending | Opt in only after feasibility; verify fix, speed, accuracy/privacy or explicitly defer. | — |
| TEL-019 | R4 | Weather enrichment | Required | Pending | Weather provenance/time/location, missing/offline and manual surface tests. | — |
| TEL-020 | R4 | Canonical analytics | Required | Pending | Launch/peak/common threshold, gaps, duplicates, cross-day fixtures and versions. | — |
| TEL-021 | R4 | Web analytics dashboard | Required | Pending | API-fed dashboard, selected runs, charts, freshness and accessible responsive layout. | — |
| TEL-022 | R5 | Release verification | Required | Pending | All required prior phases pass, conditional scope resolved, privacy and owner approval, tested endpoint. | — |
| TEL-023 | R5 | Public demo release | Required | Pending | Manual Pages deploy and public smoke check; final release tag and demo. | — |

Update docs/phases.json after evidence review; regenerate with `python3 tools/roadmap.py`.
