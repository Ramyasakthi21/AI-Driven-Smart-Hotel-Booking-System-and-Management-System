from run import create_app
from app.models import db, Feedback, User, Booking
from app.complaint_analyzer import complaint_analyzer
from datetime import datetime, timedelta
import random

def seed_more():
    app = create_app()
    with app.app_context():
        # Force add these specific demo items
        demo_items = [
            ("I felt unsafe in my room, the lock was broken and I saw a stranger wandering in the corridor.", "Safety", 1),
            ("Someone stole my watch from the bedside table! This is unacceptable theft.", "Security", 1),
            ("The bathroom floor was flooded and nobody answered the emergency call.", "Maintenance", 2),
            ("Found cockroaches in the bed. Extremely dirty and unhygienic stay.", "Cleanliness", 1),
            ("The room service was delayed by 2 hours. Very disappointed.", "Service", 2),
            ("The stay was great! The view from the balcony was amazing.", "General", 5),
            ("Wonderful breakfast buffet and friendly staff.", "Service", 5)
        ]
        
        customers = User.query.filter_by(role='customer').all()
        bookings = Booking.query.all()
        
        for comment, category, rating in demo_items:
            customer = random.choice(customers) if customers else None
            booking = random.choice(bookings) if bookings else None
            
            if not customer: continue
            
            severity, sentiment = complaint_analyzer.analyze(comment)
            if rating <= 2 and severity == 'Low': severity = 'Medium'
                
            f = Feedback(
                customer_id=customer.id,
                booking_id=booking.id if booking else None,
                rating=rating,
                category=category,
                comment=comment,
                severity=severity,
                sentiment_score=sentiment,
                created_at=datetime.utcnow() - timedelta(minutes=random.randint(5, 500))
            )
            db.session.add(f)
        
        db.session.commit()
        print("Demo feedback items seeded successfully.")

if __name__ == "__main__":
    seed_more()
