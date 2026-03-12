import sys
import os
from flask import Flask
from app.models import db, Branch, User
from app.admin.branches import branches_bp
from config import Config

# Add backend to path
sys.path.append(os.path.abspath(os.path.dirname(__file__)))

def test_branches():
    app = Flask(__name__)
    app.config.from_object(Config)
    db.init_app(app)

    with app.app_context():
        try:
            print("Querying branches...")
            branches = Branch.query.all()
            print(f"Found {len(branches)} branches.")
            
            print("Querying admin user...")
            admin = User.query.filter_by(role='admin').first()
            if admin:
                print(f"Admin found: {admin.email}")
                # Access branch_id to verify column exists
                print(f"Admin Branch ID: {admin.branch_id}")
            else:
                print("No admin found.")

        except Exception as e:
            print(f"Database Error: {e}")
            import traceback
            traceback.print_exc()

if __name__ == "__main__":
    test_branches()
