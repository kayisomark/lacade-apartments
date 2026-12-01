#!/usr/bin/env python3
"""
LACADE APARTMENTS  -  apartment management system
Rent till, expense till, tenants, credit & arrears, WhatsApp receipts and reminders,
cash at hand / mobile money / bank, block books for Block A and Block B, tenant feedback.

  python server.py                 real system      http://localhost:8107
  python server.py --demo          practice copy    http://localhost:8108 (fresh example data every start)

Directors and the management company open   http://<this computer>:8107/
Tenants' feedback form                       http://<this computer>:8107/#feedback-form

Only the Python standard library is used. Data lives in data/lacade_apartments.db (SQLite).
"""
import argparse
import datetime as dt
import json
import mimetypes
import os
import secrets
import sqlite3
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

VERSION = "1.1.0"
HERE = os.path.dirname(os.path.abspath(__file__))
STATIC = os.path.join(HERE, "static")
GROUPS = ("core", "pay", "exp", "misc")
MAX_BODY = 8 * 1024 * 1024
ARGS = None
LOCK = threading.RLock()
FAILS = {}  # ip -> [count, first_time] for PIN guessing


# ---------------------------------------------------------------- database
def db_path():
    d = os.environ.get("LACADE_DATA") or os.path.join(HERE, "demo_data" if ARGS.demo else "data")
    os.makedirs(d, exist_ok=True)
    return os.path.join(d, "lacade_apartments.db")


def conn():
    c = sqlite3.connect(db_path(), timeout=15)
    c.row_factory = sqlite3.Row
    return c


def init_db():
    with conn() as c:
        c.execute("PRAGMA journal_mode=WAL")
        c.execute("CREATE TABLE IF NOT EXISTS groups (name TEXT PRIMARY KEY, body TEXT, rev INTEGER)")
        c.execute("CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user TEXT, created REAL)")
        c.execute("CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)")


def get_rev(c):
    r = c.execute("SELECT v FROM meta WHERE k='rev'").fetchone()
    return int(r[0]) if r else 0


def load_group(c, g):
    r = c.execute("SELECT body FROM groups WHERE name=?", (g,)).fetchone()
    return json.loads(r[0]) if r else None


def make_backup(tag):
    """A full copy of the database in data/backups. Keeps the newest 60."""
    if not os.path.exists(db_path()):
        return None
    folder = os.path.join(os.path.dirname(db_path()), "backups")
    os.makedirs(folder, exist_ok=True)
    path = os.path.join(folder, f"lacade_{tag}_{dt.datetime.now().strftime('%Y%m%d_%H%M%S')}.db")
    src, dst = sqlite3.connect(db_path()), sqlite3.connect(path)
    src.backup(dst)
    dst.close()
    src.close()
    old = sorted(f for f in os.listdir(folder) if f.startswith("lacade_"))
    for f in old[:-60]:
        try:
            os.remove(os.path.join(folder, f))
        except OSError:
            pass
    return path


def daily_backup(c):
    today = dt.date.today().isoformat()
    r = c.execute("SELECT v FROM meta WHERE k='backup_day'").fetchone()
    if r and r[0] == today:
        return
    c.execute("INSERT OR REPLACE INTO meta VALUES ('backup_day', ?)", (today,))
    c.commit()
    if not ARGS.demo:
        make_backup("daily")


# ---------------------------------------------------------------- merging
def merge_list(old, new):
    """Union by id: rows from this device replace the same rows on the server; rows only on the server stay.
    So the director and the company can enter payments at the same time without losing either."""
    if not isinstance(old, list) or not isinstance(new, list):
        return new
    if not all(isinstance(x, dict) and "id" in x for x in new) or not all(isinstance(x, dict) and "id" in x for x in old):
        return new
    out, pos = [], {}
    for x in old:
        pos[x["id"]] = len(out)
        out.append(x)
    for x in new:
        if x["id"] in pos:
            out[pos[x["id"]]] = x
        else:
            pos[x["id"]] = len(out)
            out.append(x)
    return out


