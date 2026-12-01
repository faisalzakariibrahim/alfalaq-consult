#!/usr/bin/env bash
# Test servers (test values only, no real services):
#   :54321  mock Supabase (qa/mock-supabase.py)
#   :3000   app with test env, TRUST_PROXY_HEADERS=1 (so tests can set client IPs via X-Forwarded-For)
#   :3001   app with no env at all (503 path)
#   :3003   app with test env but no TRUST_PROXY_HEADERS (production off Vercel: no trusted IP -> 400)
cd "$(dirname "$0")/.."
./qa/stop-servers.sh
: > qa/mock-supabase.log
nohup python3 qa/mock-supabase.py 54321 qa/mock-supabase.log > /dev/null 2>&1 &
SECRET="$(openssl rand -base64 48)"; SALT="$(openssl rand -base64 32)"
common() { env SUPABASE_URL=http://127.0.0.1:54321 SUPABASE_SERVICE_ROLE_KEY=test-service-role-key \
  CONTACT_FORM_SECRET="$SECRET" IP_HASH_SALT="$SALT" NEXT_TELEMETRY_DISABLED=1 "$@"; }
common TRUST_PROXY_HEADERS=1 nohup pnpm start -p 3000 > qa/server-3000.log 2>&1 &
env -u SUPABASE_URL -u SUPABASE_SERVICE_ROLE_KEY -u CONTACT_FORM_SECRET -u IP_HASH_SALT \
  NEXT_TELEMETRY_DISABLED=1 nohup pnpm start -p 3001 > qa/server-3001.log 2>&1 &
common nohup pnpm start -p 3003 > qa/server-3003.log 2>&1 &
for p in 3000 3001 3003; do
  for i in $(seq 40); do curl -s -o /dev/null "http://localhost:$p/robots.txt" && break; sleep 0.25; done
done
