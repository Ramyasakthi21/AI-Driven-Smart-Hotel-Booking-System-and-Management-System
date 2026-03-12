from run import create_app
from app.models import db, User

app = create_app()
with app.app_context():
    users = User.query.filter_by(role='Chef').all()
    print("--- Chef Users ---")
    for u in users:
        print(f"ID: {u.id}, Email: {u.email}, Name: {u.full_name}, Role: {u.role}")