def merge_group(old, new):
    if not old:
        return new
    res = dict(old)
    for k, v in new.items():
        o = old.get(k)
        if k == "seq" and isinstance(o, dict) and isinstance(v, dict):
            res[k] = {kk: max(o.get(kk, 0), v.get(kk, 0)) for kk in set(o) | set(v)}
        elif k == "reminders" and isinstance(o, dict) and isinstance(v, dict):
            res[k] = dict(o, **v)
        elif isinstance(v, list):
            res[k] = merge_list(o, v)
        else:
            res[k] = v
    if "notes" in res and isinstance(res["notes"], list):
        res["notes"] = sorted(res["notes"], key=lambda n: -(n.get("ts") or 0))[:150]
    return res


def fix_receipt_numbers(core, pay):
    """Two devices may give out the same receipt number at the same moment: the later one gets the next free number."""
    if not pay or not isinstance(pay.get("payments"), list):
        return
    seen, top = set(), max([p.get("no", 0) for p in pay["payments"]] + [(core or {}).get("seq", {}).get("rcpt", 0)])
    for p in sorted(pay["payments"], key=lambda p: (p.get("ts") or 0)):
        if p.get("no") in seen:
            top += 1
            p["no"] = top
        seen.add(p.get("no"))
    if core is not None:
        core.setdefault("seq", {})["rcpt"] = max(core.get("seq", {}).get("rcpt", 0), top)


