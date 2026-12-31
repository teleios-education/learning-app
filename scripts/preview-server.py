#!/usr/bin/env python3
"""Serve the Teleios Learning local preview and its same-origin account API."""

import argparse
import hashlib
import hmac
import json
import re
import secrets
import sqlite3
import threading
import time
from contextlib import contextmanager
from http.cookies import CookieError, SimpleCookie
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit


ROOT = Path(__file__).resolve().parent
COOKIE = "explorer_session"
SESSION_AGE = 30 * 24 * 60 * 60
AUTH_WINDOW = 600
CATALOGUE = json.loads((ROOT / "catalogue.json").read_text())
LESSONS = {course: set(entry["lessons"]) for course, entry in CATALOGUE.items()}
QUIZZES = {course: set(entry["quizzes"]) for course, entry in CATALOGUE.items()}
PUBLIC = {
    *("/coins/" + p.name for p in (ROOT / "coins").glob("*.png")),
    '/nunito-600.ttf', '/nunito-800.ttf', '/nunito-900.ttf', '/Nunito-OFL.txt',
    "/", "/index.html", "/style.css", "/app.js",
    "/app.webmanifest", "/sw.js", "/IfeMath.m4a", "/icon-192.png", "/icon-512.png",
}
PUBLIC.update(f"/{filename}" for entry in CATALOGUE.values() for filename in entry.get("narration", []))


def password_hash(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 600_000)


def token_hash(token):
    return hashlib.sha256(token.encode()).hexdigest()


class APIError(Exception):
    def __init__(self, status, message):
        self.status, self.message = status, message


class Server(ThreadingHTTPServer):
    def __init__(self, address, origin, database, aliases=()):
        self.database = database
        self.attempts = {}
        self.rate_lock = threading.Lock()
        self.hash_slots = threading.BoundedSemaphore(2)
        with self.db() as db:
            db.executescript("""
                PRAGMA journal_mode=WAL;
                CREATE TABLE IF NOT EXISTS accounts (
                    id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL,
                    salt BLOB NOT NULL, password_hash BLOB NOT NULL
                );
                CREATE TABLE IF NOT EXISTS sessions (
                    token TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id),
                    expires INTEGER NOT NULL
                );
                CREATE TABLE IF NOT EXISTS completions (
                    account_id TEXT NOT NULL REFERENCES accounts(id),
                    lesson TEXT NOT NULL, PRIMARY KEY (account_id, lesson)
                );
                CREATE TABLE IF NOT EXISTS course_completions (
                    account_id TEXT NOT NULL REFERENCES accounts(id),
                    course TEXT NOT NULL,
                    lesson TEXT NOT NULL,
                    PRIMARY KEY (account_id, course, lesson)
                );
                CREATE TABLE IF NOT EXISTS course_quiz_best (
                    account_id TEXT NOT NULL REFERENCES accounts(id),
                    course TEXT NOT NULL, quiz TEXT NOT NULL,
                    score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 10),
                    PRIMARY KEY (account_id, course, quiz)
                );
                INSERT OR IGNORE INTO course_completions
                    SELECT account_id, 'grade-1-maths', lesson FROM completions;
            """)
        super().__init__(address, Handler)
        port = self.server_address[1]
        self.origin = origin or f"http://localhost:{port}"
        self.hosts = {urlsplit(self.origin).netloc, *aliases}
        if not origin:
            self.hosts.add(f"127.0.0.1:{port}")
        self.secure = self.origin.startswith("https://")

    @contextmanager
    def db(self):
        conn = sqlite3.connect(self.database, timeout=10)
        try:
            conn.execute("PRAGMA foreign_keys=ON")
            with conn:
                yield conn
        finally:
            conn.close()

    def limit_auth(self, address):
        now = time.monotonic()
        with self.rate_lock:
            expired = [key for key, (until, _) in self.attempts.items() if until <= now]
            for key in expired:
                del self.attempts[key]
            until, attempts = self.attempts.get(address, (now + AUTH_WINDOW, 0))
            if attempts >= 20 or len(self.attempts) >= 5000 and address not in self.attempts:
                raise APIError(429, "Too many attempts. Please try again in a few minutes.")
            self.attempts[address] = (until, attempts + 1)

    def hash(self, password, salt):
        if not self.hash_slots.acquire(blocking=False):
            raise APIError(429, "The account server is busy. Please try again in a moment.")
        try:
            return password_hash(password, salt)
        finally:
            self.hash_slots.release()


