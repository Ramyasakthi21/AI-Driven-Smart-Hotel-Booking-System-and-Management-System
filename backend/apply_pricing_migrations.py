from run import create_app
from app.models import db, Room, PricingHistory
from sqlalchemy import text, inspect

def run_migrations():
    app = create_app()
    with app.app_context():
        inspector = inspect(db.engine)
        
        # 1. Update Room table
        columns = [col['name'] for col in inspector.get_columns('rooms')]
        if 'base_price' not in columns:
            print("Adding 'base_price' column to 'rooms' table...")
            with db.engine.connect() as conn:
                conn.execute(text("ALTER TABLE rooms ADD COLUMN base_price FLOAT"))
                conn.execute(text("UPDATE rooms SET base_price = price"))
                conn.commit()
            print("'base_price' added and populated.")
        else:
            print("'base_price' column already exists in 'rooms'.")

        # 2. Create PricingHistory table.
        # SQLAlchemy create_all ONLY creates tables that don't exist.
        # Since PricingHistory is new, this should work.
        if not inspector.has_table('pricing_history'):
            print("Creating 'pricing_history' table...")
            db.create_all() # This creates all missing tables including PricingHistory relative to loaded models
            print("'pricing_history' table created.")
        else:
            print("'pricing_history' table already exists.")

if __name__ == '__main__':
    run_migrations()
