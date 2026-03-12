from run import create_app
from app.models import db, User, Branch

app = create_app()
with app.app_context():
    staff = User.query.filter(User.role.notin_(['customer', 'admin'])).all()
    print(f"Total Staff: {len(staff)}")
    for s in staff:
        branch_name = s.branch.name if s.branch else "Main Branch"
        print(f"ID: {s.id}, Staff #: {s.staff_number}, Name: {s.full_name}, Branch: {branch_name}")
