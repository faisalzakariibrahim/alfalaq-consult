#!/usr/bin/env bash
# Checks .gitignore against files that must never be committed (and two that must be).
set -u
G=$(mktemp -d); cp "$(dirname "$0")/../.gitignore" "$G/"; cd "$G" && git init -q
fail=0
for f in .env .env.local .env.production .env.development .env.vercel .env.production.local .envrc \
         .vercel/project.json supabase/.temp/project-ref supabase/.branches/x qa/server-3000.log qa/mock-supabase.log; do
  mkdir -p "$(dirname "$f")"; touch "$f"
  if git check-ignore -q "$f"; then echo "PASS  ignored $f"; else echo "FAIL  not ignored $f"; fail=1; fi
done
for f in .env.example qa/api-tests.sh; do
  mkdir -p "$(dirname "$f")"; touch "$f"
  if git check-ignore -q "$f"; then echo "FAIL  wrongly ignored $f"; fail=1; else echo "PASS  tracked $f"; fi
done
exit $fail
