
import sys
import os
from run import create_app
from app.models import db, User

app = create_app()

def list_users():
    with app.app_context():
        users = User.query.all()
        print(f"{'ID':<5} {'Email':<30} {'Role':<15} {'Active':<10} {'Password Hash Set'}")
        print("-" * 80)
        for user in users:
            has_password = "Yes" if user.password_hash else "No"
            print(f"{user.id:<5} {user.email:<30} {user.role:<15} {str(user.is_active):<10} {has_password}")

def verify_user(email, password):
    with app.app_context():
        user = User.query.filter_by(email=email).first()
        if not user:
            print(f"User {email} not found.")
            return False
        
        print(f"User found: {user.email}, Role: {user.role}, Active: {user.is_active}")
        
        if user.check_password(password):
            print("Password verification SUCCESS.")
            return True
        else:
            print("Password verification FAILED.")
            return False

def reset_password(email, new_password):
    with app.app_context():
        user = User.query.filter_by(email=email).first()
        if not user:
            print(f"User {email} not found.")
            return
        
        user.set_password(new_password)
        db.session.commit()
        print(f"Password for {email} has been reset.")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Listing all users:")
        list_users()
        print("\nUsage:")
        print("  python verify_login.py list")
        print("  python verify_login.py verify <email> <password>")
        print("  python verify_login.py reset <email> <new_password>")
        sys.exit(0)
    
    action = sys.argv[1]
    
    if action == "list":
        list_users()
    elif action == "verify" and len(sys.argv) >= 4:
        verify_user(sys.argv[2], sys.argv[3])
    elif action == "reset" and len(sys.argv) >= 4:
        reset_password(sys.argv[2], sys.argv[3])
    else:
        print("Invalid arguments.")
