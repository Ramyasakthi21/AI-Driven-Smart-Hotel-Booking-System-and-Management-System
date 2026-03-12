import sqlite3
import os

db_path = 'instance/hotel_booking.db'
if not os.path.exists(db_path):
    print(f"DB not found at {db_path}")
else:
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute('SELECT sql FROM sqlite_master WHERE name="users"')
    print(cursor.fetchone()[0])
    
    print("\n--- Rows with role 'staff' ---")
    cursor.execute("SELECT id, full_name, role, staff_number FROM users WHERE role = 'staff'")
    rows = cursor.fetchall()
    for row in rows:
        print(row)
    
    conn.close()
