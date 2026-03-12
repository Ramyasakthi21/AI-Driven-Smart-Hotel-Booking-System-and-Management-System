from app.models import db, Branch
from flask import Flask
from config import Config
import sqlalchemy

app = Flask(__name__)
app.config.from_object(Config)
db.init_app(app)

with app.app_context():
    inspector = sqlalchemy.inspect(db.engine)
    columns = [col['name'] for col in inspector.get_columns('branches')]
    print(f"Columns in 'branches' table: {columns}")
    
    if 'is_active' not in columns:
        print("Missing 'is_active' column!")
    if 'total_rooms' not in columns:
        print("Missing 'total_rooms' column!")
