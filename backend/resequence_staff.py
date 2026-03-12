from run import create_app
from app.models import db, User

app = create_app()
with app.app_context():
    # Fetch all staff (excluding admins and customers)
    # Sort them by their original database record creation (id)
    staff = User.query.filter(User.role.notin_(['customer', 'admin'])).order_by(User.id).all()
    
    print(f"Re-sequencing {len(staff)} staff members...")
    
    for index, s in enumerate(staff, start=1):
        s.staff_number = index
        print(f"Updated: {s.full_name} -> Staff ID #{s.staff_number}")
    
    db.session.commit()
    print("✓ All staff members have been re-sequenced sequentially!")
