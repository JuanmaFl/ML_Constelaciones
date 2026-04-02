import sqlite3
import os
import json
from datetime import datetime
from pathlib import Path

DB_PATH = Path(__file__).parent / "starsight.db"

def get_connection():
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            created_at TEXT NOT NULL,
            latitude REAL NOT NULL,
            longitude REAL NOT NULL,
            date TEXT NOT NULL,
            hour INTEGER NOT NULL,
            results TEXT NOT NULL,
            user_id TEXT
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            name TEXT,
            created_at TEXT NOT NULL
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS favorites (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            lat REAL NOT NULL,
            lon REAL NOT NULL,
            label TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS feedback (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            prediction_id INTEGER NOT NULL,
            constellation TEXT NOT NULL,
            user_saw_it INTEGER NOT NULL,
            confidence INTEGER DEFAULT 5,
            notes TEXT DEFAULT '',
            created_at TEXT NOT NULL
        )
    """)

    # Migrate existing predictions table if user_id column is missing
    existing = {row[1] for row in cursor.execute("PRAGMA table_info(predictions)")}
    if "user_id" not in existing:
        cursor.execute("ALTER TABLE predictions ADD COLUMN user_id TEXT")

    conn.commit()
    conn.close()

# -------------------------
# Prediction functions
# -------------------------
def save_prediction(lat, lon, date, hour, results, user_id=None):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO predictions (created_at, latitude, longitude, date, hour, results, user_id) VALUES (?,?,?,?,?,?,?)",
        (datetime.utcnow().isoformat(), lat, lon, date, hour, json.dumps(results), user_id)
    )
    conn.commit()
    conn.close()

def get_history(limit=50):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM predictions ORDER BY created_at DESC LIMIT ?", (limit,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def get_user_history(user_id: str, limit: int = 50) -> list:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM predictions WHERE user_id = ? ORDER BY created_at DESC LIMIT ?",
        (user_id, limit)
    )
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

# -------------------------
# User functions
# -------------------------
def create_user(user_id: str, email: str, password_hash: str, name: str) -> dict:
    conn = get_connection()
    cursor = conn.cursor()
    now = datetime.utcnow().isoformat()
    cursor.execute(
        "INSERT INTO users (id, email, password_hash, name, created_at) VALUES (?,?,?,?,?)",
        (user_id, email, password_hash, name, now)
    )
    conn.commit()
    conn.close()
    return {"id": user_id, "email": email, "password_hash": password_hash, "name": name, "created_at": now}

def get_user_by_email(email: str) -> dict | None:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None

def get_user_by_id(user_id: str) -> dict | None:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None

# -------------------------
# Favorites functions
# -------------------------
def add_favorite(user_id: str, lat: float, lon: float, label: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO favorites (user_id, lat, lon, label, created_at) VALUES (?,?,?,?,?)",
        (user_id, lat, lon, label, datetime.utcnow().isoformat())
    )
    conn.commit()
    conn.close()

def get_user_favorites(user_id: str) -> list:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM favorites WHERE user_id = ?", (user_id,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def remove_favorite(favorite_id: int, user_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM favorites WHERE id = ? AND user_id = ?", (favorite_id, user_id))
    conn.commit()
    conn.close()
