# RaceSense
## Motorsport-Inspired Vehicle Telemetry & Performance Analytics Platform
**Master project plan | Version 1.0 (proposed baseline) | 23 December 2026**

**Project engineer:** Rayaansh Sudish — Electrical and Electronics Engineering undergraduate, IIIT Bhubaneswar

**Target:** A working, tested and documented student prototype before the mid-May 2027 automotive internship window. Aim for the first integrated demonstration by late January 2027 and a portfolio-ready release in February 2027, subject to component delivery, learning time and validation.

---

## 1. Vision and scope

RaceSense instruments a commercially available Storio Rock Master 1:16 RC car with an independent ESP32 telemetry package. The original RC remote and drivetrain remain intact. The onboard firmware acquires sensor data, computes wheel-based speed and distance estimates, displays selected values, archives samples to microSD and periodically posts data to a Laravel HTTPS API. The API persists data in an online MySQL database. A native Android app retrieves the data, provides near-real-time monitoring, history, graphs, performance metrics and test-run comparisons.

This is a low-voltage educational RC prototype inspired by motorsport telemetry, not a safety-critical vehicle controller, a real F1 system or an automotive-certified measurement platform.

### Release boundaries

| Release | Outcome |
|---|---|
| R1 Hardware foundation | Individually verified ESP32, OLED, IMU, speed, temperature and offline logging; bench integration. |
| R2 Connected telemetry | Authenticated API and online MySQL; real telemetry arrives, retries are safe, and SD backlog recovers. |
| R3 Android MVP | Authenticated Android app with vehicle status, live display, history, charts, summary and CSV export. |
| R4 Analytics and validation | Comparison of controlled test runs, calibration, reliability testing, mechanical integration and portfolio. |
| R5 Optional extensions | Android recording commands, richer diagnostics, dedicated compact PCB, battery/current sensor, native C CLI analytics demonstration. |

No RC control redesign, real-vehicle electrical connection, GPS/position tracking, battery or motor power measurement, directional speed, cloud-based vehicle control, or traction-control claim in R1–R4. These require separate design and validation.

## 2. Procurement baseline

Status reflects supplied order screenshots and prior shortlisted items, not a live delivery check. Saturday = 26 Dec 2026; Sunday = 27 Dec 2026.

| Item | Status in screenshots | Check on receipt |
|---|---|---|
| Robocraze ESP32 30-pin WROOM-style development board | Delivered | Actual board/module marking, USB port, headers, pin labels. |
| OLED display | Delivered | Confirm 4-pin I2C, resolution, SSD1306-compatible controller and 3.3 V operation. |
| MPU6050 GY-521 | Delivered | Confirm pins and address; header pins appear loose in product thumbnail, inspect before wiring. |
| Solderless breadboard | Delivered | Check rail markings and any split rails. |
| BonKaso 5000 mAh power bank | Delivered | Confirm ordinary 5 V output, cable compatibility, continuous operation and weight. |
| Mounting tape | Delivered | Suitable retention; never rely on tape alone for heavy batteries. |
| Jumper wires / mini breadboard | Expected 24 Dec | M-M, M-F, F-F completeness; verify fit. |
| Robocraze microSD SPI reader | Expected 24 Dec | Confirm input voltage and actual 3.3 V SPI logic. |
| DS18B20 probe | Expected 24 Dec | Pinout, wire identity from datasheet/listing; no assumption based only on colours. |
| Female socket headers | Expected 24 Dec | 2.54 mm pitch; two 15-contact rows fit actual ESP32. |
| AstroAI AM33D multimeter | Expected 24 Dec | Battery, leads, continuity and DC voltage operation. |
| Black/white marking tape | Expected 24 Dec | Adequate contrast at fixed near-wheel sensor position. |
| Component assortment | Expected 24 Dec | Confirm 4.7 kOhm resistor, spare resistors, and usable wire. |
| Short USB cable | Expected 24 Dec | Check USB-C to Micro-USB compatibility and whether data-capable. Separate PC-to-Micro-USB data cable if needed. |
| Storio Rock Master RC car | Expected 26 Dec | Original remote, charging accessories, steering, wheels, motor access and chassis clearance. |
| Green perfboard | Expected 27 Dec | 5 x 7 cm preferred, 2.54 mm, plated through-hole, verify actual fit. |
| Soldering kit | Expected 27 Dec | Stand, electronics solder, flux, safe work surface; inspect kit. |
| Two infrared modules | Potential delivery issue | Confirm TCRT5000 or equivalent reflective optical digital-output module, 3.3 V operation; postpone speed phase if delayed. |
| microSDHC 16 or 32 GB Class 10 | Not clearly visible in screenshots | Confirm one card is available; FAT32; back up any existing contents before formatting. |
| Mounting cable ties, heat-shrink, insulated wire | Not clearly visible | Verify available; optional lightweight standoffs/bracket after measuring car. |

