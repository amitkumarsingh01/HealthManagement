import argparse
import os
import random
from datetime import datetime, timedelta

from passlib.context import CryptContext

try:
    # Reuse helpers from the app
    from main import init_db, get_db_connection
except Exception:
    # Fallback if import path differs
    raise SystemExit("Run this script from the backend directory where main.py is located.")


pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_pw(pw: str) -> str:
    return pwd_context.hash(pw)


def seed_users(conn):
    users = [
        ("admin@example.local", "admin", hash_pw("admin1234"), "admin"),
        ("dr.meera@example.local", "dr_meera", hash_pw("doctor1234"), "doctor"),
        ("clinic@example.local", "clinic_care", hash_pw("doctor1234"), "doctor"),
        ("ramesh@example.local", "ramesh", hash_pw("citizen1234"), "citizen"),
        ("sita@example.local", "sita", hash_pw("citizen1234"), "citizen"),
        ("aarti@example.local", "aarti", hash_pw("citizen1234"), "citizen"),
    ]
    cur = conn.cursor()
    for email, username, hpw, role in users:
        cur.execute("SELECT 1 FROM users WHERE email=?", (email,))
        if not cur.fetchone():
            cur.execute(
                "INSERT INTO users (email, username, hashed_password, role) VALUES (?, ?, ?, ?)",
                (email, username, hpw, role),
            )
    conn.commit()


def seed_announcements(conn):
    items = [
        ("Boil-water advisory", "Boil water for 10 minutes before use.", "high", "all"),
        ("Chlorination Drive", "Overhead tank chlorination on Friday.", "medium", "all"),
        ("Contamination alert - Ward 4", "Avoid Handpump #12 until further notice.", "high", "doctor"),
        ("Free ORS distribution", "Collect ORS from PHC 9am-5pm.", "medium", "citizen"),
        ("Immunization Camp", "Anganwadi center, Sunday 10am-2pm.", "low", "all"),
        ("Public Meeting", "Village hall, discuss water quality plan.", "low", "admin"),
    ]
    cur = conn.cursor()
    for t, b, p, aud in items:
        cur.execute("SELECT 1 FROM announcements WHERE title=?", (t,))
        if not cur.fetchone():
            cur.execute(
                "INSERT INTO announcements (title, body, priority, audience) VALUES (?, ?, ?, ?)",
                (t, b, p, aud),
            )
    conn.commit()


def seed_hospitals(conn):
    items = [
        ("Primary Health Center", "+91-1800-111", 19.1201, 72.8503, "Main Rd, Village"),
        ("District Hospital", "+91-1800-222", 19.1512, 72.8802, "District HQ"),
        ("Water Testing Lab", "+91-1800-333", 19.1022, 72.8211, "Block Office"),
        ("Community Clinic", "+91-1800-444", 19.1325, 72.8422, "Market Street"),
    ]
    cur = conn.cursor()
    for name, phone, lat, lng, addr in items:
        cur.execute("SELECT 1 FROM hospitals WHERE name=? AND phone=?", (name, phone))
        if not cur.fetchone():
            cur.execute(
                "INSERT INTO hospitals (name, phone, lat, lng, address) VALUES (?, ?, ?, ?, ?)",
                (name, phone, lat, lng, addr),
            )
    conn.commit()


def seed_awareness(conn):
    items = [
        ("How to prepare ORS", "Mix ORS sachet in clean water.", "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800", "https://www.youtube.com/watch?v=dummy1", "en"),
        ("Boil water correctly", "Bring water to rolling boil for 10 minutes.", "https://images.unsplash.com/photo-1528825871115-3581a5387919?w=800", "https://www.youtube.com/watch?v=dummy2", "en"),
        ("हाथ धोना", "खाने से पहले और शौच के बाद साबुन से हाथ धोएँ।", "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800", "https://www.youtube.com/watch?v=dummy3", "hi"),
        ("Safe storage of water", "Use covered, clean containers only.", "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=800", "https://www.youtube.com/watch?v=dummy4", "en"),
        ("Symptoms of dehydration", "Watch for sunken eyes, dry mouth, no tears.", "https://images.unsplash.com/photo-1517686469429-8bdb88b9f907?w=800", None, "en"),
    ]
    cur = conn.cursor()
    for t, s, img, vid, lang in items:
        cur.execute("SELECT 1 FROM awareness WHERE title=?", (t,))
        if not cur.fetchone():
            cur.execute(
                "INSERT INTO awareness (title, summary, image_url, video_url, language) VALUES (?, ?, ?, ?, ?)",
                (t, s, img, vid, lang),
            )
    conn.commit()


def seed_health_records(conn):
    records = [
        ("ramesh@example.local", "Gastritis", (datetime.utcnow()-timedelta(days=30)).strftime("%Y-%m-%d"), "Advised ORS and probiotics"),
        ("sita@example.local", "Diarrhea", (datetime.utcnow()-timedelta(days=10)).strftime("%Y-%m-%d"), "ORS, Zinc for 14 days"),
        ("aarti@example.local", "Typhoid (history)", (datetime.utcnow()-timedelta(days=90)).strftime("%Y-%m-%d"), "Completed antibiotics"),
    ]
    cur = conn.cursor()
    for email, cond, last, notes in records:
        cur.execute(
            "INSERT INTO health_records (user_email, condition, last_visit, notes) VALUES (?, ?, ?, ?)",
            (email, cond, last, notes),
        )
    conn.commit()


def seed_reports_and_rewards(conn):
    cur = conn.cursor()
    # Reports (contamination / emergency)
    for i in range(1, 8):
        cur.execute(
            "INSERT INTO reports (reporter_email, type, description, image_url, status) VALUES (?, ?, ?, ?, ?)",
            (
                random.choice(["ramesh@example.local", "sita@example.local", "aarti@example.local"]),
                random.choice(["contamination", "emergency", "query"]),
                f"Sample report #{i}",
                None,
                random.choice(["open", "in_progress", "closed"]),
            ),
        )
    # Rewards history
    rewards = [
        ("ramesh@example.local", 20, "Reported unsafe water source"),
        ("ramesh@example.local", 10, "Watched awareness video"),
        ("sita@example.local", 30, "Completed health survey"),
        ("aarti@example.local", 15, "Shared contamination photo"),
    ]
    for email, pts, reason in rewards:
        cur.execute(
            "INSERT INTO rewards (user_email, points, reason) VALUES (?, ?, ?)",
            (email, pts, reason),
        )
    conn.commit()


def main(reset: bool):
    if reset and os.path.exists("app.db"):
        os.remove("app.db")
    # Ensure tables exist
    init_db()

    conn = get_db_connection()
    try:
        seed_users(conn)
        seed_announcements(conn)
        seed_hospitals(conn)
        seed_awareness(conn)
        seed_health_records(conn)
        seed_reports_and_rewards(conn)
        print("Seeding complete.")
    finally:
        conn.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Seed SQLite database with demo data")
    parser.add_argument("--reset", action="store_true", help="Delete existing app.db and recreate")
    args = parser.parse_args()
    main(reset=args.reset)