# ---------------------------------------------------------------- http
class Handler(BaseHTTPRequestHandler):
    server_version = "LacadeApartments/" + VERSION

    def log_message(self, fmt, *a):
        pass

    def send_json(self, obj, code=200):
        b = json.dumps(obj, separators=(",", ":")).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def err(self, msg, code=400):
        self.send_json({"error": msg}, code)

    def body(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n > MAX_BODY:
            raise ValueError("Too much data in one go.")
        return json.loads(self.rfile.read(n) or b"{}") if n else {}

    def me(self):
        tok = self.headers.get("X-Token") or ""
        if not tok:
            return None
        with conn() as c:
            r = c.execute("SELECT user, created FROM sessions WHERE token=?", (tok,)).fetchone()
        if not r or time.time() - r[1] > 60 * 86400:
            return None
        return json.loads(r[0])

    def client_ip(self):
        return (self.headers.get("X-Forwarded-For") or "").split(",")[0].strip() or (self.client_address[0] if getattr(self, "client_address", None) else "?")

    # ---- static files
    def do_GET(self):
        u = urlparse(self.path)
        p = u.path
        if p.startswith("/api/"):
            try:
                return self.api_get(p, parse_qs(u.query))
            except Exception as e:  # noqa: BLE001
                return self.err("Server error: " + str(e), 500)
        f = "index.html" if p in ("/", "", "/index.html", "/feedback") else p.lstrip("/")
        full = os.path.normpath(os.path.join(STATIC, f))
        if not full.startswith(STATIC) or not os.path.isfile(full):
            self.send_response(404)
            self.end_headers()
            return
        ctype = mimetypes.guess_type(full)[0] or "application/octet-stream"
        if full.endswith(".webmanifest"):
            ctype = "application/manifest+json"
        with open(full, "rb") as fh:
            b = fh.read()
        self.send_response(200)
        self.send_header("Content-Type", ctype + ("; charset=utf-8" if ctype.startswith("text/") or ctype.endswith("javascript") else ""))
        self.send_header("Cache-Control", "public, max-age=604800" if "/img/" in full or "/fonts/" in full else "no-store, must-revalidate")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def api_get(self, p, q):
        if p == "/api/info":  # public: what the login screen and the tenants' form need, never PINs or money
            with conn() as c:
                core = load_group(c, "core")
            info = {"app": "lacade", "version": VERSION, "demo": bool(ARGS.demo), "empty": core is None,
                    "lan": [f"http://{ip}:{ARGS.port}/" for ip in lan_ips()] if ARGS.port else []}
            if core:
                s = core.get("settings", {})
                info["settings"] = {k: s.get(k) for k in ("name", "tag", "company", "currency", "cc", "office", "receiptNote", "retMonths", "remindBefore", "repeatEvery", "fee")}
                info["users"] = [{"id": u.get("id"), "name": u.get("name"), "role": u.get("role")} for u in core.get("users", [])]
                info["houses"] = [{"id": h.get("id"), "block": h.get("block"), "type": h.get("type"), "rent": h.get("rent")} for h in core.get("houses", [])]
            return self.send_json(info)
        if p == "/api/state":
            if not self.me():
                return self.err("Please log in again.", 401)
            since = int((q.get("since") or ["0"])[0] or 0)
            with conn() as c:
                rows = c.execute("SELECT name, body, rev FROM groups WHERE rev > ?", (since,)).fetchall()
                rev = get_rev(c)
            return self.send_json({"rev": rev, "groups": {r["name"]: r["body"] for r in rows}})
        if p == "/api/ping":
            return self.send_json({"ok": True, "version": VERSION})
        return self.err("Unknown address", 404)

    def do_POST(self):
        p = urlparse(self.path).path
        try:
            b = self.body()
        except Exception as e:  # noqa: BLE001
            return self.err(str(e) or "The request could not be read.")
        try:
            if p == "/api/login":
                return self.login(b)
            if p == "/api/state":
                return self.save_state(b)
            if p == "/api/feedback":
                return self.feedback(b)
            if p == "/api/logout":
                with conn() as c:
                    c.execute("DELETE FROM sessions WHERE token=?", (self.headers.get("X-Token") or "",))
                return self.send_json({"ok": True})
        except ValueError as e:
            return self.err(str(e))
        return self.err("Unknown address", 404)

    def login(self, b):
        ip = self.client_ip()
        f = FAILS.get(ip)
        if f and f[0] >= 8 and time.time() - f[1] < 600:
            return self.err("Too many wrong PINs. Wait 10 minutes and try again.", 429)
        with conn() as c:
            core = load_group(c, "core") or {}
            u = next((x for x in core.get("users", []) if x.get("id") == b.get("user")), None)
            if not u or str(u.get("pin")) != str(b.get("pin") or ""):
                if not f or time.time() - f[1] > 600:
                    FAILS[ip] = [1, time.time()]
                else:
                    f[0] += 1
                return self.err("Wrong PIN. Try again.", 403)
            FAILS.pop(ip, None)
            tok = secrets.token_urlsafe(24)
            c.execute("INSERT INTO sessions VALUES (?,?,?)", (tok, json.dumps({"id": u["id"], "name": u.get("name"), "role": u.get("role")}), time.time()))
            c.execute("DELETE FROM sessions WHERE created < ?", (time.time() - 60 * 86400,))
        return self.send_json({"token": tok, "user": u["id"]})

    def save_state(self, b):
        groups = b.get("groups") or {}
        if not isinstance(groups, dict) or not groups or any(g not in GROUPS for g in groups):
            raise ValueError("Nothing to save.")
        with LOCK, conn() as c:
            empty = load_group(c, "core") is None
            if not empty and not self.me():
                return self.err("Please log in again.", 401)
            if not empty:
                daily_backup(c)
            replace = bool(b.get("replace")) or empty
            if replace and not empty:
                make_backup("before_reset")
            cur = {g: load_group(c, g) for g in GROUPS}
            for g, txt in groups.items():
                new = json.loads(txt) if isinstance(txt, str) else txt
                if not isinstance(new, dict):
                    raise ValueError("Bad data for " + g)
                cur[g] = new if replace else merge_group(cur[g], new)
            fix_receipt_numbers(cur["core"], cur["pay"])
            rev = get_rev(c) + 1
            touched = set(groups) | ({"core"} if "pay" in groups and cur["core"] else set())
            for g in touched:
                if cur[g] is not None:
                    c.execute("INSERT OR REPLACE INTO groups VALUES (?,?,?)", (g, json.dumps(cur[g], separators=(",", ":")), rev))
            c.execute("INSERT OR REPLACE INTO meta VALUES ('rev', ?)", (str(rev),))
        return self.send_json({"rev": rev, "groups": {g: json.dumps(cur[g], separators=(",", ":")) for g in touched if cur[g] is not None}})

    def feedback(self, b):
        """Tenants' feedback form: no login. It lands in the directors' list and notifications."""
        msg = str(b.get("msg") or "").strip()[:1500]
        if not msg:
            raise ValueError("Please write your message.")
        typ = b.get("type") if b.get("type") in ("Complaint", "Repair request", "Suggestion", "Praise") else "Complaint"

        def score(v):
            try:
                return max(0, min(5, int(v)))
            except (TypeError, ValueError):
                return 0
        with LOCK, conn() as c:
            core = load_group(c, "core")
            if not core:
                raise ValueError("The system is not set up yet.")
            houses = {h.get("id") for h in core.get("houses", [])}
            house = b.get("house") if b.get("house") in houses else ""
            misc = load_group(c, "misc") or {"feedback": [], "notes": [], "reminders": {}, "meta": {}}
            fid = "w" + secrets.token_hex(5)
            sc = b.get("scores") or {}
            item = {"id": fid, "date": dt.date.today().isoformat(), "house": house, "name": str(b.get("name") or "").strip()[:80], "type": typ,
                    "rating": score(b.get("rating")) or 3, "scores": {k: score(sc.get(k)) for k in ("water", "security", "clean", "repairs")},
                    "msg": msg, "status": "resolved" if typ == "Praise" else "new", "via": "Tenant form"}
            misc.setdefault("feedback", []).append(item)
            misc.setdefault("notes", []).insert(0, {"id": "n" + fid, "ts": int(time.time() * 1000), "kind": "fb", "read": False,
                                                     "text": f"New {typ.lower()} from {house or 'a tenant'}{' (' + item['name'] + ')' if item['name'] else ''}: {msg[:200]}"})
            rev = get_rev(c) + 1
            c.execute("INSERT OR REPLACE INTO groups VALUES ('misc',?,?)", (json.dumps(misc, separators=(",", ":")), rev))
            c.execute("INSERT OR REPLACE INTO meta VALUES ('rev', ?)", (str(rev),))
        return self.send_json({"ok": True})


# ---------------------------------------------------------------- start
def lan_ips():
    import socket
    ips = set()
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("10.255.255.255", 1))
        ips.add(s.getsockname()[0])
        s.close()
    except Exception:  # noqa: BLE001
        pass
    try:
        for i in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ips.add(i[4][0])
    except Exception:  # noqa: BLE001
        pass
    return [i for i in ips if not i.startswith("127.")]