Do not buy another Arduino or Wi-Fi module. Do not buy a motor driver for R1–R4. Optional purchases should follow inspection, not assumptions.

## 3. Architecture and engineering choices

```mermaid
flowchart TD
    A[Wheel optical sensor] --> D[ESP32 C/C++ firmware]
    B[MPU6050 motion sensor] --> D
    C[DS18B20 temperature probe] --> D
    D --> E[OLED live local display]
    D --> F[MicroSD CSV and recovery queue]
    D -->|HTTPS POST batches| G[Laravel REST API]
    G --> H[(Online MySQL)]
    H --> G
    G -->|Authenticated HTTPS GET| I[Android: Kotlin and Compose]
    I --> J[Live telemetry]
    I --> K[History and analytics]
    I --> L[Run comparison and CSV export]
```

Power the telemetry package from its own regulated 5 V USB power bank. Do not tap the RC battery or modify the original receiver/controller. ESP32 sends data through an internet-connected 2.4 GHz Wi-Fi network or phone hotspot; the Android phone can use internet access independently. Verify radio coexistence and hotspot coverage during testing.

Laravel 12 is the proposed version, subject to supported PHP/hosting compatibility. Use local Laravel + MySQL with XAMPP or a compatible local environment; stage on an HTTPS-enabled host. Keep MySQL accessible only to the server, not the public Internet. Kotlin/Compose is the native Android choice; use Android Studio, ViewModel, Kotlin coroutines/Flow, Retrofit/OkHttp, a maintained chart library or Compose Canvas, and Room for optional cached history. Use supported stable dependency versions at implementation, pin versions, and record them.

### Preliminary GPIO map (not a final wiring sign-off)

| Device | Signals | ESP32 GPIO | Power / constraints |
|---|---|---|---|
| OLED I2C | SDA/SCL | 21/22 | Confirm 3.3 V module and I2C pull-ups to 3.3 V. |
| GY-521 MPU6050 | SDA/SCL | 21/22 | Share bus; verify valid address and 3.3 V signal levels. |
| Reflective speed module | Digital output | 27 | Power from 3.3 V only if specified; confirm output never exceeds GPIO limits. |
| DS18B20 | Data | 4 | Three-wire 3.3 V mode; 4.7 kOhm data pull-up to 3.3 V. |
| microSD SPI | SCK/MISO/MOSI/CS | 18/19/23/13 | Selected regulator-equipped module needs verified 5 V supply and 3.3 V SPI signals. |
| All peripherals | GND | GND | Common telemetry circuit ground; do not connect to RC drivetrain power in initial design. |

Before wiring: inspect delivered boards and their pinouts, measure supply voltages and verify 3.3 V GPIO compatibility. Confirm the USB-powered ESP32 VIN/5V pin can supply the adapter within its limit in this actual board; if not, distribute a separately regulated USB 5 V rail with common telemetry ground. Never apply 5 V directly to a GPIO. Disconnect all power when connecting, soldering or checking continuity/resistance. Use meter only on low-voltage DC here. Use voltage range and suitable jacks for voltage; never bridge a battery with the meter in current mode. Use ventilation, eye protection, stand and heat-resistant surface for soldering. Do not open, drill, heat or modify the power bank.

## 4. Phased implementation and release gates

Every phase has a tagged Git commit, a short engineering log, photos/screenshots where appropriate, raw test evidence and a PASS/HOLD/FAIL decision. Avoid continuing to integrated or permanent assembly on a failed prerequisite. Times are planning estimates, not guaranteed durations.

