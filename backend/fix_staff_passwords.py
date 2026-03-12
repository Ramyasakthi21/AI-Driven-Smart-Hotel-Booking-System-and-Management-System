import os
import sys

# Add the backend directory to the Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from run import create_app
from app.models import db, User

app = create_app()

def fix_passwords():
    with app.app_context():
        # Get all staff members (exclude admin and customer)
        staff_members = User.query.filter(User.role.notin_(['admin', 'customer'])).all()
        
        print(f"Found {len(staff_members)} staff members to update.")
        
        for staff in staff_members:
            if staff.full_name and staff.staff_number:
                first_name = staff.full_name.split()[0].lower()
                # Clean first name (remove non-alphanumeric)
                first_name = "".join(c for c in first_name if c.isalnum())
                
                # Pad staff number with leading zero if single digit
                num = staff.staff_number if staff.staff_number else staff.id
                id_str = str(num).zfill(2)
                
                new_password = f"{first_name}@{id_str}"
                staff.set_password(new_password)
                print(f"Updated password for {staff.full_name} (ID: {id_str}) -> {new_password}")
        
        db.session.commit()
        print("Successfully updated all staff passwords.")

if __name__ == "__main__":
    fix_passwords()
