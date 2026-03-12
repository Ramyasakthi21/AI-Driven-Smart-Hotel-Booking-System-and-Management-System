import os
import sys

# Add the backend directory to the Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from run import create_app
from app.models import db, User, StaffRole

app = create_app()

def debug_staff():
    with app.app_context():
        print("--- Staff Roles Table ---")
        roles = StaffRole.query.all()
        for r in roles:
            print(f"ID: {r.id}, Name: {r.name}")
        
        print("\n--- Staff Members (Users) ---")
        staff_members = User.query.filter(User.role.notin_(['admin', 'customer'])).all()
        for s in staff_members:
            print(f"ID: {s.id}, Staff Number: {s.staff_number}, Name: {s.full_name}, Role Field: {s.role}")
            
        print("\n--- Other Users ---")
        others = User.query.filter(User.role.in_(['admin', 'customer'])).all()
        for o in others:
            print(f"ID: {o.id}, Name: {o.full_name}, Role: {o.role}")

if __name__ == "__main__":
    debug_staff()