| Phase | Work and deliverable | Validation gate / acceptance criteria | Dependencies |
|---|---|---|---|
| TEL-000 | Project setup: repository, README, BOM, acceptance criteria, engineering log, architecture draft, tool setup | Repo and environments created; hardware risks and missing items tracked | None |
| TEL-001 | Hardware receipt and bench inventory; multimeter practice; visual inspection, cables, basic measurements | No damaged modules, measured power rails correct, intended pinout confirmed | Parts as available |
| TEL-002 | Install Arduino IDE/ESP32 board support; USB serial, basic Blink or serial test; Wi-Fi connection to 2.4 GHz network | Successful build/flash, serial output, restart and Wi-Fi connectivity; log board and core versions | ESP32, data cable |
| TEL-003 | OLED I2C alone; scan I2C address; display placeholder values, status and errors | Address detected, stable display following restart; record actual address and controller | TEL-002, OLED |
| TEL-004 | MPU6050 independently; solder header if necessary; identify axes, static calibration, raw acceleration and angular rates; combine I2C devices | Both I2C addresses detected, predictable orientation results, no bus error during 5-minute bench test | TEL-002, headers |
| TEL-005 | DS18B20 probe; 4.7 kOhm pull-up; asynchronous conversion and fault status | Room-temperature reading compared with reference (target ±2°C after stabilisation if reference available); unplug test produces invalid status not bogus zero | TEL-002, probe |
| TEL-006 | Optical wheel sensing bench and car integration; marks, rigid bracket, pulse count, effective wheel circumference; period-based RPM and inactivity timeout | Manual 20-revolution test counts expected transitions/pulses; no stationary false counts; safe clearance through suspension travel | IR sensor, car |
| TEL-007 | microSD module, card FAT32, separate SPI test; write/read CSV; SD unplug/reboot handling | Record a known 100-row test and verify file; report missing card and no fabricated data; file remains recoverable after controlled restart | TEL-002, microSD |
| TEL-008 | Modular integrated firmware: sensor acquisition, timestamp, wheel estimate, validity flags, OLED, SD append, queue; simulated speed input allowed when IR delayed | 15-minute bench session at nominal 10 Hz; sample sequence tracked, no resets, sensor errors flagged; separate network blocking from sampling | TEL-003–007 |
| TEL-009 | Laravel scaffold, local MySQL migrations, devices/runs/samples, auth, validation, tests; define API contract | Seeded synthetic batch accepted, repeat produces zero additional rows, incorrect tokens/payloads rejected, ownership checked | TEL-000; parallel with bench |
| TEL-010 | Hosted environment, HTTPS, secrets, private DB, deploy migration and monitor errors; simulated POST from workstation | API reachable over HTTPS, correct sample persisted; DB inaccessible directly from client; smoke and backup/restore check | TEL-009 |
| TEL-011 | ESP32 cloud integration: Wi-Fi connect, TLS certificate validation, POST batches, acknowledgements, retry/backoff, persistent recovery | Physical/simulated data matches local CSV; duplicate retries ignored; controlled 2-minute network interruption then all confirmed samples recovered | TEL-008/010 |
| TEL-012 | Android scaffold: Compose design system, login, routing, API client/repository, loading/error states; test against seeded API | Real API login and read access, correct vehicle/run selection, no DB credentials in app, Android device test | TEL-009; parallel |
| TEL-013 | Android live screens: connection/staleness, speed/RPM/temp, elapsed time/distance, axes; short incremental charts | Fresh values during normal connection within target 5 seconds; stale status within configured timeout; no repeated records in UI | TEL-011/012 |
| TEL-014 | Android history and analytics: list/filter runs; details, speed/temperature/motion charts, run summary, compare runs, CSV export | Metrics match golden synthetic dataset; incomplete/missing samples clearly labelled and graph gaps visible; exported data matches selected run | TEL-013 |
| TEL-015 | Mechanical integration: trial mount, measure mass and clearances, secure electronics and strain-relief wires; prototype PCB only after stable fit | Full suspension/steering movement, no interference, no unsecured battery, stable power >15 min; no radio-control degradation | TEL-008 and car |
| TEL-016 | Controlled ground runs (baseline, stop/start, incline, surfaces, thermal), reference distance/speed, interruption and repeatability tests | Evidence-based results with limitations; speed/distance within initial ±10% target on flat non-slip surface or documented error/recalibration; no duplicate records | TEL-011/014/015 |
| TEL-017 | Release and portfolio: architecture, final pin map, BOM, diagrams, code, API contract, ERD, test report, results plots, APK, demo video, interview notes | One end-to-end RC drive produces data displayed and analysed on Android; cleaned repo without secrets; Rayaansh personally explains each subsystem | TEL-016 |

