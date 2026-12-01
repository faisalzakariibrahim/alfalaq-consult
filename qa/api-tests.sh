#!/usr/bin/env bash
# Run after qa/start-servers.sh (see that file for what runs on each port).
cd "$(dirname "$0")/.."
B=http://localhost:3000
A=$B/api/contact
O='Origin: http://localhost:3000'
J='Content-Type: application/json'
pass=0; fail=0
check() { # name expected actual
  if [ "$2" = "$3" ]; then echo "PASS  $1 (got $3)"; pass=$((pass+1)); else echo "FAIL  $1 (expected $2, got $3)"; fail=$((fail+1)); fi
}
code() { curl -s -o /dev/null -w '%{http_code}' "$@"; }
dbcalls() { wc -l < qa/mock-supabase.log | tr -d ' '; }
stats() { curl -s http://127.0.0.1:54321/__stats; }
TOKRE='[0-9]{13}\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}'
token() { curl -s $B/ | grep -oE "$TOKRE" | head -1; }
# Pool of fresh single-use tokens, all old enough (>3s) once the pool is built.
POOL=(); for i in $(seq 45); do POOL+=("$(token)"); done; sleep 3.2; PI=0
next() { T=${POOL[$PI]}; PI=$((PI+1)); }
valid() { printf '{"name":"Test Person","email":"test@example.com","company":"","service":"AI automation","details":"We need help automating our invoices.","company_site":"","token":"%s"}' "$1"; }
send() { # ip [port] -> sets RES to the http code, using a fresh token (no subshell, so the pool index advances)
  next; RES=$(curl -s -o /dev/null -w '%{http_code}' -X POST -H "$O" -H "$J" -H "X-Forwarded-For: $1" -d "$(valid "$T")" "http://localhost:${2:-3000}/api/contact"); }
csp_count() { curl -s -D - -o /dev/null "$@" | grep -ci '^content-security-policy:'; }
csp_value() { curl -s -D - -o /dev/null "$@" | grep -i '^content-security-policy:' | cut -d' ' -f2- | tr -d '\r'; }

echo "== headers and CSP"
h=$(curl -s -D - -o /dev/null "$A")
for hdr in content-security-policy strict-transport-security x-content-type-options referrer-policy permissions-policy cross-origin-opener-policy x-frame-options; do
  echo "$h" | grep -qi "^$hdr:" && r=present || r=missing; check "$hdr on /api/contact" present $r
done
echo "$h" | grep -qi '^x-powered-by' && r=present || r=absent; check "no X-Powered-By" absent $r
check "/api/* CSP is the strict JSON policy" "default-src 'none'; frame-ancestors 'none'" "$(csp_value $A)"
for p in / /privacy /nope /nope.png /nope.txt /nope.ico '/_next/image?url=%2Fx.png&w=64&q=75' /api /opengraph-image; do
  check "exactly one CSP on $p" 1 "$(csp_count "$B$p")"
  csp_value "$B$p" | grep -q "'nonce-" && r=nonce || r=other; check "nonce CSP on $p" nonce $r
done
check "exactly one CSP on / with Purpose: prefetch" 1 "$(csp_count -H 'Purpose: prefetch' $B/)"
csp_value -H 'Purpose: prefetch' $B/ | grep -q "'nonce-" && r=nonce || r=other; check "nonce CSP on / with Purpose: prefetch" nonce $r
check "exactly one CSP on RSC prefetch" 1 "$(csp_count -H 'RSC: 1' -H 'Next-Router-Prefetch: 1' $B/)"
for p in /hero-bg.mp4 /brand/logo-mark-64.png /robots.txt /.well-known/security.txt /_next/static/nope.js; do
  check "exactly one CSP on $p" 1 "$(csp_count "$B$p")"
  csp_value "$B$p" | grep -q "script-src 'none'" && r=fallback || r=other; check "static fallback CSP on $p" fallback $r
done
check "doc request with Next-Router-Prefetch only -> 400" 400 "$(code -H 'Next-Router-Prefetch: 1' $B/)"
check "doc request with Next-Router-Prefetch only on /privacy -> 400" 400 "$(code -H 'Next-Router-Prefetch: 1' $B/privacy)"
check "real RSC prefetch still 200" 200 "$(code -H 'Next-Router-Prefetch: 1' -H 'RSC: 1' $B/)"
check "normal page still 200" 200 "$(code $B/)"

echo "== logo and icons"
ct() { curl -s -o /dev/null -w '%{http_code} %{content_type}' "$B$1"; }
check "/favicon.ico served" "200 image/x-icon" "$(ct /favicon.ico)"
check "/icon.png served" "200 image/png" "$(ct /icon.png)"
check "/apple-icon.png served" "200 image/png" "$(ct /apple-icon.png)"
check "/brand/logo-mark-64.png served" "200 image/png" "$(ct /brand/logo-mark-64.png)"
check "/brand/logo-mark-128.png served" "200 image/png" "$(ct /brand/logo-mark-128.png)"
check "/brand/alfalaq-logo-full.jpg served" "200 image/jpeg" "$(ct /brand/alfalaq-logo-full.jpg)"
check "old /icon.svg gone" 404 "$(code $B/icon.svg)"
html=$(curl -s $B/)
echo "$html" | grep -qE '<link rel="icon" href="/favicon.ico' && r=yes || r=no; check "favicon.ico link tag" yes $r
echo "$html" | grep -qE '<link rel="icon" href="/icon.png[^"]*" type="image/png" sizes="512x512"' && r=yes || r=no; check "icon.png link tag (512x512)" yes $r
echo "$html" | grep -qE '<link rel="apple-touch-icon" href="/apple-icon.png[^"]*" type="image/png" sizes="180x180"' && r=yes || r=no; check "apple-touch-icon link tag (180x180)" yes $r
echo "$html" | grep -q 'icon.svg' && r=present || r=absent; check "no icon.svg reference in HTML" absent $r
echo "$html" | grep -q '#0E5C36"/><path d="M12 42h40"' && r=present || r=absent; check "old green mark SVG not in HTML" absent $r
check "JSON-LD logo is the full logo" "http://localhost:3000/brand/alfalaq-logo-full.jpg" "$(echo "$html" | grep -oE '"logo":"[^"]+"' | cut -d'"' -f4)"
check "JSON-LD image is the full logo" "http://localhost:3000/brand/alfalaq-logo-full.jpg" "$(echo "$html" | grep -oE '"image":"[^"]+"' | cut -d'"' -f4)"
check "logo <img> tags on / (nav, sheet when open, footer)" 2 "$(echo "$html" | grep -o '<img[^>]*logo-mark-64.png' | wc -l | tr -d ' ')"
echo "$html" | grep -q 'alt="ALFALAQ CONSULT logo"' && r=yes || r=no; check "nav logo has descriptive alt" yes $r
grep -rq 'M12 42h40' .next/static .next/server/app 2>/dev/null && r=present || r=absent; check "old mark path in no build output" absent $r

echo "== method, origin, type, size"
check "GET -> 405" 405 "$(code "$A")"
check "PUT -> 405" 405 "$(code -X PUT "$A")"
next
check "bad origin -> 403" 403 "$(code -X POST -H 'Origin: https://evil.example' -H "$J" -d "$(valid "$T")" "$A")"
check "no origin/referer -> 403" 403 "$(code -X POST -H "$J" -d "$(valid "$T")" "$A")"
check "form-encoded -> 415" 415 "$(code -X POST -H "$O" --data-urlencode 'name=x' "$A")"
big=$(python3 -c "print('{\"details\":\"' + 'a'*17000 + '\"}')")
check ">16KB -> 413" 413 "$(code -X POST -H "$O" -H "$J" -d "$big" "$A")"
check "malformed JSON -> 400" 400 "$(code -X POST -H "$O" -H "$J" -d '{nope' "$A")"

echo "== validation"
before=$(dbcalls)
r=$(curl -s -w '\n%{http_code}' -X POST -H "$O" -H "$J" -d '{"name":"","email":"not-an-email","service":"Hacking","details":"short","token":"x"}' "$A")
check "invalid payload -> 400" 400 "$(echo "$r" | tail -1)"
fe=$(echo "$r" | head -1 | python3 -c "import json,sys; print(','.join(sorted(json.load(sys.stdin)['fieldErrors'])))")
check "field errors for name,email,service,details" "details,email,name,service" "$fe"
check "unknown field -> 400" 400 "$(code -X POST -H "$O" -H "$J" -d "$(valid "$T" | sed 's/}$/,"admin":true}/')" "$A")"
lone=$(valid "$T" | sed 's/"Test Person"/"Test\\ud800Person"/')
r=$(curl -s -w '\n%{http_code}' -X POST -H "$O" -H "$J" -d "$lone" "$A")
check "lone surrogate in name -> 400" 400 "$(echo "$r" | tail -1)"
check "lone surrogate flagged on name" name "$(echo "$r" | head -1 | python3 -c "import json,sys; print(','.join(json.load(sys.stdin)['fieldErrors']))")"
check "lone surrogate in details -> 400" 400 "$(code -X POST -H "$O" -H "$J" -d "$(valid "$T" | sed 's/invoices\./invoices.\\udc00/')" "$A")"
zw=$(valid "$T" | sed 's/"Test Person"/"\\u200b\\u200b\\u202e"/')
check "name of only invisible chars -> 400" 400 "$(code -X POST -H "$O" -H "$J" -d "$zw" "$A")"
check "invalid requests made no DB call" "$before" "$(dbcalls)"

echo "== honeypot (no oracle)"
before=$(dbcalls)
hp_bad=$(curl -s -X POST -H "$O" -H "$J" -d '{"name":"Test Person","email":"test@example.com","service":"AI automation","details":"We need help automating our invoices.","company_site":"http://spam.example","token":"garbage"}' "$A")
no_hp_bad=$(curl -s -X POST -H "$O" -H "$J" -d '{"name":"Test Person","email":"test@example.com","service":"AI automation","details":"We need help automating our invoices.","company_site":"","token":"garbage"}' "$A")
check "garbage token + honeypot answers like garbage token alone" "$no_hp_bad" "$hp_bad"
next
r=$(curl -s -w '\n%{http_code}' -X POST -H "$O" -H "$J" -H 'X-Forwarded-For: 203.0.113.200' -d "$(valid "$T" | sed 's/"company_site":""/"company_site":"http:\/\/spam.example"/')" "$A")
check "valid token + honeypot -> 200" 200 "$(echo "$r" | tail -1)"
HP_BODY=$(echo "$r" | head -1)
check "honeypot made no DB call" "$before" "$(dbcalls)"

echo "== env, token"
next
check "missing env -> 503" 503 "$(code -X POST -H "$O" -H "$J" -d "$(valid "$T")" http://localhost:3001/api/contact)"
F=$(token)
check "too fast (<3s) -> 400" 400 "$(code -X POST -H "$O" -H "$J" -d "$(valid "$F")" "$A")"
check "forged token -> 400" 400 "$(code -X POST -H "$O" -H "$J" -d "$(valid "1700000000000.AAAAAAAAAAAAAAAAAAAAAA.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA")" "$A")"
old=$(python3 -c "import time;print(int(time.time()*1000)-3*3600*1000)")
check "re-dated token -> 400" 400 "$(code -X POST -H "$O" -H "$J" -d "$(valid "$old.$(echo $T | cut -d. -f2-)")" "$A")"
check "old v1 token format -> 400" 400 "$(code -X POST -H "$O" -H "$J" -d "$(valid "1700000000000.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA")" "$A")"

echo "== valid send and single use"
before=$(dbcalls); next; SINGLE=$T
r=$(curl -s -w '\n%{http_code}' -X POST -H "$O" -H "$J" -H 'X-Forwarded-For: 203.0.113.7' -d "$(valid "$SINGLE")" "$A")
check "valid POST -> 200" 200 "$(echo "$r" | tail -1)"
check "success body identical to honeypot body" "$HP_BODY" "$(echo "$r" | head -1)"
check "valid POST made exactly 1 DB call" "$((before+1))" "$(dbcalls)"
r=$(curl -s -w '\n%{http_code}' -X POST -H "$O" -H "$J" -H 'X-Forwarded-For: 203.0.113.7' -d "$(valid "$SINGLE")" "$A")
check "same token again -> 400" 400 "$(echo "$r" | tail -1)"
check "same token again -> token_used" token_used "$(echo "$r" | head -1 | python3 -c "import json,sys; print(json.load(sys.stdin)['code'])")"
check "same token from another IP -> 400" 400 "$(code -X POST -H "$O" -H "$J" -H 'X-Forwarded-For: 198.51.100.77' -d "$(valid "$SINGLE")" "$A")"

echo "== sanitizing"
next
dirty='{"name":"‮Evil‬ ​Name\u0085","email":"clean@example.com","company":"⁦Acme⁩\u009b","service":"Cybersecurity","details":"Line one\r\nLine\ttwo‮‍\u0007 end","company_site":"","token":"'$T'"}'
check "dirty-but-fixable input -> 200" 200 "$(code -X POST -H "$O" -H "$J" -H 'X-Forwarded-For: 203.0.113.8' -d "$dirty" "$A")"
last=$(stats | python3 -c "import json,sys; l=json.load(sys.stdin)['last']; print(json.dumps([l['p_name'],l['p_company'],l['p_details']]))")
check "stored fields are cleaned" '["Evil Name", "Acme", "Line one\nLine two end"]' "$last"

echo "== client IP"
before=$(dbcalls); next
r=$(curl -s -w '\n%{http_code}' -X POST -H "$O" -H "$J" -H 'X-Forwarded-For: 203.0.113.9' -H 'X-Real-IP: 203.0.113.9' -d "$(valid "$T")" http://localhost:3003/api/contact)
check "production off Vercel without TRUST_PROXY_HEADERS -> 400" 400 "$(echo "$r" | tail -1)"
check "  ...code no_client_ip" no_client_ip "$(echo "$r" | head -1 | python3 -c "import json,sys; print(json.load(sys.stdin)['code'])")"
check "  ...and no DB call" "$before" "$(dbcalls)"
res=""; for i in 1 2 3 4 5 6; do send "10.9.9.$i, 192.0.2.50"; res="$res$RES."; done
check "X-Forwarded-For: right-most entry is the key (rotating left part)" "200.200.200.200.200.429." "$res"
res=""; for i in 1 2 3 4 5; do send "2001:db8:1:2::$i"; res="$res$RES."; done; send "2001:db8:1:2:ffff:ffff:ffff:ffff"; res="$res$RES."
check "IPv6 keyed by /64 (6th address in same /64)" "200.200.200.200.200.429." "$res"
send "2001:db8:1:3::1"; check "IPv6 in another /64 still allowed" 200 "$RES"
res=""; for i in 1 2 3; do send "::ffff:198.51.100.7"; res="$res$RES."; done; for i in 1 2 3; do send "198.51.100.7"; res="$res$RES."; done
check "IPv4-mapped IPv6 shares the IPv4 bucket" "200.200.200.200.200.429." "$res"
grep -qE '203\.0\.113|198\.51\.100|192\.0\.2\.50|2001:db8' qa/mock-supabase.log && r=leaked || r=clean
check "raw IPs never sent to the DB" clean "$r"

echo "== global cap"
accepted=$(stats | python3 -c "import json,sys; print(json.load(sys.stdin)['submissions'])")
last=""; n=0
while [ $PI -lt ${#POOL[@]} ] && [ $n -lt 40 ]; do n=$((n+1)); send "100.64.$n.1"; last=$RES; [ "$last" = 429 ] && break; done
check "global cap answers 429 once reached" 429 "$last"
check "global cap stops at 30 accepted per hour" 30 "$(stats | python3 -c "import json,sys; print(json.load(sys.stdin)['submissions'])")"
next; r=$(curl -s -X POST -H "$O" -H "$J" -H 'X-Forwarded-For: 100.64.250.1' -d "$(valid "$T")" "$A")
check "  ...code busy" busy "$(echo "$r" | python3 -c "import json,sys; print(json.load(sys.stdin)['code'])")"

echo "== middleware no longer buffers API bodies"
pid=$(fuser 3000/tcp 2>/dev/null | tr -s ' ' '\n' | grep -E '^[0-9]+$' | head -1)
if [ -z "$pid" ] || [ ! -r /proc/$pid/status ]; then check "found the :3000 server process" yes no; else
head -c 10000000 /dev/zero > /tmp/10m.bin
rss0=$(awk '/VmRSS/{print $2}' /proc/$pid/status)
for i in $(seq 30); do curl -s -o /dev/null -X POST -H 'Origin: https://evil.example' -H "$J" -H 'Transfer-Encoding: chunked' --data-binary @/tmp/10m.bin --limit-rate 4M "$A" & done
sleep 1.5; rss1=$(awk '/VmRSS/{print $2}' /proc/$pid/status); wait
grow=$(( (rss1 - rss0) / 1024 ))
[ "$grow" -lt 150 ] && r=ok || r="grew ${grow}MB"; check "30 concurrent 10MB POSTs: RSS growth under 150MB (was ~600MB)" ok "$r"
echo "      RSS before=${rss0}KB during=${rss1}KB"
fi
grep -q 'Request body exceeded' qa/server-3000.log && r=present || r=absent; check "no 'Request body exceeded' warning" absent "$r"

echo "== leaks and logs"
grep -rl "test-service-role-key\|SUPABASE_SERVICE_ROLE_KEY" .next/static >/dev/null 2>&1 && r=leaked || r=clean; check "service key not in client bundles" clean $r
grep -q '"auth_ok": true' qa/mock-supabase.log && r=yes || r=no; check "service role key sent server-side" yes $r
grep -qE "test-service-role-key|Test Person|test@example.com|203\.0\.113" qa/server-3000.log && r=leaked || r=clean; check "no PII/secrets in server log" clean $r
grep -q 'ReferenceError' qa/server-3000.log && r=present || r=absent; check "no ReferenceError (prefetch 500) in server log" absent $r

echo; echo "$pass passed, $fail failed"
[ "$fail" = 0 ]
