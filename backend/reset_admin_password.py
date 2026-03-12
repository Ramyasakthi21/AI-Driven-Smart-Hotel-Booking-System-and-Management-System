import sys
import os
from flask import Flask
from app.models import db, User
from config import Config

# Add backend to path
sys.path.append(os.path.abspath(os.path.dirname(__file__)))

def reset_password():
    app = Flask(__name__)
    app.config.from_object(Config)
    db.init_app(app)

    with app.app_context():
        try:
            print("--- Resetting Admin Password ---")
            email = "admin@hotel.com"
            new_password = "admin123"
            
            user = User.query.filter_by(email=email).first()
            
            if not user:
                print("Admin user not found! Creating one...")
                user = User(
                    email=email,
                    full_name='System Administrator',
                    role='admin',
                    is_active=True
                )
                db.session.add(user)
            else:
                print(f"User found: {user.full_name}")
            
            user.set_password(new_password)
            db.session.commit()
            print(f"Password for {email} has been reset to '{new_password}'")
                
        except Exception as e:
            print(f"An error occurred: {e}")
            import traceback
            traceback.print_exc()

if __name__ == "__main__":
    reset_password()
