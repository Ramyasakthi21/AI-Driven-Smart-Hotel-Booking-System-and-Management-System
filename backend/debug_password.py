from run import create_app
from app.models import db, User

app = create_app()
with app.app_context():
    # Get the customer
    customer = User.query.filter_by(email='customer@example.com').first()
    
    if customer:
        print(f"Customer found: {customer.email}")
        print(f"Has password hash: {bool(customer.password_hash)}")
        print(f"Password hash (first 50 chars): {customer.password_hash[:50] if customer.password_hash else 'None'}")
        
        # Test password check
        test_passwords = ['password123', 'password', 'Password123', 'customer123']
        print("\nTesting passwords:")
        for pwd in test_passwords:
            result = customer.check_password(pwd)
            print(f"  '{pwd}': {result}")
        
        # Reset password to known value
        print("\nResetting password to 'password123'...")
        customer.set_password('password123')
        db.session.commit()
        print("Password reset complete!")
        
        # Test again
        print("\nTesting 'password123' after reset:")
        print(f"  Result: {customer.check_password('password123')}")
    else:
        print("Customer not found!")
