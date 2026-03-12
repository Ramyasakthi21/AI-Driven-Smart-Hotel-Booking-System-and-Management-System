from run import create_app
from app.models import db
from sqlalchemy import text

app = create_app()

def add_category_column():
    with app.app_context():
        try:
            # Try to query the category column to see if it exists
            # This is a bit hacky but works for checking existence
            db.session.execute(text("SELECT category FROM feedback LIMIT 1"))
            print("Column 'category' already exists in 'feedback' table.")
        except Exception:
            print("Column 'category' not found. Adding it...")
            try:
                # Add the column
                db.session.execute(text("ALTER TABLE feedback ADD COLUMN category VARCHAR(50) DEFAULT 'General' NOT NULL"))
                db.session.commit()
                print("Successfully added 'category' column to 'feedback' table.")
            except Exception as e:
                print(f"Error adding column: {str(e)}")
                db.session.rollback()

if __name__ == "__main__":
    add_category_column()
