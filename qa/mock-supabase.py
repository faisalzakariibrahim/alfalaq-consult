"""Local stand-in for the Supabase RPC the contact API calls (public.contact_submit).
Mirrors the SQL function's outcomes (token_used / rate_limited / busy / ok) in memory and logs
every call (path, argument names, auth) to a log file so tests can count DB calls.
The real SQL is tested separately against PostgreSQL in qa/pg/run.sh.
Test fixture only; not part of the app."""
import json, re, sys, time
from collections import defaultdict
from http.server import BaseHTTPRequestHandler, HTTPServer

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 54321
LOG = sys.argv[2] if len(sys.argv) > 2 else 'qa/mock-supabase.log'
HEX64 = re.compile(r'^[0-9a-f]{64}$')
used_tokens = set()
hits = []  # (time, ip_hash)
submissions = []

class H(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def reply(self, code, obj=None):
        body = b'' if obj is None else json.dumps(obj).encode()
        self.send_response(code)
        self.send_header('content-type', 'application/json')
        self.send_header('content-length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):  # test-only stats
        if self.path == '/__stats':
            return self.reply(200, {'submissions': len(submissions), 'hits': len(hits), 'tokens': len(used_tokens),
                                    'ip_hashes': sorted({h for _, h in hits}), 'last': submissions[-1] if submissions else None})
        self.reply(404)

    def do_POST(self):
        n = int(self.headers.get('content-length') or 0)
        raw = self.rfile.read(n) or b'null'
        body = json.loads(raw)
        auth_ok = self.headers.get('apikey') == 'test-service-role-key'
        with open(LOG, 'a') as f:
            f.write(json.dumps({'path': self.path, 'keys': sorted(body) if isinstance(body, dict) else None,
                                'auth_ok': auth_ok, 'raw': raw.decode('utf-8', 'replace')}) + '\n')
        if not auth_ok:
            return self.reply(401, {'message': 'bad key'})
        if not self.path.startswith('/rest/v1/rpc/contact_submit'):
            return self.reply(404, {'message': 'not found'})
        b = body
        if not HEX64.match(b.get('p_ip_hash') or '') or not HEX64.match(b.get('p_token_hash') or ''):
            return self.reply(400, {'code': '22023', 'message': 'invalid hash'})
        now = time.time()
        window = [h for t, h in hits if t > now - b['p_window_seconds']]
        if b['p_token_hash'] in used_tokens:
            return self.reply(200, 'token_used')
        if window.count(b['p_ip_hash']) >= b['p_ip_limit']:
            return self.reply(200, 'rate_limited')
        if len(window) >= b['p_global_limit']:
            return self.reply(200, 'busy')
        used_tokens.add(b['p_token_hash'])
        hits.append((now, b['p_ip_hash']))
        submissions.append({k: b[k] for k in ('p_name', 'p_email', 'p_company', 'p_service', 'p_details')})
        self.reply(200, 'ok')

HTTPServer(('127.0.0.1', PORT), H).serve_forever()
