import sqlite3
import hashlib

print("🚨 EMERGENCY LOGIN FIX...")

conn = sqlite3.connect('inventory.db')
cur = conn.cursor()

# Create users table if missing
cur.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'student'
    )
""")

# DELETE ALL USERS + RECREATE ADMIN
cur.execute("DELETE FROM users")
password_hash = hashlib.sha256("admin".encode()).hexdigest()
cur.execute("INSERT INTO users (username, password, role) VALUES (?, ?, ?)", 
            ("admin", password_hash, "admin"))

conn.commit()

# VERIFY
cur.execute("SELECT * FROM users")
user = cur.fetchone()
print(f"✅ ADMIN CREATED: {user['username']} / admin")
print(f"   ID: {user['id']}, Role: {user['role']}")

conn.close()
print("🎉 LOGIN FIXED! Restart app.py NOW!")
