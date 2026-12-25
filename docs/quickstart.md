# Quickstart — run the JERSIX demo in 5 minutes

JERSIX is an open-source **reference implementation** for AI smart glasses:
companion-app WebView UI + device-management admin dashboard + PHP/MySQL API.
It is **not** a buildable glasses app (Bluetooth/hotspot protocol not open
source, Android layer is a bridge shell + stubs, no APK). This guide runs
what *is* in the repo: the UI, the admin dashboard, and the backend API.

## Option A — static preview (1 minute, no backend)

```bash
git clone https://github.com/xiaoyaozi910256/jersix-ai-glasses.git
cd jersix-ai-glasses
python3 -m http.server 8080
```

Open:

- Companion-app UI: http://localhost:8080/app/assets/
- Admin dashboard shell: http://localhost:8080/admin/

The UI renders fully (27 language packs, all pages). Admin overview/users/
devices need the API (Option B); other admin pages are labeled demo
placeholders by design.

## Option B — full backend demo (PHP + MySQL, ~5 minutes)

Prerequisites: PHP 8+, MySQL 8 (or MariaDB), Node 18+ for tests.

```bash
# 1) Database (31 tables, utf8mb4)
mysql -u root -p -e "CREATE DATABASE jersix CHARACTER SET utf8mb4;"
mysql -u root -p jersix < docs/schema.sql

# 2) Config — copy template OUTSIDE web root and fill your own values
mkdir -p server
cp api/config.example.php server/api-config.php
# generate hashes for admin password and app key:
php -r "echo password_hash('change-me-admin', PASSWORD_DEFAULT), PHP_EOL;"
php -r "echo password_hash('change-me-app-key', PASSWORD_DEFAULT), PHP_EOL;"
# put the hashes + DB credentials + a long random app_hmac_secret
# into server/api-config.php (never commit this file)

# 3) Serve
php -S localhost:8080

# 4) Verify
curl "http://localhost:8080/api/index.php?action=health"
```

Then open http://localhost:8080/admin/ and log in with the admin password
you hashed in step 2. Overview/users/devices read the real API (empty until
a client reports).

### Simulate a device report (HMAC-signed)

`app_report` requires `X-App-Key`, `X-Timestamp`, and
`X-Signature = hex(HMAC-SHA256(app_hmac_secret, timestamp + "." + rawBody))`
(contract + test vectors: [hmac-signing.md](hmac-signing.md)):

```bash
BODY='{"device_uuid":"demo-phone-001","glasses_serial":"demo-001","battery_percent":86}'
TS=$(date +%s)
SIG=$(printf '%s' "$TS.$BODY" | openssl dgst -sha256 -hmac 'YOUR_HMAC_SECRET' | awk '{print $2}')
curl -X POST "http://localhost:8080/api/index.php?action=app_report" \
  -H 'Content-Type: application/json' \
  -H 'X-App-Key: change-me-app-key' \
  -H "X-Timestamp: $TS" \
  -H "X-Signature: $SIG" \
  -d "$BODY"
```

Refresh the admin dashboard — the demo device should appear under Devices.
Wrong secret → `401 bad_signature`; unconfigured secret →
`503 hmac_not_configured`. That is the contract working, not a bug.

## Option C — checks only

```bash
npm test   # JS syntax + secret-regression scan + HMAC contract vectors + smoke
```

## What you cannot run from this repo

- A release APK / the glasses connection itself: native protocol is not
  open source, `app/android/` is a bridge shell + 17 stubs, third-party
  libs/keystore absent. See [faq.md](faq.md).
- Admin demo pages (firmware/store/orders/analytics/...) have no backend
  yet — wiring them to real API endpoints is a welcome contribution,
  see [../CONTRIBUTING.md](../CONTRIBUTING.md) and good-first-issues.

## Next steps

- Schema design: [database.md](database.md)
- Bridge interface for your own native layer: [native-bridge.md](native-bridge.md)
- Market/tech research: [ai-glasses-deep-research.md](ai-glasses-deep-research.md)
- Agent brief (Claude Code / Codex / Cursor): [../AGENTS.md](../AGENTS.md)
