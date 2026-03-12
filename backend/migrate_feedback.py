import sqlite3
import os

def migrate():
    db_path = os.path.join(os.path.dirname(__file__), 'instance', 'hotel_booking.db')
    print(f"Connecting to database at: {db_path}")
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    try:
        print("Adding severity column to feedback table...")
        cursor.execute("ALTER TABLE feedback ADD COLUMN severity VARCHAR(20) DEFAULT 'Low'")
        print("Adding sentiment_score column to feedback table...")
        cursor.execute("ALTER TABLE feedback ADD COLUMN sentiment_score FLOAT DEFAULT 0.0")
        conn.commit()
        print("Columns added successfully!")
    except sqlite3.OperationalError as e:
        print(f"Update status: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    migrate()
