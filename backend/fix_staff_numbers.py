from run import create_app
from app.models import db, User

app = create_app()
with app.app_context():
    # Fetch all staff members (not admin/customer) sorted by original ID
    staff_members = User.query.filter(User.role.notin_(['admin', 'customer'])).order_by(User.id).all()
    
    print(f"Found {len(staff_members)} staff members to update.")
    
    for i, staff in enumerate(staff_members, 1):
        staff.staff_number = i
        # Set password same as logical staff ID
        staff.set_password(str(i))
        print(f"Updated {staff.full_name}: ID #{staff.id} -> Staff #{i}, Password: {i}")
    
    db.session.commit()
    print("Success: All staff members have been re-indexed starting from 1 and passwords reset.")
