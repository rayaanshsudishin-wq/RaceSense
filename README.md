# RaceSense — Motorsport-inspired vehicle telemetry

An educational RC-car telemetry and performance analytics project by **Rayaansh Sudish**, EEE undergraduate, IIIT Bhubaneswar. Inspired by Formula 1 data engineering; not a production automotive controller or an F1 system.

**Current state:** Planning and procurement. This repository starter contains design documents, a progress register and a synthetic web dashboard preview. Hardware, server, Android app, telemetry ingestion and public deployment have not yet been verified.

## Start here

- [Current master plan (v2)](docs/project-plan.md)
- [Phase-by-phase progress](ROADMAP.md)
- [Run data, metrics and API contract](docs/analytics-contract.md)
- [GitHub setup and deployment](docs/github-setup.md)
- [Original hardware/firmware baseline (v1)](docs/baseline-v1.md)
- [Dashboard development instructions](web-dashboard/README.md)

## Architecture

```mermaid
flowchart LR
  S[Wheel / IMU / temp / optional GNSS] --> E[ESP32 C/C++]
  E --> SD[SD backup]
  E --> OLED[OLED]
  E -->|HTTPS POST| A[Laravel API]
  A <--> DB[(MySQL)]
  W[Weather provider] --> A
  A -->|Owner API| M[Android Kotlin]
  A -->|Owner or redacted demo API| D[Web dashboard]
```

## Local preview (synthetic data)

From the repository root, run `python3 -m http.server 8000 --directory web-dashboard`, then open http://localhost:8000. The preview includes two fictional runs and a side-by-side performance comparison. No backend or private data is needed. A future read-only public API supplies verified real demo data; private data stays owner-authenticated. The Pages workflow is manual and gated.

## Development

Work in small phase branches and pull requests. Update `docs/phases.json` with status and evidence, then run `python3 tools/roadmap.py` to regenerate ROADMAP.md. Run `python3 tools/roadmap.py --check` and `node --test tests/*.test.mjs` before merging. Close the corresponding GitHub Issue only after demonstrating the acceptance criterion. Never commit secrets, identifiable location data, or unapproved raw test logs.

## Portfolio target

A working instrumented RC car, API and database, Android and web dashboards, cross-day analysis, repeatable validation and a redacted public demonstration. See the roadmap for current scope and release gates.
