from run import create_app
from app.models import db, Feedback, User, Booking
from app.complaint_analyzer import complaint_analyzer
import random
from datetime import datetime, timedelta

def seed_feedback():
    app = create_app()
    with app.app_context():
        # Check for existing feedback
        if Feedback.query.first():
            print("Feedback already seeded.")
            return

        customers = User.query.filter_by(role='customer').limit(5).all()
        if not customers:
            print("No customers found to seed feedback.")
            return

        sample_feedbacks = [
            # High Priority
            ("I felt unsafe in my room, the lock was broken and I saw a stranger wandering in the corridor.", "Safety", 1),
            ("Someone stole my watch from the bedside table! This is unacceptable theft.", "Security", 1),
            ("The bathroom floor was flooded and nobody answered the emergency call.", "Maintenance", 2),
            ("Found cockroaches in the bed. Extremely dirty and unhygienic stay.", "Cleanliness", 1),
            
            # Medium Priority
            ("The room service was delayed by 2 hours. Very disappointed.", "Service", 2),
            ("The AC was making a loud noise all night, couldn't sleep properly.", "Room", 2),
            ("The buffet food was cold and there were no refills available.", "Service", 3),
            ("Wi-Fi is so slow, it was impossible to work from the room.", "Service", 2),
            
            # Low Priority
            ("The pool area is beautiful, really enjoyed the sunset view.", "General", 5),
            ("Staff was friendly, but maybe add more breakfast options.", "Service", 4),
            ("Great stay overall. The pillows were a bit too soft for my liking.", "Room", 4),
            ("Smooth check-in process, thank you!", "General", 5)
        ]

        # Get some valid bookings if they exist
        bookings = Booking.query.limit(10).all()

        for comment, category, rating in sample_feedbacks:
            customer = random.choice(customers)
            booking = random.choice(bookings) if bookings else None
            
            # AI Analysis
            severity, sentiment = complaint_analyzer.analyze(comment)
            
            # Heuristic boost for low ratings
            if rating <= 2 and severity == 'Low':
                severity = 'Medium'
                
            feedback = Feedback(
                customer_id=customer.id,
                booking_id=booking.id if booking else None,
                rating=rating,
                category=category,
                comment=comment,
                severity=severity,
                sentiment_score=sentiment,
                created_at=datetime.utcnow() - timedelta(days=random.randint(0, 5))
            )
            db.session.add(feedback)
        
        db.session.commit()
        print(f"Successfully seeded {len(sample_feedbacks)} feedback entries with AI analysis.")

if __name__ == "__main__":
    seed_feedback()
