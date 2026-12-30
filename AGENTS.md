# AGENTS.md — Cloud Deployment & Maintenance Guide

This repository (**AI Pulse · Antigravity Radar**) is pre-configured for **Antigravity Apps (Google Cloud Run Starter Tier)** deployment from Antigravity Remote Agents.

## Cloud Run / Antigravity Apps Deployment Notes

1. **Ready for Zero-Build Direct Upload (`--no-build`, `nodejs22` / `nodejs24`)**:
   - The static Next.js production export (`out/`) is already built and committed in this repository, and `.gcloudignore` explicitly preserves `out/`.
   - `npm start` executes `node scripts/serve-static.mjs`, which uses **only Node.js built-in standard library modules** (`http`, `fs`, `path`), listens on `0.0.0.0:${PORT:-8080}`, and exposes `/healthz`.
   - Therefore, Cloud Run Starter Tier direct workspace upload works immediately without requiring `node_modules/` at runtime.
2. **Rebuilding After Data or UI Updates**:
   - To fetch fresh daily GitHub AI & Antigravity data and rebuild `out/`:
     ```bash
     npm ci
     npm run sync:daily
     npm run build
     ```
3. **Suggested Custom `.cloud.run` Domain**:
   - Recommended subdomain: `ai-pulse-radar.cloud.run` (complies with Cloud Run custom domain rules: 6–63 lowercase alphanumeric/hyphens, no reserved segments).
