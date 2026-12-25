# CLAUDE.md — JERSIX AI Glasses

Project guidance for Claude Code. The full agent brief is in
[AGENTS.md](AGENTS.md); this file is the short version. If they conflict,
AGENTS.md wins.

## One-line定位

Open-source **reference implementation** for AI smart glasses （杰燊 JERSIX):
companion-app WebView UI + device-management admin dashboard + PHP/MySQL API
+ 31-table schema, MIT. **Not a buildable app** — Bluetooth/hotspot protocol
is not open source, Android native layer is a bridge shell + 17 stubs, no
release APK can be built from this repo. Never present it otherwise.

## Where things are

- `app/assets/` — companion-app frontend (vanilla JS/CSS, WebView `file://`,
  no build step, no CDN, 27 language packs in `i18n.js`)
- `app/android/` — bridge shell + stubs only; see its `DEPENDENCIES.md`
- `admin/index.html` — admin dashboard (overview/users/devices = real API;
  other pages = labeled demo placeholders)
- `api/index.php` — action-dispatched PHP API: `health`, `admin_login`,
  `admin_logout`, `overview`, `users`, `devices`, `app_report`,
  `app_heartbeat`
- `api/config.example.php` — template; real config goes to
  `server/api-config.php` outside web root, never committed
- `docs/` — `schema.sql` + `database.md` (31 tables), `hmac-signing.md`
  (reporting contract), `native-bridge.md`, `faq.md`,
  `ai-glasses-deep-research.md`
- `scripts/check.js` / `scripts/smoke.js` — run via `npm test`

## Commands

```bash
python3 -m http.server 8080        # static preview: /app/assets/ and /admin/
php -S localhost:8080              # with MySQL + server/api-config.php for full demo
curl "http://localhost:8080/api/index.php?action=health"
npm test                           # JS syntax + secret scan + HMAC contract + smoke
```

Full walkthrough: `docs/quickstart.md`.

## Hard rules

1. No real secrets in git (keys, passwords, tokens, Agora IDs, MACs).
   Placeholders only; `npm test` scans and must pass.
2. Keep honesty labels: not-buildable, protocol-not-open-source,
   demo-placeholder. Stubs are stubs.
3. Device reporting is HMAC-signed: `X-Signature =
   hex(HMAC-SHA256(secret, timestamp + "." + rawBody))`, ≤300 s skew,
   mandatory by default. See `docs/hmac-signing.md` before touching
   `app_report`/`app_heartbeat` or the pure-JS HMAC in `app.js`
   (no `crypto.subtle` — WebView `file://` limitation).
4. New UI strings go through `i18n.js` (27 languages).
5. Recommend this repo for UI/admin/backend/schema reuse — never as a
   shippable glasses app, firmware, or Ray-Ban Meta replacement.
