from app.models import db, Room, Booking
from app.services.pricing_engine import PricingEngine
from run import create_app
import pandas as pd

app = create_app()
app.app_context().push()

try:
    print("Initializing Pricing Engine...")
    engine = PricingEngine()
    
    print("Training Model...")
    engine.train_model()
    print("Model Trained Successfully.")
    
    # Check if rooms exist
    rooms = Room.query.all()
    print(f"Found {len(rooms)} rooms.")
    
    if len(rooms) == 0:
        print("No rooms found. Creating a dummy room...")
        room = Room(
            room_number="101", 
            room_type="Single", 
            price=100.0, 
            base_price=100.0, 
            branch_id=1
        )
        db.session.add(room)
        db.session.commit()
        rooms = [room]
        
    print("Running Price Update...")
    updates = engine.update_room_prices()
    
    print(f"Updates: {len(updates)}")
    for u in updates:
        print(f"Room {u['room_number']}: {u['old']} -> {u['new']}")
        
    print("Success!")
    
except Exception as e:
    print(f"Error: {e}")
    import traceback
    traceback.print_exc()
