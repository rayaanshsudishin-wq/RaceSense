# GitHub workflow and publishing

## First setup
Rayaansh creates a private GitHub repository called RaceSense (or supplies an existing repository URL). Use his own login locally; do not send tokens in chat. Extract starter files into an empty directory; inspect every file. If the repo already has content, clone first and merge via branch rather than overwrite.

```sh
git init -b main
git add .
git commit -m "docs: establish RaceSense roadmap and preview"
git remote add origin https://github.com/<RAYAANSH_USERNAME>/RaceSense.git
git push -u origin main
```
Use GitHub Desktop or gh auth login locally if needed. Configure commit identity to Rayaansh only on his own machine/account. No remote or username has been assumed here.

## Issues and board
Create one issue per phase from ROADMAP.md, title e.g. TEL-002 ESP32 setup. Set milestones R1–R5 and labels hardware, firmware, backend, android, web, validation, documentation as appropriate. Set statuses Backlog, Ready, In progress, Blocked, In review, Verified; add optional Deferred for out-of-scope only. Make GitHub Project board view by Status, table by phase and roadmap by dates. Use issue template and link acceptance evidence/PR. Keep docs/phases.json as canonical version-controlled progress record; issue board is operational mirror, updated during PR review. Closing an issue alone does not mean a validated phase.

Each verified phase: link PR/commit/evidence, actual measured result and date; move issue to Verified and close. Update phases.json status to verified, evidence to a non-empty repository path, issue or PR reference; run python3 tools/roadmap.py. Never fabricate evidence. Keep private logs out of repo and use a sanitized summary.

## Dashboard
Build/preview locally using web-dashboard directory. The checked-in demo is synthetic and intentionally not live. Configure config.json only once the actual HTTPS read-only public snapshot endpoint exists. Set mode to public_demo and api_url to approved endpoint. Laravel/MySQL must run on a separate HTTPS host. No SQL calls, passwords, signing keys or tokens in frontend. In actual private operations prefer authenticated same-origin server UI; public demo exposes only an opt-in redacted snapshot. The site polls API directly; CI should not periodically dump data into Git.

## Release gate
1. Complete and document all required implementation phases through TEL-022. Decide whether optional GPS stays in scope; mark its verified or deferred state (with reason).
2. Review exactly what will be public. Inspect commits/history and artifact; if prior history contains secrets, revoke them and sanitize before public exposure. Keep private GPS and data on server.
3. Configure and test approved real demo endpoint; verify privacy and revocation. Set mode public_demo in config.json and URL (not secret).
4. Review deployment workflow action versions and policy; create GitHub Pages site via Settings > Pages > GitHub Actions when ready. Private repository Pages availability depends on account plan, and Pages may be public even for private repo. If needed use separate approved public demo repository and copy only approved static release artifacts; never switch private source repo to public without approval.
5. On main, run roadmap check, JS tests, and release gate python3 tools/roadmap.py --release. The manual publish workflow refuses to start unless all required pre-release phases verified, optional phases resolved, owner approval recorded, config points to real HTTPS endpoint. This prevents accidental early publication but is not a substitute for review.
6. Manually dispatch Publish dashboard. Test the returned URL, API/CORS, live/stale states, approved demo run and historical comparisons, sensitive-data absence; then verify TEL-023, tag v1.0.0, publish approved portfolio and short video. No public release actually performed by this starter.

## References
- GitHub Projects: https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects
- Pages: https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages
- Pages custom workflows: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
- GNSS example family (selection pending): https://content.u-blox.com/sites/default/files/MAX-M10_ProductSummary_UBX-20017987.pdf
- Example weather service: https://open-meteo.com/en/docs/historical-forecast-api
