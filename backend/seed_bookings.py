from run import create_app
from app.models import db, User, Room, Booking, Payment
from datetime import datetime, timedelta
import random

app = create_app()

def seed_bookings():
    with app.app_context():
        print("--- Seeding Bookings ---")
        
        # 1. Ensure we have at least one customer
        customer = User.query.filter_by(role='customer').first()
        if not customer:
            customer = User(
                email='customer@example.com',
                full_name='John Doe',
                phone='1234567890',
                role='customer'
            )
            customer.set_password('customer123')
            db.session.add(customer)
            db.session.commit()
            print(f"Created customer: {customer.email}")
        
        # 2. Get available rooms
        rooms = Room.query.all()
        if not rooms:
            print("No rooms found. Please run seed_rooms.py first.")
            return
        
        # 3. Create some bookings
        statuses = ['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled']
        
        for i in range(5):
            room = random.choice(rooms)
            days_in_past = random.randint(1, 10)
            check_in = datetime.now() - timedelta(days=days_in_past)
            check_out = check_in + timedelta(days=random.randint(1, 5))
            
            booking = Booking(
                booking_id=f"BK-{random.randint(1000, 9999)}",
                customer_id=customer.id,
                room_id=room.id,
                check_in_date=check_in.date(),
                check_out_date=check_out.date(),
                num_guests=random.randint(1, 2),
                total_amount=room.price * (check_out - check_in).days,
                status=random.choice(statuses)
            )
            db.session.add(booking)
            db.session.flush()
            
            # 4. Create a payment for some bookings
            if booking.status in ['confirmed', 'checked_in', 'checked_out']:
                payment = Payment(
                    booking_id=booking.id,
                    transaction_id=f"TRX-{random.randint(100000, 999999)}",
                    amount=booking.total_amount,
                    payment_method='Credit Card',
                    payment_status='completed',
                    payment_date=datetime.now()
                )
                db.session.add(payment)
                booking.payment_status = 'completed'
            
            print(f"Created booking {booking.booking_id} for room {room.room_number}")
        
        db.session.commit()
        print("\n✓ Successfully seeded 5 bookings!")

if __name__ == '__main__':
    seed_bookings()