**Implementation rule:** Breadboard first; individual sensor tests before integrated firmware; integrated bench test before soldering permanent PCB. A working bench setup is an acceptable first milestone if mounting space or weight requires redesign. No need to solder the final PCB during the first weekend.

### Initial weekend plan (24–27 December 2026)

| Date | Proposed activities |
|---|---|
| Thu 24 Dec | Inventory arriving components, inspect pins/connector labels, prepare PC tools and private Git repo. Verify the Micro-USB data cable and program ESP32. Check OLED separately if wiring is confirmed. |
| Fri 25 Dec | I2C scan/OLED, DS18B20 with 4.7 kOhm resistor if arrived; microSD formatting and stand-alone test if card is available. Begin local API/data contract and sample fixture in parallel. |
| Sat 26 Dec | Receive and test RC car unchanged. Photograph top/underside/battery area, measure wheel rollout circumference, mounting footprint and baseline clearance/handling. If IR arrived, plan safe stationary bracket and validate pulse counts; otherwise defer TEL-006. |
| Sun 27 Dec | Practise soldering on scrap/perfboard, fit loose headers only where needed, initialise MPU6050, check two-device I2C, record bench results. Do not permanently solder/unmount the RC electronics yet. |

### Estimated timeline
- **24–27 Dec:** TEL-000–004 foundations; TEL-005/007 where parts arrive; RC inspection.
- **28 Dec–3 Jan:** complete independent sensors and bench firmware; local API/data contract (TEL-005–009).
- **4–10 Jan:** deploy API, integrate network and offline recovery (TEL-010–011); Android foundation (TEL-012).
- **11–17 Jan:** live Android telemetry (TEL-013); trial mounting and progress checks.
- **18–31 Jan:** history, analytics, reliable mechanical integration and test runs (TEL-014–016), first demonstration target.
- **February:** improvements, repeat tests, documentation and interview/demo readiness (TEL-017).
- College workload and delivery delays may extend the baseline; validate quality rather than forcing dates.

## 5. Firmware requirements

- C/C++ using Arduino IDE/ESP32 core. Use meaningful structs, functions, module separation and explicit unit names.
- Target acquisition at 10 Hz (every 100 ms) for unified telemetry: 6,000 samples per 10 minutes; 9,000 per 15 minutes. IMU can be sampled at 20–50 Hz and reduced to the documented stream. Temperature ~1 Hz or according to conversion time; retain freshness age, do not block acquisition.
- Wheel pulses use interrupt/pulse counting, known pulses per revolution and period-based speed at low RPM; timeout for stopped wheel; filter spurious pulses using empirically tested thresholds. Use a safe stationary mounting reference that does not change gap with suspension. Mark count is configurable and verified.
- Measured loaded rolling circumference (m) × RPM × 60/1000 = wheel-derived km/h. Cumulative wheel rotation × circumference = estimated unsigned distance; one-channel pulse sensor cannot determine direction; wheel slip/lift invalidates ground distance.
- Mount IMU rigidly near chassis centre, record axes and calibration. Raw acceleration includes gravity; report raw axis accelerations, or calibrated longitudinal/lateral estimates only after orientation/gravity compensation validation. Do not integrate accelerometer to claim absolute speed/position.
- DS18B20 casing/surface temperature is not winding temperature; label the actual surface measured. Missing/invalid sensors yield null and validity flags.
- Single run per boot/armed session in MVP; assign unique run UUID locally (including offline), device registered beforehand. Preserve sequence and elapsed time from monotonic timer. NTP UTC when synchronised; otherwise captured_at is null, not replaced by server receive time. Reboot begins a new run; never reset a sequence within an existing run.
- OLED refresh 2–4 Hz, distinct error/SD/Wi-Fi indicators. Avoid misleading stale readings.
- Batch 20 samples every ~2 s initially, maximum 100 records per API request; backoff with jitter on transient failure. Separate sampling and upload tasks/queue to avoid blocking sensor timing.
- Append and periodically flush to microSD; track per-run acknowledgements durably, preserve unacknowledged samples, replay oldest pending and deduplicate on server. On SD failure use bounded RAM, expose overflow/drop counts and explicit gaps; no assertion of lossless recording on power interruption. Test card corruption/restart and safe file closing.
- Provision separate device-specific write token outside Git; use verified TLS root with proper time validation, do not disable certificate checks. Never log credentials.

