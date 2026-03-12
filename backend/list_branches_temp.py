import sqlite3
import os

db_path = os.path.join('instance', 'hotel_booking.db')
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

cursor.execute("SELECT id, name FROM branches")
branches = cursor.fetchall()
print("Branches:", branches)

conn.close()
