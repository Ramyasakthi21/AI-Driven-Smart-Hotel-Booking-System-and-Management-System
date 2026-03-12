from app.models import db, StaffPerformance, User
from flask import Flask
from config import Config

app = Flask(__name__)
app.config.from_object(Config)
db.init_app(app)

with app.app_context():
    perfs = StaffPerformance.query.all()
    print(f"Total Performance Records: {len(perfs)}")
    
    for p in perfs:
        user = User.query.get(p.staff_id)
        print(f"Perf ID: {p.id}, Staff ID: {p.staff_id}")
        if user:
            print(f"  -> User Found: {user.full_name}, Role: {user.role}")
            # Check relationship access
            print(f"  -> p.staff: {p.staff}")
            if p.staff:
                print(f"  -> p.staff.full_name: {p.staff.full_name}")
            else:
                print("  -> p.staff is NONE (Relationship failed)")
        else:
            print("  -> User NOT FOUND in DB")
            
