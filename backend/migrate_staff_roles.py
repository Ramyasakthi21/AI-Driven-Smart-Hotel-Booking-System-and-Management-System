import os
import sys

# Add the backend directory to the Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from run import create_app
from app.models import db, User, StaffRole

app = create_app()

def migrate_staff_roles():
    with app.app_context():
        # Get a default role (e.g. Receptionist)
        default_role = StaffRole.query.filter_by(name='Receptionist').first()
        if not default_role:
            print("Error: Default role 'Receptionist' not found.")
            return

        # Find staff with role 'staff'
        invalid_staff = User.query.filter_by(role='staff').all()
        
        print(f"Found {len(invalid_staff)} staff members with invalid 'staff' role.")
        
        for staff in invalid_staff:
            old_role = staff.role
            staff.role = default_role.name
            print(f"Updated {staff.full_name}: {old_role} -> {staff.role}")
        
        db.session.commit()
        print("Successfully migrated all staff roles.")

if __name__ == "__main__":
    migrate_staff_roles()