def main():
    global ARGS
    ap = argparse.ArgumentParser()
    ap.add_argument("--demo", action="store_true", help="practice copy with example data")
    ap.add_argument("--port", type=int, default=0)
    ap.add_argument("--host", default="0.0.0.0")
    ap.add_argument("--open", action="store_true", help="open the system in the browser")
    ARGS = ap.parse_args()
    if not ARGS.port:
        ARGS.port = 8108 if ARGS.demo else 8107
    if ARGS.demo:  # the practice copy starts fresh every time, so "today" is always today
        p = os.environ.get("LACADE_DATA") or os.path.join(HERE, "demo_data")
        dbf = os.path.join(p, "lacade_apartments.db")
        for x in (dbf, dbf + "-wal", dbf + "-shm"):
            if os.path.exists(x):
                os.remove(x)
    init_db()
    try:
        srv = ThreadingHTTPServer((ARGS.host, ARGS.port), Handler)
    except OSError:
        print()
        print(f"  Lacade Apartments is ALREADY RUNNING on port {ARGS.port} (maybe an older copy).")
        print("  Close every black 'Lacade Apartments' window (or restart the computer), then start again.")
        print()
        sys.exit(1)
    print(f"Lacade Apartments {VERSION} {'PRACTICE COPY ' if ARGS.demo else ''}is running. Keep this window open.")
    print(f"  On this computer:        http://localhost:{ARGS.port}/")
    for ip in lan_ips():
        print(f"  Phones on the same WiFi: http://{ip}:{ARGS.port}/      Tenants' form: http://{ip}:{ARGS.port}/#feedback-form")
    print(f"  Data: {db_path()}")
    if ARGS.open:
        import webbrowser
        threading.Timer(1.2, lambda: webbrowser.open(f"http://localhost:{ARGS.port}/")).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
