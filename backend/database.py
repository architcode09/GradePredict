"""
=============================================================
  DATABASE MODULE — SQLite Database Setup & Operations
=============================================================
  Uses SQLite for simplicity (no external database needed).
  Handles user storage and prediction history.
=============================================================
"""

import sqlite3
import os
from datetime import datetime

# ───────────────────────────────────────────────────────────
# DATABASE PATH
# ───────────────────────────────────────────────────────────
DB_PATH = os.path.join(os.path.dirname(__file__), 'app.db')


def get_connection():
    """Create and return a database connection."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row  # Return rows as dictionaries
    return conn


def init_db():
    """
    Initialize the database by creating the required tables.
    This runs once when the server starts.
    """
    conn = get_connection()
    cursor = conn.cursor()

    # ─── Create Users Table ───
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # ─── Create Predictions Table (extended with new features) ───
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            studytime REAL NOT NULL,
            failures REAL NOT NULL,
            absences REAL NOT NULL,
            G1 REAL NOT NULL,
            G2 REAL NOT NULL,
            predicted_G3 REAL NOT NULL,
            age REAL,
            Medu REAL,
            Fedu REAL,
            traveltime REAL,
            freetime REAL,
            goout REAL,
            health REAL,
            higher REAL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    ''')

    # ─── Migrate: add new columns if they don't exist (for existing DBs) ───
    new_columns = ['age', 'Medu', 'Fedu', 'traveltime', 'freetime', 'goout', 'health', 'higher']
    for col in new_columns:
        try:
            cursor.execute(f'ALTER TABLE predictions ADD COLUMN {col} REAL')
        except sqlite3.OperationalError:
            pass  # Column already exists

    conn.commit()
    conn.close()
    print("✅ Database initialized successfully.")


# ───────────────────────────────────────────────────────────
# USER OPERATIONS
# ───────────────────────────────────────────────────────────

def create_user(name: str, email: str, hashed_password: str) -> dict:
    """
    Create a new user in the database.
    Returns the created user data or None if email already exists.
    """
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            (name, email, hashed_password)
        )
        conn.commit()
        user_id = cursor.lastrowid
        return {"id": user_id, "name": name, "email": email}
    except sqlite3.IntegrityError:
        # Email already exists
        return None
    finally:
        conn.close()


def get_user_by_email(email: str) -> dict:
    """Find a user by their email address."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM users WHERE email = ?', (email,))
    row = cursor.fetchone()
    conn.close()
    if row:
        return dict(row)
    return None


def get_user_by_id(user_id: int) -> dict:
    """Find a user by their ID."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT id, name, email FROM users WHERE id = ?', (user_id,))
    row = cursor.fetchone()
    conn.close()
    if row:
        return dict(row)
    return None


# ───────────────────────────────────────────────────────────
# PREDICTION OPERATIONS
# ───────────────────────────────────────────────────────────

def save_prediction(user_id: int, studytime: float, failures: float,
                    absences: float, g1: float, g2: float,
                    predicted_g3: float,
                    age: float = None, medu: float = None, fedu: float = None,
                    traveltime: float = None, freetime: float = None,
                    goout: float = None, health: float = None,
                    higher: float = None) -> dict:
    """Save a prediction result to the database."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        '''INSERT INTO predictions 
           (user_id, studytime, failures, absences, G1, G2, predicted_G3,
            age, Medu, Fedu, traveltime, freetime, goout, health, higher)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)''',
        (user_id, studytime, failures, absences, g1, g2, predicted_g3,
         age, medu, fedu, traveltime, freetime, goout, health, higher)
    )
    conn.commit()
    prediction_id = cursor.lastrowid
    conn.close()
    return {
        "id": prediction_id,
        "user_id": user_id,
        "studytime": studytime,
        "failures": failures,
        "absences": absences,
        "G1": g1,
        "G2": g2,
        "predicted_G3": predicted_g3,
        "age": age,
        "Medu": medu,
        "Fedu": fedu,
        "traveltime": traveltime,
        "freetime": freetime,
        "goout": goout,
        "health": health,
        "higher": higher,
        "created_at": datetime.now().isoformat()
    }


def get_user_predictions(user_id: int) -> list:
    """Get all predictions for a specific user, newest first."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        'SELECT * FROM predictions WHERE user_id = ? ORDER BY created_at DESC',
        (user_id,)
    )
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]
