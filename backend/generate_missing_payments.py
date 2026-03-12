from run import create_app
from app.models import db, Booking, Payment
from datetime import datetime
import random
import string

app = create_app()

def generate_missing_payments():
    with app.app_context():
        # Find all completed or confirmed bookings
        # Bookings with status 'confirmed', 'checked_in', 'checked_out', 'completed' usually imply payment
        # Also check payment_status='completed'
        
        # We'll target bookings where payment_status is completed, as that's the primary indicator for "My Payments"
        bookings = Booking.query.filter_by(payment_status='completed').all()
        
        print(f"Found {len(bookings)} completed payment bookings.")
        
        created_count = 0
        
        for booking in bookings:
            # Check if payment exists
            existing_payment = Payment.query.filter_by(booking_id=booking.id).first()
            
            if not existing_payment:
                print(f"Generating payment for Booking ID: {booking.booking_id}")
                
                # Create a historical transaction ID
                tx_id = f"HIST-{booking.booking_id}-{datetime.now().strftime('%M%S')}"
                
                payment = Payment(
                    booking_id=booking.id,
                    transaction_id=tx_id,
                    amount=booking.total_amount,
                    payment_method=booking.payment_method or 'Legacy',
                    payment_status='completed',
                    payment_date=booking.created_at or datetime.utcnow(), # Use booking creation time as proxy
                    created_at=booking.created_at or datetime.utcnow()
                )
                
                db.session.add(payment)
                created_count += 1
        
        if created_count > 0:
            db.session.commit()
            print(f"Successfully generated {created_count} missing payments.")
        else:
            print("No missing payments found.")

if __name__ == "__main__":
    generate_missing_payments()