## 6. Backend and database baseline

### Schema
| Entity | Key data |
|---|---|
| users | Account identity, hashed passwords; API access tokens managed separately. |
| vehicles | id, display_name, model, owner_id, active; MVP one vehicle. |
| devices | id, vehicle_id, device_code UNIQUE, hashed write credential (or scoped credential relation), firmware_version, last_seen_at, status. |
| test_runs | UUID id, device_id, started_at nullable, ended_at nullable, status (active/complete/incomplete), test_name, condition/notes, calibration snapshot (wheel circumference, pulses per revolution, axes, firmware version), session stats. |
| telemetry_samples | run_id, sequence, elapsed_ms, captured_at UTC nullable, received_at UTC, raw pulse count, wheel_rpm, estimated_speed_kmh, estimated_distance_m, acceleration_x/y/z_mps2, gyro_x/y/z_dps, measured_temp_c/temp_age_ms, RSSI, quality flags, ingest source. |
| telemetry_events | device_id/run_id, time, event type, error or reconnect/drop count; optional diagnostic events. |

Unique non-null composite key (run_id, sequence); index (run_id, elapsed_ms); useful indexes on device/run dates. InnoDB foreign keys; numeric fields nullable when invalid, no artificial zero. Timestamps UTC, display local time in Android. Treat calibration and units as immutable for a run. Store raw samples, derive summary from valid samples; update summaries for late arrivals. Keep data owner-scoped; implement retention/export/backup policy before long-term hosting.

### REST API v1
| Method / endpoint | Caller | Purpose |
|---|---|---|
| POST /api/v1/auth/token | Android | Issue user read/management token using login credentials. |
| DELETE /api/v1/auth/token | Android | Log out / revoke current token. |
| POST /api/v1/device/runs | ESP32 | Idempotently register locally generated UUID and run metadata; enforce device ownership. |
| POST /api/v1/device/runs/{runId}/samples | ESP32 | Validate batch schema, persist transaction, return exact accepted/existing sequence IDs; reject conflicting duplicate content. |
| POST /api/v1/device/runs/{runId}/complete | ESP32 | Optional clean close with last sequence; incomplete if interrupted; accept authorised late backlog. |
| GET /api/v1/vehicles | Android | List permitted vehicles and status. |
| GET /api/v1/vehicles/{id}/latest | Android | Latest reading, freshness, last_seen, run identifier. |
| GET /api/v1/runs | Android | Paginated list and filters. |
| GET /api/v1/runs/{id} | Android | Details, status and calibration. |
| GET /api/v1/runs/{id}/samples?after_seq=...&limit=... | Android | Sequence-based paginated sample retrieval; history reconciliation for late rows/gaps. |
| GET /api/v1/runs/{id}/summary | Android | Counts, quality and summary metadata; Android also computes analytics from samples. |
| GET /api/v1/runs/{id}/export.csv | Android | Versioned raw CSV export with units. |
| PATCH /api/v1/runs/{id} | Android | Update test name/condition/notes, not raw telemetry. |

**Ingestion:** HTTPS JSON with device write credential, authenticate device independent of Android user; backend verifies run ownership. Idempotent identical retry acknowledged; conflicting duplicate returns conflict. Acknowledge only committed inserts/existing identical records. Invalid body rejected; retry only transient failures. Use request size limits, validation of types/units and plausible physical ranges based on calibrated sensor capability, rate limits with capacity for catch-up, log errors without secrets. API returns clear 401/403/409/422/429/5xx responses. Device token is revocable and scoped to own run; user token permissions and authorization apply to every resource. Store secrets in server environment, secure Android token via Keystore-backed storage, enforce database least privilege, HTTPS-only, backups and monitoring.

**Example batch (illustrative, not measured):**

