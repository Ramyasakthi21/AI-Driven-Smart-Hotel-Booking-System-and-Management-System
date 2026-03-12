from run import create_app
from app.models import Booking

app = create_app()
with app.app_context():
    count = Booking.query.count()
    print(f"DATABASE_BOOKING_COUNT:{count}")
