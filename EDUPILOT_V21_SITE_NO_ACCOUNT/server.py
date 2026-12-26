#!/usr/bin/env python3
# EDUPILOT code-only access server. No registration or user accounts.
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import os, json, sqlite3, hashlib, secrets, time, re
from http.cookies import SimpleCookie

ROOT = Path(__file__).resolve().parent
HOST = os.environ.get('EDUPILOT_HOST', '127.0.0.1')
PORT = int(os.environ.get('EDUPILOT_PORT', '8080'))
DB = ROOT / 'edupilot_access.sqlite3'
COOKIE = 'edupilot_access'

GATE_CODE = 'HIEDUPILOT-0'
GUEST_CODES = {'ALLAMEHELLIHAFT-DORE11', 'MEHMANVIZHE-X'}
OWNER_CODE = 'MANYAD-KHASHEI-MALEK'

def normalize(code):
    return re.sub(r'\s+', '', str(code or '')).upper()

def db():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    conn.execute("CREATE TABLE IF NOT EXISTS access_tokens (id INTEGER PRIMARY KEY AUTOINCREMENT, token_hash TEXT NOT NULL UNIQUE, access_kind TEXT NOT NULL CHECK(access_kind IN ('shop','guest','owner')), created_at INTEGER NOT NULL)")
    conn.commit()
    return conn

def token_hash(token):
    return hashlib.sha256(token.encode('utf-8')).hexdigest()

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)
    def log_message(self, fmt, *args):
        print('[EDUPILOT]', fmt % args)
    def send_json(self, status, data, token=None):
        raw = json.dumps(data, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(raw)))
        self.send_header('Cache-Control', 'no-store')
        if token:
            self.send_header('Set-Cookie', f'{COOKIE}={token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=31536000')
        self.end_headers(); self.wfile.write(raw)
    def body(self):
        try:
            length = min(int(self.headers.get('Content-Length', '0')), 20000)
            return json.loads(self.rfile.read(length) or b'{}')
        except Exception: return {}
    def access_token(self):
        cookies = SimpleCookie(self.headers.get('Cookie', ''))
        morsel = cookies.get(COOKIE)
        return morsel.value if morsel else None
    def access(self):
        token = self.access_token()
        if not token: return None
        with db() as conn:
            row = conn.execute('SELECT access_kind FROM access_tokens WHERE token_hash=?', (token_hash(token),)).fetchone()
        return row['access_kind'] if row else None
    def access_payload(self, kind):
        return {'kind': kind, 'isPremium': kind in ('guest','owner'), 'isOwner': kind == 'owner'}
    def do_GET(self):
        requested = self.path.split('?', 1)[0]
        if requested in {'/server.py', '/edupilot_access.sqlite3', '/README.txt', '/RUN_SERVER_WINDOWS.bat'} or requested.startswith('/__pycache__/'):
            return self.send_error(404)
        if self.path == '/api/access/me':
            kind = self.access()
            return self.send_json(200, {'authenticated': bool(kind), 'access': self.access_payload(kind) if kind else None})
        return super().do_GET()
    def do_POST(self):
        if self.path == '/api/access':
            code = normalize(self.body().get('code'))
            existing = self.access()
            existing_token = self.access_token()
            # Never let the general shop code or a guest code downgrade an existing premium/owner grant.
            if existing == 'owner' and code != OWNER_CODE:
                return self.send_json(200, {'ok': True, 'access': self.access_payload('owner'), 'message': 'دسترسی دائمی مالک از قبل فعال است.'}, token=existing_token)
            if existing == 'guest' and code == GATE_CODE:
                return self.send_json(200, {'ok': True, 'access': self.access_payload('guest'), 'message': 'دسترسی دائمی مهمان ویژه از قبل فعال است.'}, token=existing_token)
            if code == GATE_CODE: kind, message = 'shop', 'کد بخش طرح‌ها تأیید شد؛ این کد به‌تنهایی پریمیوم پلاس را فعال نمی‌کند.'
            elif code in GUEST_CODES: kind, message = 'guest', 'دسترسی دائمی مهمان ویژه فعال شد.'
            elif code == OWNER_CODE: kind, message = 'owner', 'دسترسی دائمی مالک سایت فعال شد.'
            else: return self.send_json(400, {'error': 'کد واردشده معتبر نیست.'})
            token = secrets.token_urlsafe(40)
            with db() as conn:
                conn.execute('INSERT INTO access_tokens(token_hash,access_kind,created_at) VALUES(?,?,?)', (token_hash(token), kind, int(time.time())))
            return self.send_json(200, {'ok': True, 'access': self.access_payload(kind), 'message': message}, token=token)
        return self.send_json(404, {'error': 'این مسیر در نسخه بدون حساب کاربری وجود ندارد.'})

if __name__ == '__main__':
    db().close()
    print(f'EDUPILOT code-only running at http://{HOST}:{PORT}')
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
