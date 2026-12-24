#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
for file in .env .env.local .env.production .env.production.local; do
  if [[ -e "$file" ]]; then echo "QA requires an isolated checkout without $file" >&2; exit 1; fi
done
[[ -f .next/market-qa-build ]] || { echo "Missing isolated QA build" >&2; exit 1; }
export E2E_TEST=1 NEXT_PUBLIC_SITE_URL=http://127.0.0.1:4187
export NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54329
export NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=test-only
SUPABASE_SECRET_KEY="$(node -p "'sb_secret_' + require('node:crypto').randomBytes(32).toString('hex')")"
export SUPABASE_SECRET_KEY
export ADMIN_EMAILS=admin@example.test RESEND_API_KEY='' NEXT_TELEMETRY_DISABLED=1
node tests/e2e/support/supabase-server.mjs &
fixture=$!
trap 'kill "$fixture" 2>/dev/null || true' EXIT
for attempt in {1..50}; do
  kill -0 "$fixture" || exit 1
  if curl -fsS --noproxy '*' "$NEXT_PUBLIC_SUPABASE_URL/__test/health" >/dev/null 2>&1; then
    kill -0 "$fixture" || exit 1
    node_modules/.bin/next start -H 127.0.0.1 -p 4187
    exit $?
  fi
  sleep 0.1
done
echo 'Market test fixture did not start' >&2
exit 1
