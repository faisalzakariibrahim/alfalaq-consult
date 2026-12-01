#!/usr/bin/env bash
# Applies supabase/migrations/0001_contact.sql (twice, to prove idempotency) to a throwaway local
# PostgreSQL 16 with Supabase-like roles, then runs tests.sql and a concurrency check.
# Needs to run as root (uses the postgres OS user). Port 55433, data in /tmp/alfalaq-pg.
set -euo pipefail
cd "$(dirname "$0")"
ROOT=$(cd ../.. && pwd)
BIN=/usr/lib/postgresql/16/bin
EXT=$($BIN/pg_config --sharedir)/extension
DATA=/tmp/alfalaq-pg
PORT=55433
PSQL="su postgres -c"

install -m 644 pg_cron.control pg_cron--1.6.sql "$EXT/"   # test stub, see pg_cron.control
if [ ! -s "$DATA/PG_VERSION" ]; then
  mkdir -p "$DATA" && chown postgres "$DATA"
  su postgres -c "$BIN/initdb -D $DATA -A trust >/dev/null"
fi
su postgres -c "$BIN/pg_ctl -D $DATA -o '-p $PORT -k /tmp' -l $DATA/log status >/dev/null" || \
  su postgres -c "$BIN/pg_ctl -D $DATA -o '-p $PORT -k /tmp' -l $DATA/log -w start >/dev/null"

q() { su postgres -c "psql -h /tmp -p $PORT -X -v ON_ERROR_STOP=1 $*"; }
q "-d postgres -qc 'drop database if exists contact_test'" >/dev/null
q "-d postgres -qc 'create database contact_test'" >/dev/null
cp supabase-roles.sql tests.sql "$ROOT/supabase/migrations/0001_contact.sql" /tmp/ && chmod 644 /tmp/supabase-roles.sql /tmp/tests.sql /tmp/0001_contact.sql
q "-d contact_test -q -f /tmp/supabase-roles.sql" >/dev/null 2>&1 || true   # roles are cluster-wide; may already exist
q "-d contact_test -q -c \"grant usage on schema public to anon, authenticated, service_role; alter default privileges in schema public grant all on tables to anon, authenticated, service_role; alter default privileges in schema public grant all on functions to anon, authenticated, service_role; alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;\"" >/dev/null
echo "apply #1"; q "-d contact_test -q -f /tmp/0001_contact.sql" >/dev/null
echo "apply #2 (idempotency)"; q "-d contact_test -q -f /tmp/0001_contact.sql" >/dev/null
echo "PASS migration applies twice without error"
q "-d contact_test -f /tmp/tests.sql"

# Concurrency: 20 parallel calls with the SAME token from different IPs -> exactly one 'ok'.
q "-d contact_test -qc 'truncate public.contact_rate_limits, public.contact_form_tokens_used, public.contact_submissions'" >/dev/null
TOK=$(printf race | sha256sum | cut -d' ' -f1)
for i in $(seq 20); do
  IPH=$(printf "race-ip-$i" | sha256sum | cut -d' ' -f1)
  q "-d contact_test -tAc \"set role service_role; select public.contact_submit('$IPH','$TOK','Race','race@example.com',null,'AI automation','Concurrent submission.',5,30,3600)\"" &
done > /tmp/race.out; wait
OKS=$(grep -c '^ok$' /tmp/race.out || true); USED=$(grep -c '^token_used$' /tmp/race.out || true)
if [ "$OKS" = 1 ] && [ "$USED" = 19 ]; then echo "PASS concurrency: 20 parallel uses of one token -> 1 ok, 19 token_used"; else echo "FAIL concurrency: ok=$OKS token_used=$USED"; exit 1; fi
echo "ALL DATABASE CHECKS PASSED"
