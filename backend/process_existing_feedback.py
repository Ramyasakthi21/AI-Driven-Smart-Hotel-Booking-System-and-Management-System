from run import create_app
from app.models import db, Feedback
from app.complaint_analyzer import complaint_analyzer

def process_existing():
    app = create_app()
    with app.app_context():
        feedbacks = Feedback.query.all()
        count = 0
        for f in feedbacks:
            severity, sentiment = complaint_analyzer.analyze(f.comment)
            # Boost for low ratings
            if f.rating <= 2 and severity == 'Low':
                severity = 'Medium'
            
            f.severity = severity
            f.sentiment_score = sentiment
            count += 1
        
        db.session.commit()
        print(f"Processed {count} existing feedback entries with AI analyzer.")

if __name__ == "__main__":
    process_existing()
