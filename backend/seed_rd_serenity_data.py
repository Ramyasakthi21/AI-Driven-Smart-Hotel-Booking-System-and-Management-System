from run import create_app
from app.models import db, Branch, User, Room, Booking, Payment, ExtraService
from datetime import datetime, timedelta
import random

app = create_app()

def seed_rd_serenity():
    with app.app_context():
        print("--- Seeding Data for RD Serenity Hotel (Branch 2) ---")
        
        # 1. Get or Create Branch 2
        branch = Branch.query.get(2)
        if not branch:
            branch = Branch(
                id=2,
                name="RD Serenity Hotel",
                address="Anna Nagar, Chennai",
                phone="4402203690",
                manager_name="sakthivel",
                total_rooms=10,
                is_active=True
            )
            db.session.add(branch)
            db.session.commit()
            print("Created Branch 2: RD Serenity Hotel")
        else:
            print("Branch 2 found.")

        # 2. Add Staff (Users)
        staff_count = User.query.filter_by(branch_id=2, role='staff').count()
        if staff_count < 5:
            print(f"Adding {5 - staff_count} staff members...")
            for i in range(5 - staff_count):
                idx = staff_count + i + 1
                email = f"staff_rd_{idx}@hotel.com"
                if not User.query.filter_by(email=email).first():
                    u = User(
                        full_name=f"RD Staff {idx}",
                        email=email,
                        role='staff',
                        phone=f"900000000{idx}",
                        address="Chennai",
                        branch_id=2,
                        is_active=True
                    )
                    u.set_password("staff123")
                    db.session.add(u)
            db.session.commit()

        # 3. Add Rooms
        room_count = Room.query.filter_by(branch_id=2).count()
        if room_count < 10:
            print(f"Adding {10 - room_count} rooms...")
            room_types = ['Single', 'Double', 'Deluxe', 'Suite']
            image_map = {
                'Single': '/images/single_room.jpg',
                'Double': '/images/double_room.jpg',
                'Deluxe': '/images/deluxe_room.jpg',
                'Suite': '/images/suite_room.jpg'
            }
            for i in range(10 - room_count):
                idx = room_count + i + 1
                rtype = random.choice(room_types)
                price = 8000 + (idx * 500)
                r = Room(
                    room_number=f"RD-{100+idx}",
                    room_type=rtype,
                    price=price,
                    base_price=price,
                    description=f"Luxury {rtype} room at RD Serenity with premium amenities",
                    capacity=2 if rtype != 'Suite' else 3,
                    floor="1" if idx <= 5 else "2",
                    image_url=image_map.get(rtype, '/images/deluxe_room.jpg'),
                    is_available=True,
                    branch_id=2
                )
                db.session.add(r)
            db.session.commit()
            
            # Update branch total_rooms
            branch.total_rooms = Room.query.filter_by(branch_id=2).count()
            db.session.commit()

        # 4. Add some Customer data (generic users for bookings)
        customer = User.query.filter_by(role='customer').first()
        if not customer:
            customer = User(
                full_name="John Doe",
                email="john@example.com",
                role='customer',
                is_active=True
            )
            customer.set_password("customer123")
            db.session.add(customer)
            db.session.commit()

        # 5. Add Bookings and Payments
        booking_count = Booking.query.filter_by(branch_id=2).count()
        if booking_count < 3:
            print(f"Adding {3 - booking_count} sample bookings...")
            rooms = Room.query.filter_by(branch_id=2).all()
            for i in range(3 - booking_count):
                room = random.choice(rooms)
                # Mark room as occupied for some
                if i == 0:
                    room.is_available = False
                
                b_id = f"BK-RD-{random.randint(1000, 9999)}"
                booking = Booking(
                    booking_id=b_id,
                    customer_id=customer.id,
                    room_id=room.id,
                    check_in_date=(datetime.utcnow() - timedelta(days=2)).date(),
                    check_out_date=(datetime.utcnow() + timedelta(days=2)).date(),
                    total_amount=room.price * 4,
                    status='confirmed' if i > 0 else 'checked_in',
                    payment_status='completed',
                    branch_id=2
                )
                db.session.add(booking)
                db.session.flush()

                payment = Payment(
                    booking_id=booking.id,
                    transaction_id=f"TXN-RD-{booking.id}",
                    amount=booking.total_amount,
                    payment_method='Credit Card',
                    payment_status='completed',
                    payment_date=datetime.utcnow(),
                    branch_id=2
                )
                db.session.add(payment)
            db.session.commit()

        print("✓ Successfully seeded RD Serenity Hotel data!")

if __name__ == "__main__":
    seed_rd_serenity()
