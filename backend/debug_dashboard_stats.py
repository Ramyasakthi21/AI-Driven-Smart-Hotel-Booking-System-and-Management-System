import sys
import os
from flask import Flask
from app.models import db, User, Payment, Branch, Room, Booking
from config import Config
from app.admin.dashboard import dashboard_bp
from flask_jwt_extended import create_access_token, jwt_required, JWTManager
from datetime import datetime, timedelta

# Add backend to path
sys.path.append(os.path.abspath(os.path.dirname(__file__)))

def test_dashboard_stats():
    app = Flask(__name__)
    app.config.from_object(Config)
    db.init_app(app)
    
    # Mock JWT
    JWTManager(app)

    with app.app_context():
        try:
            print("--- Testing Dashboard Stats ---")
            
            # Simulate Super Admin
            admin = User.query.filter_by(role='admin').first()
            if not admin:
                print("No admin user found.")
                # Try to find any user if admin not found, just for robustnes
                admin = User.query.first()
                if not admin:
                    print("No users at all.")
                    return
                print(f"Using user: {admin.email} (Role: {admin.role})")
            else:
                print(f"Admin: {admin.email} (ID: {admin.id})")
            
            # Base queries logic
            room_query = Room.query
            booking_query = Booking.query
            customer_query = User.query.filter_by(role='customer')
            staff_query = User.query.filter_by(role='staff')
            payment_query = Payment.query

            # No branch filter for super admin
            
            print("Running Queries...")
            # Room statistics
            total_rooms = room_query.count()
            print(f"Total Rooms: {total_rooms}")
            
            # Booking statistics
            total_bookings = booking_query.count()
            print(f"Total Bookings: {total_bookings}")
            
            # Customer statistics
            total_customers = customer_query.count()
            print(f"Total Customers: {total_customers}")
            
            # Staff statistics
            total_staff = staff_query.count()
            print(f"Total Staff: {total_staff}")
            
            # Revenue statistics
            completed_payments = payment_query.filter_by(payment_status='completed').all()
            total_revenue = sum(p.amount for p in completed_payments)
            print(f"Total Revenue: {total_revenue}")
            
            # Recent bookings
            recent_bookings = booking_query.order_by(Booking.created_at.desc()).limit(5).all()
            print(f"Recent Bookings count: {len(recent_bookings)}")
            
            print("Calculating Monthly Revenue...")
            # Monthly revenue (last 6 months)
            monthly_revenue = []
            for i in range(5, -1, -1):
                start_date = datetime.now().replace(day=1) - timedelta(days=30*i)
                end_date = (start_date + timedelta(days=32)).replace(day=1) - timedelta(days=1)
                
                # The line that was doubled in original file
                end_date = (start_date + timedelta(days=32)).replace(day=1) - timedelta(days=1)
                
                monthly_payments = payment_query.filter(
                    Payment.payment_status == 'completed',
                    Payment.payment_date >= start_date,
                    Payment.payment_date <= end_date
                ).all()
                
                monthly_total = sum(p.amount for p in monthly_payments)
                print(f"Month {start_date.strftime('%b %Y')}: {monthly_total}")
                
                monthly_revenue.append({
                    'month': start_date.strftime('%b %Y'),
                    'revenue': monthly_total
                })
            
            print("Stats calculation successful.")

            # Branch comparison logic
            branches = Branch.query.all()
            branch_revenue = []
            print(f"Checking {len(branches)} branches:")
            for branch in branches:
                revenue = db.session.query(db.func.sum(Payment.amount)).filter(
                    Payment.branch_id == branch.id,
                    Payment.payment_status == 'completed'
                ).scalar() or 0
                
                print(f" - Branch: {branch.name} (ID: {branch.id}) | Revenue: {revenue}")
                
                branch_revenue.append({
                    'name': branch.name,
                    'revenue': revenue
                })
            
            sorted_revenue = sorted(branch_revenue, key=lambda x: x['revenue'], reverse=True)
            print("Branch comparison successful.")
            
        except Exception as e:
            print(f"An error occurred: {e}")
            import traceback
            traceback.print_exc()

def branch_id_if_exists(branch):
    # Depending on model, sometimes ID is accessed differently? No, should be just .id
    return branch.id

if __name__ == "__main__":
    test_dashboard_stats()
