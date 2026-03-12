import sys
import os
sys.path.append(os.getcwd())
from run import create_app
from app.models import User, db

app = create_app()
with app.app_context():
    users = User.query.filter_by(role='staff').all()
    print(f"{'ID':<5} {'Name':<25} {'Email':<35} {'Created At'}")
    print("-" * 80)
    for u in users:
        print(f"{u.id:<5} {u.full_name:<25} {u.email:<35} {u.created_at}")
