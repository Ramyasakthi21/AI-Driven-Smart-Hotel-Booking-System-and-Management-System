import sys
import os
from flask import Flask
from app.models import db, User
from config import Config
from werkzeug.security import check_password_hash

# Add backend to path
sys.path.append(os.path.abspath(os.path.dirname(__file__)))

def test_login():
    app = Flask(__name__)
    app.config.from_object(Config)
    db.init_app(app)

    with app.app_context():
        try:
            print("--- Testing Login ---")
            email = "admin@hotel.com"
            password = "video" # Trying 'video' based on previous context, or 'admin123' from config
            
            # Let's try both common passwords
            passwords_to_try = ["admin", "admin123", "password", "123456", "video"]
            
            print(f"Attempting login for: {email}")
            user = User.query.filter_by(email=email).first()
            
            if not user:
                print("User not found!")
                return
                
            print(f"User found: {user.full_name} (Role: {user.role})")
            print(f"Active: {user.is_active}")
            print(f"Branch ID: {user.branch_id}")
            
            success = False
            for pwd in passwords_to_try:
                print(f"Trying password: '{pwd}' ... ", end="")
                if user.check_password(pwd):
                    print("SUCCESS")
                    success = True
                    password = pwd
                    break
                else:
                    print("FAILED")
            
            if success:
                print(f"Login successful with password: '{password}'")
                try:
                    user_dict = user.to_dict()
                    print("User to_dict() success:", user_dict)
                except Exception as e:
                    print(f"User to_dict() FAILED: {e}")
            else:
                print("All password attempts failed.")
                # validation
                print(f"Hash in DB: {user.password_hash}")
                
        except Exception as e:
            print(f"An error occurred: {e}")
            import traceback
            traceback.print_exc()

if __name__ == "__main__":
    test_login()
