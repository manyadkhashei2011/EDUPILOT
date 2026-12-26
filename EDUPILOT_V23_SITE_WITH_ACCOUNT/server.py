#!/usr/bin/env python3
"""EDUPILOT local server with optional accounts used only for Premium Plus."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import os, json, sqlite3, hashlib, hmac, secrets, time, re
from http.cookies import SimpleCookie

ROOT = Path(__file__).resolve().parent
HOST = os.environ.get('EDUPILOT_HOST', '127.0.0.1')
PORT = int(os.environ.get('EDUPILOT_PORT', '8080'))
DB = ROOT / 'edupilot_users.sqlite3'
SESSIONS = {}  # token -> (user_id, expiry)
SESSION_SECONDS = 60 * 60 * 24 * 14


def db():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    conn.execute('''CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE COLLATE NOCASE,
        phone TEXT,
        password_salt TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        created_at INTEGER NOT NULL
    )''')
    conn.execute('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_name_unique ON users(name COLLATE NOCASE)')
    columns = {row['name'] for row in conn.execute('PRAGMA table_info(users)').fetchall()}
    if 'premium_expires_at' not in columns:
        conn.execute('ALTER TABLE users ADD COLUMN premium_expires_at INTEGER')
    if 'is_owner' not in columns:
        conn.execute('ALTER TABLE users ADD COLUMN is_owner INTEGER NOT NULL DEFAULT 0')
    if 'is_guest' not in columns:
        conn.execute('ALTER TABLE users ADD COLUMN is_guest INTEGER NOT NULL DEFAULT 0')
    conn.execute('''CREATE TABLE IF NOT EXISTS code_redemptions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        code_key TEXT NOT NULL,
        redeemed_at INTEGER NOT NULL,
        UNIQUE(user_id, code_key),
        FOREIGN KEY(user_id) REFERENCES users(id)
    )''')
    # Guest invitation codes grant permanent Premium Plus access.
    conn.execute("UPDATE users SET is_guest=1 WHERE id IN (SELECT DISTINCT user_id FROM code_redemptions WHERE code_key LIKE 'GUEST:%')")
    conn.commit()
    return conn


def hash_password(password, salt=None):
    salt = salt or secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, 310000)
    return salt.hex(), digest.hex()


def safe_user(row):
    expiry = row['premium_expires_at'] if 'premium_expires_at' in row.keys() else None
    owner = bool(row['is_owner']) if 'is_owner' in row.keys() else False
    guest = bool(row['is_guest']) if 'is_guest' in row.keys() else False
    return {
        'id': row['id'], 'name': row['name'], 'email': row['email'] or '', 'phone': row['phone'] or '',
        'isOwner': owner,
        'subscription': {'status': 'active' if owner or guest or (expiry and expiry > int(time.time())) else 'free',
                        'plan': 'owner' if owner else ('guest' if guest else ('subscription' if expiry else None)),
                        'expiresAt': None if owner or guest else (time.strftime('%Y-%m-%dT%H:%M:%S', time.localtime(expiry)) if expiry else None)}
    }


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, fmt, *args):
        print('[EDUPILOT]', fmt % args)

    def send_json(self, status, data, cookie=None, clear_cookie=False):
        raw = json.dumps(data, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(raw)))
        self.send_header('Cache-Control', 'no-store')
        if cookie:
            self.send_header('Set-Cookie', f'edupilot_session={cookie}; HttpOnly; SameSite=Lax; Path=/; Max-Age={SESSION_SECONDS}')
        if clear_cookie:
            self.send_header('Set-Cookie', 'edupilot_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0')
        self.end_headers()
        self.wfile.write(raw)

    def body(self):
        try:
            length = min(int(self.headers.get('Content-Length', '0')), 20000)
            return json.loads(self.rfile.read(length) or b'{}')
        except Exception:
            return {}

    def session_user(self):
        cookie = SimpleCookie(self.headers.get('Cookie', ''))
        token = cookie.get('edupilot_session')
        if not token:
            return None
        session = SESSIONS.get(token.value)
        if not session:
            return None
        user_id, expires = session
        if expires < time.time():
            SESSIONS.pop(token.value, None)
            return None
        with db() as conn:
            row = conn.execute('SELECT * FROM users WHERE id=?', (user_id,)).fetchone()
        return safe_user(row) if row else None

    def do_GET(self):
        requested = self.path.split('?', 1)[0]
        if requested in {'/server.py', '/edupilot_users.sqlite3', '/requirements.txt', '/.gitignore', '/RUN_SERVER_WINDOWS.bat', '/START_EDUPILOT.py', '/START_EDUPILOT.vbs', '/README.txt', '/README_V10_FA.txt'} or requested.startswith('/__pycache__/'):
            return self.send_error(404)
        if self.path == '/api/me':
            user = self.session_user()
            return self.send_json(200, {'authenticated': bool(user), 'user': user})
        return super().do_GET()

    def do_POST(self):
        if self.path == '/api/register':
            data = self.body()
            name = str(data.get('name', '')).strip()
            password = str(data.get('password', ''))
            email = str(data.get('email', '')).strip().lower() or None
            phone = str(data.get('phone', '')).strip() or None
            if not name or len(name) > 80:
                return self.send_json(400, {'error': 'نام را وارد کن (حداکثر ۸۰ نویسه).'})
            if len(password) < 8 or len(password) > 200:
                return self.send_json(400, {'error': 'رمز عبور باید حداقل ۸ نویسه داشته باشد.'})
            if email and (len(email) > 254 or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email)):
                return self.send_json(400, {'error': 'ایمیل معتبر نیست.'})
            if phone and len(phone) > 30:
                return self.send_json(400, {'error': 'شماره تلفن معتبر نیست.'})
            salt, digest = hash_password(password)
            try:
                with db() as conn:
                    cur = conn.execute('INSERT INTO users(name,email,phone,password_salt,password_hash,created_at) VALUES(?,?,?,?,?,?)',
                                       (name, email, phone, salt, digest, int(time.time())))
                    user_id = cur.lastrowid
            except sqlite3.IntegrityError:
                return self.send_json(409, {'error': 'این نام یا ایمیل قبلاً ثبت شده است؛ با حساب قبلی وارد شو.'})
            token = secrets.token_urlsafe(32)
            SESSIONS[token] = (user_id, time.time() + SESSION_SECONDS)
            with db() as conn:
                row = conn.execute('SELECT * FROM users WHERE id=?', (user_id,)).fetchone()
            return self.send_json(201, {'ok': True, 'user': safe_user(row)}, cookie=token)

        if self.path == '/api/login':
            data = self.body()
            identity = str(data.get('identity', '')).strip()
            password = str(data.get('password', ''))
            with db() as conn:
                row = conn.execute('SELECT * FROM users WHERE email=? COLLATE NOCASE', (identity.lower(),)).fetchone() if '@' in identity else None
                if row is None:
                    row = conn.execute('SELECT * FROM users WHERE name=? COLLATE NOCASE ORDER BY id LIMIT 1', (identity,)).fetchone()
            if not row:
                return self.send_json(401, {'error': 'نام یا ایمیل یا رمز عبور اشتباه است.'})
            _, digest = hash_password(password, bytes.fromhex(row['password_salt']))
            if not hmac.compare_digest(digest, row['password_hash']):
                return self.send_json(401, {'error': 'نام یا ایمیل یا رمز عبور اشتباه است.'})
            token = secrets.token_urlsafe(32)
            SESSIONS[token] = (row['id'], time.time() + SESSION_SECONDS)
            return self.send_json(200, {'ok': True, 'user': safe_user(row)}, cookie=token)

        if self.path == '/api/redeem-code':
            user = self.session_user()
            if not user:
                return self.send_json(401, {'error': 'برای استفاده از کد باید ابتدا وارد حساب شوی.'})
            data = self.body()
            raw_code = str(data.get('code', '')).strip()
            code = re.sub(r'\s+', '', raw_code).upper()
            guest_codes = {'ALLAMEHELLIHAFT-DORE11', 'MEHMANVIZHE-X'}
            owner_code = 'MANYAD-KHASHEI-MALEK'
            now = int(time.time())
            with db() as conn:
                row = conn.execute('SELECT * FROM users WHERE id=?', (user['id'],)).fetchone()
                if code == owner_code:
                    conn.execute('UPDATE users SET is_owner=1, premium_expires_at=NULL WHERE id=?', (user['id'],))
                    conn.execute('INSERT OR IGNORE INTO code_redemptions(user_id,code_key,redeemed_at) VALUES(?,?,?)', (user['id'], 'OWNER', now))
                    updated = conn.execute('SELECT * FROM users WHERE id=?', (user['id'],)).fetchone()
                    return self.send_json(200, {'ok': True, 'kind': 'owner', 'message': 'دسترسی مالک سایت فعال شد.', 'user': safe_user(updated)})
                if code in guest_codes:
                    key = 'GUEST:' + code
                    try:
                        conn.execute('INSERT INTO code_redemptions(user_id,code_key,redeemed_at) VALUES(?,?,?)', (user['id'], key, now))
                    except sqlite3.IntegrityError:
                        return self.send_json(409, {'error': 'این کد قبلاً در حساب تو استفاده شده است.'})
                    conn.execute('UPDATE users SET is_guest=1, premium_expires_at=NULL WHERE id=?', (user['id'],))
                    updated = conn.execute('SELECT * FROM users WHERE id=?', (user['id'],)).fetchone()
                    return self.send_json(200, {'ok': True, 'kind': 'guest', 'message': 'دسترسی دائمی مهمان ویژه فعال شد.', 'user': safe_user(updated)})
                # Discount codes are intentionally not invented; they can be added by the site owner later.
                return self.send_json(400, {'error': 'این کد معتبر نیست یا هنوز برای آن تخفیفی تعریف نشده است.'})

        if self.path == '/api/logout':
            cookie = SimpleCookie(self.headers.get('Cookie', ''))
            token = cookie.get('edupilot_session')
            if token:
                SESSIONS.pop(token.value, None)
            return self.send_json(200, {'ok': True}, clear_cookie=True)
        return self.send_json(404, {'error': 'مسیر پیدا نشد.'})

if __name__ == '__main__':
    db().close()
    print(f'EDUPILOT running at http://{HOST}:{PORT}')
    print('Accounts are optional and required only for Premium Plus. User records are stored locally in SQLite.')
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
