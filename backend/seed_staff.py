from app.models import db, User, Branch
from flask import Flask
from config import Config
from werkzeug.security import generate_password_hash
import random

app = Flask(__name__)
app.config.from_object(Config)
db.init_app(app)

with app.app_context():
    # Ensure a branch exists
    branch = Branch.query.first()
    if not branch:
        branch = Branch(name="Main Branch", address="123 Hotel St", phone="555-0100", manager_name="Admin")
        db.session.add(branch)
        db.session.commit()
    
    # Create Staff
    roles = ['receptionist', 'housekeeping', 'chef', 'concierge', 'manager']
    names = [
        ("Sarah", "Connor"), ("John", "Doe"), ("Jane", "Smith"), 
        ("Michael", "Scott"), ("Dwight", "Schrute"), ("Jim", "Halpert"),
        ("Pam", "Beesley"), ("Stanley", "Hudson"), ("Kevin", "Malone"),
        ("Angela", "Martin")
    ]
    
    created_count = 0
    for first, last in names:
        email = f"{first.lower()}.{last.lower()}@hotel.com"
        if not User.query.filter_by(email=email).first():
            role = random.choice(roles)
            staff = User(
                email=email,
                full_name=f"{first} {last}",
                role=role,
                phone=f"555-01{random.randint(10, 99)}",
                branch_id=branch.id,
                staff_number=random.randint(100, 999)
            )
            staff.set_password('password123')
            db.session.add(staff)
            created_count += 1
            
    db.session.commit()
    print(f"Successfully created {created_count} new staff members.")