class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".m4a": "audio/mp4"}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "same-origin")
        self.send_header("Content-Security-Policy",
                         "default-src 'self'; style-src-attr 'unsafe-inline'; "
                         "base-uri 'none'; frame-ancestors 'none'; form-action 'self'")
        super().end_headers()

    def check_host(self):
        if self.headers.get("Host", "").lower() not in self.server.hosts:
            raise APIError(400, "Open Teleios Learning using its configured address.")

    def course(self):
        course = parse_qs(urlsplit(self.path).query).get("course", ["grade-1-maths"])[0]
        if course not in LESSONS:
            raise APIError(400, "Choose an available course before syncing.")
        return course

    def respond(self, status, data, cookie=None):
        body = json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        if cookie is not None:
            self.send_header("Set-Cookie", cookie)
        self.end_headers()
        self.wfile.write(body)

    def session_cookie(self, token="", age=0):
        secure = "; Secure" if self.server.secure else ""
        return f"{COOKIE}={token}; Path=/; Max-Age={age}; HttpOnly; SameSite=Strict{secure}"

    def session_token(self):
        cookies = SimpleCookie()
        try:
            cookies.load(self.headers.get("Cookie", ""))
        except CookieError:
            return ""
        token = cookies.get(COOKIE)
        return token.value if token else ""

    def account(self, db):
        return db.execute(
            """SELECT accounts.id, username FROM accounts JOIN sessions ON accounts.id = sessions.account_id
               WHERE token = ? AND expires > ?""",
            (token_hash(self.session_token()), int(time.time())),
        ).fetchone()

    @staticmethod
    def state(db, account, course):
        if not account:
            return {"account": None, "completed": []}
        account_id, username = account
        rows = db.execute(
            "SELECT lesson FROM course_completions WHERE account_id = ? AND course = ? ORDER BY lesson",
            (account_id, course),
        )
        scores = db.execute(
            "SELECT quiz, score FROM course_quiz_best WHERE account_id = ? AND course = ?",
            (account_id, course),
        )
        return {"account": {"id": account_id, "username": username},
                "completed": [row[0] for row in rows], "quizScores": dict(scores)}

    @staticmethod
    def merge(db, account_id, course, completed, scores):
        if (not isinstance(completed, list) or len(completed) > 500
                or any(not isinstance(lesson, str) or lesson not in LESSONS[course] for lesson in completed)):
            raise APIError(400, "The progress could not be read.")
        if (not isinstance(scores, dict)
                or any(quiz not in QUIZZES[course] or type(score) not in (int, float) or not 0 <= score <= 10
                       for quiz, score in scores.items())):
            raise APIError(400, "The review scores could not be read.")
        db.executemany("INSERT OR IGNORE INTO course_completions VALUES (?, ?, ?)",
                       ((account_id, course, lesson) for lesson in completed))
        db.executemany("""
            INSERT INTO course_quiz_best VALUES (?, ?, ?, ?)
            ON CONFLICT (account_id, course, quiz) DO UPDATE SET score = max(score, excluded.score)
        """, ((account_id, course, quiz, score) for quiz, score in scores.items()))

    def data(self):
        origin = self.headers.get("Origin")
        if origin != self.server.origin and not (
            not self.server.secure and origin == "http://" + self.headers.get("Host", "")
        ):
            raise APIError(403, "Open the app before using your account.")
        if self.headers.get_content_type() != "application/json":
            raise APIError(415, "The app could not read this request.")
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 16384:
                raise ValueError
            data = json.loads(self.rfile.read(size))
            if not isinstance(data, dict):
                raise ValueError
            return data
        except (ValueError, UnicodeError):
            raise APIError(400, "The app could not read this request.")

    def authenticate(self, path, data, course):
        self.server.limit_auth(self.client_address[0])
        username = data.get("username")
        password = data.get("password")
        if not isinstance(username, str) or not re.fullmatch(r"[a-zA-Z0-9._-]{3,32}", username.strip()):
            raise APIError(400, "Use 3 to 32 letters, numbers, dots, underscores or dashes for your username.")
        if not isinstance(password, str) or not 1 <= len(password) <= 128:
            raise APIError(400, "Enter a password of up to 128 characters.")
        username = username.strip().lower()
        signup = path == "/api/signup"
        if signup and len(password) < 12:
            raise APIError(400, "Use at least 12 characters for your password.")
        if signup:
            record = (secrets.token_urlsafe(16), username)
            salt = secrets.token_bytes(16)
            hashed = self.server.hash(password, salt)
        else:
            with self.server.db() as db:
                row = db.execute("SELECT id, username, salt, password_hash FROM accounts WHERE username = ?", (username,)).fetchone()
            salt, hashed = row[2:] if row else (b"\x00" * 16, b"\x00" * 32)
            matches = hmac.compare_digest(self.server.hash(password, salt), hashed)
            if row is None or not matches:
                raise APIError(401, "The username or password didn’t match.")
            record = row[:2]

        token = secrets.token_urlsafe(32)
        now = int(time.time())
        with self.server.db() as db:
            if signup:
                try:
                    db.execute("INSERT INTO accounts VALUES (?, ?, ?, ?)", (*record, salt, hashed))
                except sqlite3.IntegrityError:
                    raise APIError(409, "That username is taken. Try another or sign in.")
            self.merge(db, record[0], course, data.get("completed", []), data.get("quizScores", {}))
            db.execute("DELETE FROM sessions WHERE token = ? OR expires <= ?", (token_hash(self.session_token()), now))
            db.execute("INSERT INTO sessions VALUES (?, ?, ?)", (token_hash(token), record[0], now + SESSION_AGE))
            result = self.state(db, record, course)
        self.respond(201 if signup else 200, result, self.session_cookie(token, SESSION_AGE))

    def do_GET(self):
        path = urlsplit(self.path).path
        try:
            self.check_host()
            if path == "/api/session":
                with self.server.db() as db:
                    self.respond(200, self.state(db, self.account(db), self.course()))
            elif path in PUBLIC:
                super().do_GET()
            else:
                raise APIError(404, "Page not found.")
        except APIError as error:
            self.respond(error.status, {"error": error.message})

    def do_HEAD(self):
        if self.headers.get("Host", "").lower() in self.server.hosts and urlsplit(self.path).path in PUBLIC:
            super().do_HEAD()
        else:
            self.send_error(404)

    def do_POST(self):
        try:
            self.check_host()
            path = urlsplit(self.path).path
            data = self.data()
            course = self.course()
            if path in {"/api/signup", "/api/signin"}:
                return self.authenticate(path, data, course)
            if path not in {"/api/progress", "/api/signout"}:
                raise APIError(404, "Page not found.")
            with self.server.db() as db:
                account = self.account(db)
                if not account or data.get("accountId") != account[0]:
                    raise APIError(401, "Please sign in again to sync your progress.")
                self.merge(db, account[0], course, data.get("completed", []), data.get("quizScores", {}))
                if path == "/api/signout":
                    db.execute("DELETE FROM sessions WHERE token = ?", (token_hash(self.session_token()),))
                result = self.state(db, None if path == "/api/signout" else account, course)
            self.respond(200, result, self.session_cookie() if path == "/api/signout" else None)
        except APIError as error:
            self.respond(error.status, {"error": error.message})


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--origin", help="Public HTTPS origin when a reverse proxy handles TLS")
    parser.add_argument("--database", type=Path, default=Path.home() / "Library/Application Support/Number Explorers/accounts.sqlite3")
    args = parser.parse_args()
    origin = args.origin.rstrip("/").lower() if args.origin else None
    parsed = urlsplit(origin or "")
    if args.origin and (parsed.scheme != "https" or not parsed.hostname or parsed.path or parsed.query or parsed.fragment or parsed.username):
        parser.error("--origin must be an HTTPS origin, for example https://app.example.org")
    args.database.parent.mkdir(parents=True, mode=0o700, exist_ok=True)
    args.database.touch(mode=0o600, exist_ok=True)
    with Server(("127.0.0.1", args.port), origin, args.database) as server:
        print(f"Teleios Learning: {server.origin}", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
