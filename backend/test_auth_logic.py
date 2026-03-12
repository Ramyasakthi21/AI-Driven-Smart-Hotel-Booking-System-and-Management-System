from app.models import db, User
from run import create_app
from werkzeug.security import check_password_hash

app = create_app()

def test_login(email, password):
    with app.app_context():
        print(f"\n--- Testing login for {email} ---")
        user = User.query.filter_by(email=email.lower()).first()
        
        if not user:
            print("User NOT found in database.")
            return

        print(f"User found: ID={user.id}, Full Name={user.full_name}, Role={user.role}")
        print(f"Is Active: {user.is_active}")
        
        is_correct = user.check_password(password)
        print(f"Password 'admin123' check: {is_correct}")
        
        # Also check with direct check_password_hash
        direct_check = check_password_hash(user.password_hash, password)
        print(f"Direct check_password_hash check: {direct_check}")
        
        if is_correct:
            print("Login logic PASSED.")
        else:
            print("Login logic FAILED.")

if __name__ == '__main__':
    test_login('vanaja69@gmail.com', 'admin123')