```json
{
  "schema_version": 1,
  "samples": [
    {
      "sequence": 125,
      "elapsed_ms": 12500,
      "captured_at": null,
      "wheel_pulse_count": 24,
      "wheel_rpm": 82.0,
      "estimated_speed_kmh": 1.08,
      "estimated_distance_m": 5.28,
      "acceleration_x_mps2": 0.15,
      "acceleration_y_mps2": 0.22,
      "acceleration_z_mps2": 9.70,
      "gyro_x_dps": 0.03,
      "gyro_y_dps": 0.04,
      "gyro_z_dps": 0.22,
      "measured_temp_c": 31.8,
      "temp_age_ms": 300,
      "wifi_rssi_dbm": -55,
      "quality_flags": ["clock_unsynchronised"]
    }
  ]
}
```

The example assumes a 0.22 m circumference and illustrative values. Unit and key naming will be frozen in API v1 before firmware/mobile integration.

## 7. Android requirements

Native Android Kotlin + Jetpack Compose; dark charcoal motorsport-inspired theme with accessible contrast, semantic labels, sufficient touch targets, clear units and status. No copied proprietary dashboards. App screens:
1. Sign in and connection/device selection; vehicle name, last contact and firmware status.
2. **Live telemetry**: current speed estimate, wheel RPM, estimated distance, elapsed run time, casing temperature, acceleration/gyro and network/data status; refresh incremental samples in foreground using initial 1–2-second polling, back off on errors; chart recent window; label delayed/offline, not live if stale.
3. **Run history:** list with timestamps/status/condition, filter, select, rename and annotate without altering samples.
4. **Run analysis:** charts vs elapsed seconds (speed, RPM, acceleration axes, rotation, temperature), peak values, time-weighted average speed over valid intervals, distance estimate, duration, sample count, missing/invalid data indicator. Compute acceleration estimate from speed change only for valid aligned intervals; raw IMU gravity limitation explicit. Temperature rise = final valid casing reading minus initial valid reading with coverage reported. No interpolation over gaps.
5. **Compare runs:** two selected runs on same elapsed-time axis; compare maximum and average speed estimates, duration, distance, initial/final/maximum temperature, peak raw acceleration or validated calibrated acceleration; compare using matching calibration/conditions and show differences. Mark different run lengths and gaps. No invented lap times or track position; lap timing optional only with future validated marker system.
6. **Export:** retrieve complete CSV and share via Android share sheet; include run/calibration metadata, unit headers; optional report screenshot or PDF in future.
7. **Settings:** units, refresh interval, sign out, app/build version. Optional cached completed runs in Room, with offline indicator; no claims of full offline mobile live operation without internet.

UI separates data/repository from ViewModel and Compose, uses coroutines/Flow, lifecycle-aware refresh, explicit handling for no data/loading/invalid data/unauthorised/connection errors. Test with fixture data, emulator and physical phone. Avoid manual polling each raw sample; batch and downsample display only, preserve full raw exports.

## 8. Engineering validation matrix

| Test | Initial acceptance target |
|---|---|
| Power and isolation | Verified 5 V and 3.3 V rails; no overheating, brownouts or shorts; all peripherals compatible. |
| Mount/handling | Original RC functions unchanged; sensor bracket and cables outside moving parts; stable power bank retention and acceptable handling with added mass. |
| Wheel pulses | 20 rotations measured correctly during repeat tests; pulses per revolution documented; no false counts after stopping. |
| Speed/distance | Reference timed measured-distance test on flat dry non-slip surface: within ±10% target, otherwise report actual error and recalibrate. |
| IMU | Stable static axes; documented orientation, bias and gravity; repeat movement response. |
| Temperature | Compare against known reference (target within ±2°C under stable conditions); error flag on disconnect. |
| Sampling | 10 Hz nominal for 15 min; sample count, actual intervals, gaps, missed records and reset counts recorded. |
| SD | Verify written vs read sample counts, parse CSV, recover after controlled reboot; distinguish last unflushed records if lost. |
| API security | Invalid/revoked device token, wrong vehicle/run, oversized/invalid batch and wrong user rejected; no exposed DB secrets. |
| Data integrity | Repeat identical batch: no duplicates; conflicting sample rejected; counts between acknowledged SD and cloud match. |
| Interruption | 2-min outage then catch-up, no loss of durable queued samples within tested capacity; app displays stale then recovered. |
| Endurance | 15-min telemetry bench operation and controlled vehicle test within vehicle battery/runtime limitations; evaluate power bank auto-off. |
| Android accuracy | Golden fixture asserts metrics, comparison and CSV; missing data and old data shown honestly. |
| Portfolio demo | One actual run visible on phone, history and comparison accessible, calibration and test limitations explained. |

