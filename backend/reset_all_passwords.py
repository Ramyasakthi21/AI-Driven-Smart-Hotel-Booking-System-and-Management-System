from run import create_app
from app.models import db, User

app = create_app()
with app.app_context():
    # Reset all customer passwords to a standard password
    customers = User.query.filter_by(role='customer').all()
    
    print("=== Resetting All Customer Passwords ===\n")
    
    for customer in customers:
        customer.set_password('password123')
        print(f"OK - {customer.email} - Password reset to 'password123'")
    
    db.session.commit()
    print(f"\nOK - All {len(customers)} customer passwords have been reset!")
    print("\n=== Customer Login Credentials ===")
    print("Email: [any customer email from list above]")
    print("Password: password123")
