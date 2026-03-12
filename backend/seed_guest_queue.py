"""
Seed script to add sample bookings for Guest Queue testing
Run this to populate today's arrivals in the Guest Queue
"""
import sys
import os
from datetime import datetime, timedelta

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from run import create_app
from app.models import db, User, Room, Booking
import random

def seed_guest_queue():
    app = create_app()
    
    with app.app_context():
        print("Starting Guest Queue seeding...")
        
        # Get available rooms
        rooms = Room.query.filter_by(is_available=True).limit(5).all()
        if not rooms:
            print("No available rooms found. Please seed rooms first.")
            return
        
        # Sample guest data
        guests = [
            {"name": "Sarah Johnson", "email": "sarah.johnson@email.com", "phone": "555-0101"},
            {"name": "Michael Chen", "email": "michael.chen@email.com", "phone": "555-0102"},
            {"name": "Emily Rodriguez", "email": "emily.rodriguez@email.com", "phone": "555-0103"},
            {"name": "David Kim", "email": "david.kim@email.com", "phone": "555-0104"},
            {"name": "Jessica Williams", "email": "jessica.williams@email.com", "phone": "555-0105"},
        ]
        
        today = datetime.now().date()
        tomorrow = today + timedelta(days=1)
        
        created_count = 0
        
        for i, guest_data in enumerate(guests):
            if i >= len(rooms):
                break
                
            # Check if customer exists
            customer = User.query.filter_by(email=guest_data["email"]).first()
            if not customer:
                # Create new customer
                customer = User(
                    email=guest_data["email"],
                    full_name=guest_data["name"],
                    phone=guest_data["phone"],
                    role='customer'
                )
                customer.set_password('password123')
                db.session.add(customer)
                db.session.flush()
            
            # Generate booking ID
            timestamp = datetime.now().strftime('%Y%m%d')
            random_str = ''.join(random.choices('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', k=6))
            booking_id = f"BK{timestamp}{random_str}"
            
            # Create booking with check-in today
            room = rooms[i]
            num_nights = random.randint(2, 5)
            checkout_date = today + timedelta(days=num_nights)
            
            booking = Booking(
                booking_id=booking_id,
                customer_id=customer.id,
                room_id=room.id,  # All bookings need a room assigned
                check_in_date=today,
                check_out_date=checkout_date,
                num_guests=random.randint(1, 3),
                total_amount=room.price * num_nights,
                status='confirmed',
                payment_status='completed' if i % 3 == 0 else 'pending',
                payment_method='card' if i % 2 == 0 else 'cash'
            )
            
            db.session.add(booking)
            created_count += 1
            print(f"Created booking {booking_id} for {guest_data['name']} - Room: {room.room_number}")
        
        db.session.commit()
        print(f"\n[SUCCESS] Successfully created {created_count} bookings for today's arrivals!")
        print("These bookings will now appear in the Guest Queue.")

if __name__ == '__main__':
    seed_guest_queue()