Suggested controlled experiments: baseline flat track; repeated acceleration/stops; same course at different operator inputs; shallow incline; repeat surfaces; casing temperature trend at normal duty. Use a safe space, original remote control, no water mist, no excessive motor stalling or loading. Record run condition, surface, wheel circumference, vehicle mass and operator, and repeat tests. Use consistent start/end definitions.

## 9. Repository and delivery structure

```text
RaceSense/
  README.md
  docs/
    project-plan.md
    architecture.md
    bom.md
    hardware-pinout.md
    wiring-diagrams/
    api-contract.md
    database-erd.md
    calibration.md
    validation-report.md
    engineering-log.md
  firmware/
    RaceSense.ino
    config.example.h
    src/
      sensors/
      telemetry/
      storage/
      network/
      display/
    examples/
  backend/
    laravel application's directories
  android/
    gradle project, app/
  tools/
    telemetry-simulator/
    optional-c-analyser/
  tests/
    fixtures/
    test-results/
  portfolio/
    sanitised screenshots, photos, demo video and README
```

Start with a private GitHub repository; exclude .env, Wi-Fi credentials, device tokens, keystore/signing material and private URLs/credentials from commits. Store sample synthetic fixtures in repo; consent and redact sensitive data before sharing. Use phase tags such as TEL-002-pass, clear incremental commits and personal notes of what Rayaansh built.

### Technical portfolio deliverables
- Working RC telemetry demonstrator, firmware, Laravel API, online MySQL and installable Android APK.
- System architecture and final wiring, BOM, API contract, ERD and calibration log.
- Recorded tests and results with measured errors, screenshots, raw CSV files and comparison plots.
- Brief demo video: RC drive, live Android screen, run history and comparative analysis.
- One-page portfolio project summary, interview questions and a truthful updated resume entry only after completion.
- Optional independent C command-line analyser consuming the exported CSV if a dedicated C programming example is desired. Core app analytics now live in Kotlin; firmware retains substantial C/C++ work.

## 10. Decisions and open items

**Proposed locked direction after review:** Storio RC car; independent telemetry; Android native; Laravel API/MySQL; optional microSD backup (required for demonstrated offline recovery); secure REST; Git-based incremental delivery.

**Still to verify:** delivered pinouts/logic, actual OLED type and MPU6050 headers, IR delivery and optical mounting, microSD card ownership, USB cable data support, 4.7 kOhm pull-up, mechanical footprint/payload and temperature probe attachment, power bank low-current continuous output, available Laravel/PHP hosting and HTTPS endpoint, Android phone/OS compatibility. No hardware wiring or implementation is represented as tested yet.

**Next action:** TEL-000 and TEL-001. Bring photos of received ESP32 front/back, OLED pin labels, MPU6050 and the other modules. Once jumpers and correct data cable are available, start TEL-002; no need to wait for the RC car or permanent PCB.

## Engineering references
- Espressif Arduino-ESP32 getting started: https://docs.espressif.com/projects/arduino-esp32/en/latest/getting_started.html
- Espressif Arduino-ESP32 GPIO: https://docs.espressif.com/projects/arduino-esp32/en/latest/api/gpio.html
- Espressif Arduino-ESP32 Wi-Fi: https://docs.espressif.com/projects/arduino-esp32/en/latest/libraries/wifi.html
- Laravel Sanctum (mobile token authentication): https://laravel.com/docs/12.x/sanctum
- Laravel validation: https://laravel.com/docs/12.x/validation
- Laravel rate limiting: https://laravel.com/docs/12.x/rate-limiting
- MySQL 8.4 CREATE TABLE and keys: https://dev.mysql.com/doc/refman/8.4/en/create-table.html
- Android official recommended architecture: https://developer.android.com/topic/architecture/recommendations
- Robocraze SD module data logging: https://robocraze.com/blogs/post/arduino-sd-card-module-data-logger

