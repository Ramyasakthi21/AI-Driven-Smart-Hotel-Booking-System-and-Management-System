from run import create_app
from app.models import db, Booking, Invoice
from datetime import datetime
import random
import string

app = create_app()

def generate_invoice_number():
    """Generate unique invoice number"""
    timestamp = datetime.now().strftime('%Y%m')
    random_str = ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))
    return f"INV-{timestamp}-{random_str}"

def generate_missing_invoices():
    with app.app_context():
        # Find all completed bookings
        bookings = Booking.query.filter_by(payment_status='completed').all()
        
        print(f"Found {len(bookings)} completed bookings.")
        
        created_count = 0
        
        for booking in bookings:
            # Check if invoice exists
            existing_invoice = Invoice.query.filter_by(booking_id=booking.id).first()
            
            if not existing_invoice:
                print(f"Generating invoice for Booking ID: {booking.booking_id}")
                
                # Calculate amounts
                # Assuming total_amount includes tax, we need to backtrack base amount
                # Formula: Total = Base * 1.12
                # Base = Total / 1.12
                
                total_amount = booking.total_amount
                base_amount = total_amount / 1.12
                tax_amount = total_amount - base_amount
                
                # Use booking created_at as issue date roughly, or now generally?
                # Using now() to ensure issue date is valid, or maybe booking date?
                # Let's use booking creation date for historical accuracy if possible, 
                # but for 'issue_date' traditionally it's when the invoice is created.
                # However, for backfilling, maybe use the payment time or checkout time?
                # Let's use datetime.utcnow() as it's being generated now.
                
                invoice = Invoice(
                    invoice_number=generate_invoice_number(),
                    booking_id=booking.id,
                    customer_id=booking.customer_id,
                    base_amount=round(base_amount, 2),
                    tax_amount=round(tax_amount, 2),
                    total_amount=total_amount,
                    status='paid',
                    issue_date=datetime.utcnow()
                )
                
                db.session.add(invoice)
                created_count += 1
        
        if created_count > 0:
            db.session.commit()
            print(f"Successfully generated {created_count} missing invoices.")
        else:
            print("No missing invoices found.")

if __name__ == "__main__":
    generate_missing_invoices()
