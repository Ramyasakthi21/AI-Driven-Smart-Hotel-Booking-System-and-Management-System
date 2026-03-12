import sqlite3
import os

db_path = os.path.join('instance', 'hotel_booking.db')

print(f"Connecting to database at {db_path}...")
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

try:
    print("Adding staff_number column to users table...")
    cursor.execute("ALTER TABLE users ADD COLUMN staff_number INTEGER;")
    conn.commit()
    print("Column added successfully.")
except sqlite3.OperationalError as e:
    if "duplicate column name" in str(e):
        print("Column already exists.")
    else:
        print(f"Error: {e}")
finally:
    conn.close()
