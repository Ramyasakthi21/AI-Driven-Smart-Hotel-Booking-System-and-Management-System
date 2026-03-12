import sqlite3
import os
from datetime import datetime

db_path = os.path.join('instance', 'hotel_booking.db')

def migrate():
    if not os.path.exists(db_path):
        print(f"Database not found at {db_path}")
        return

    print(f"Connecting to database at {db_path}...")
    conn = sqlite3.connect(db_path)
    conn.execute("PRAGMA foreign_keys = ON;")
    cursor = conn.cursor()

    try:
        # 1. Create branches table
        print("Creating branches table...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS branches (
                id INTEGER PRIMARY KEY,
                name VARCHAR(100) UNIQUE NOT NULL,
                address TEXT,
                phone VARCHAR(20),
                manager_name VARCHAR(100),
                total_rooms INTEGER DEFAULT 0,
                is_active BOOLEAN DEFAULT 1,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        """)
        
        # 2. Insert default branch
        print("Inserting default branch...")
        cursor.execute("SELECT count(*) FROM branches")
        if cursor.fetchone()[0] == 0:
            cursor.execute("""
                INSERT INTO branches (name, address, phone, manager_name, total_rooms, is_active, created_at)
                VALUES ('Main Branch', '123 Hotel Street, City, Country', '+1-234-567-8900', 'Admin', 0, 1, ?)
            """, (datetime.utcnow(),))
            print("Default 'Main Branch' created with ID 1.")
        else:
            print("Branches table already populated.")

        # 3. Add branch_id to existing tables
        tables_to_update = [
            'users', 
            'rooms', 
            'bookings', 
            'payments', 
            'inventory_items', 
            'kitchen_orders'
        ]

        for table in tables_to_update:
            print(f"Checking {table} for branch_id...")
            cursor.execute(f"PRAGMA table_info({table})")
            columns = [info[1] for info in cursor.fetchall()]
            
            if 'branch_id' not in columns:
                print(f"Adding branch_id to {table}...")
                # We add it as NOT NULL DEFAULT 1 to link to the Main Branch immediately
                # Note: users might be NULL for Super Admin, but for simplicity we default to 1 for now and can make nullable later if needed,
                # actually based on models.py User.branch_id is nullable (True).
                
                if table == 'users':
                    # Check if column exists, if so skip (loop logic handles this but being safe)
                    cursor.execute(f"ALTER TABLE {table} ADD COLUMN branch_id INTEGER;")
                    # Update existing users to have branch_id = 1 (except maybe super admin)
                    cursor.execute(f"UPDATE {table} SET branch_id = 1 WHERE role != 'admin';")
                else:
                    # SQLite limitation: Cannot add REFERENCES in ALTER TABLE with default
                    cursor.execute(f"ALTER TABLE {table} ADD COLUMN branch_id INTEGER NOT NULL DEFAULT 1;")
                
                print(f"Updated {table}.")
            else:
                print(f"branch_id already exists in {table}.")

        conn.commit()
        print("Migration completed successfully!")

    except Exception as e:
        conn.rollback()
        print(f"Migration failed: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    migrate()
