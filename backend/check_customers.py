from run import create_app
from app.models import db, User

app = create_app()
with app.app_context():
    # Check for existing customers
    customers = User.query.filter_by(role='customer').all()
    print(f"\n=== Customer Accounts ({len(customers)}) ===")
    for customer in customers:
        print(f"Email: {customer.email}")
        print(f"Name: {customer.full_name}")
        print(f"Active: {customer.is_active}")
        print(f"Has password: {bool(customer.password_hash)}")
        print("---")
    
    # If no customers, create a test one
    if len(customers) == 0:
        print("\nNo customers found. Creating test customer...")
        test_customer = User(
            email='customer@test.com',
            full_name='Test Customer',
            phone='1234567890',
            role='customer'
        )
        test_customer.set_password('password123')
        db.session.add(test_customer)
        db.session.commit()
        print("Test customer created!")
        print("Email: customer@test.com")
        print("Password: password123")
