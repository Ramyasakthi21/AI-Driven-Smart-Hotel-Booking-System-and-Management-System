import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from datetime import datetime, timedelta
import random
from app.models import db, Booking, Room, PricingHistory

class PricingEngine:
    def __init__(self):
        self.model = RandomForestRegressor(n_estimators=100, random_state=42)
        self.is_trained = False
        
    def _generate_synthetic_history(self):
        """Generates synthetic historical data to seed the model."""
        start_date = datetime.now() - timedelta(days=365)
        data = []
        
        for _ in range(1000):
            days_ago = random.randint(0, 365)
            booking_date = start_date + timedelta(days=days_ago)
            
            # Features
            is_weekend = booking_date.weekday() >= 5
            month = booking_date.month
            
            # Seasonality: Summer (6-8) & Dec (12) are peak
            is_peak_season = month in [6, 7, 8, 12]
            seasonal_factor = 1.2 if is_peak_season else 1.0
            
            # Simulated Occupancy (random but skewed higher in peak)
            occupancy_rate = random.uniform(0.4, 0.9) if is_peak_season else random.uniform(0.1, 0.6)
            
            # Demand Score (higher closer to date)
            lead_time = random.randint(0, 60)
            demand_score = (1 / (lead_time + 1)) * 10 
            
            # Base Price (Randomized to teach model relationship vs base)
            base_price = random.choice([50, 60, 80, 100, 120, 150, 180, 200, 250, 300, 400, 500, 600])
            
            # Target Price Calculation (The Logic we want AI to learn)
            multiplier = 1.0
            if is_weekend: multiplier += 0.15
            if is_peak_season: multiplier += 0.20
            if occupancy_rate > 0.8: multiplier += 0.25
            elif occupancy_rate < 0.3: multiplier -= 0.10
            
            # Add small random noise for realism
            noise = random.uniform(-0.05, 0.05)
            final_price = base_price * (multiplier + noise)
            
            data.append({
                'is_weekend': int(is_weekend),
                'month': month,
                'occupancy_rate': occupancy_rate,
                'lead_time': lead_time,
                'base_price': base_price,
                'final_price': round(final_price, 2)
            })
            
        return pd.DataFrame(data)

    def train_model(self):
        """Train the model using historical (or synthetic) data."""
        # TODO: Fetch real booking history from DB
        # bookings = Booking.query.all()
        # if len(bookings) < 100:
        df = self._generate_synthetic_history()
        # else: ... (implement real fetching logic later)
        
        X = df[['is_weekend', 'month', 'occupancy_rate', 'lead_time', 'base_price']]
        y = df['final_price']
        
        self.model.fit(X, y)
        self.is_trained = True
        return True

    def calculate_price_for_room(self, room):
        """Predicts optimal price for a specific room based on current state."""
        if not self.is_trained:
            self.train_model()
            
        today = datetime.now()
        
        # Calculate current occupancy for this room type/branch
        total_rooms = Room.query.filter_by(branch_id=room.branch_id, room_type=room.room_type).count()
        occupied = Booking.query.join(Room).filter(
            Room.branch_id == room.branch_id,
            Room.room_type == room.room_type,
            Booking.check_in_date <= today.date(),
            Booking.check_out_date > today.date(),
            Booking.status.in_(['confirmed', 'checked_in'])
        ).count()
        
        # Room type occupancy rate
        type_occupancy = occupied / total_rooms if total_rooms > 0 else 0
        
        # Feature vector
        features = pd.DataFrame([{
            'is_weekend': int(today.weekday() >= 5),
            'month': today.month,
            'occupancy_rate': type_occupancy,
            'lead_time': 0, # Immediate pricing update
            'base_price': room.base_price or room.price # Use base_price anchor
        }])
        
        predicted_price = self.model.predict(features)[0]
        return round(predicted_price, 2), type_occupancy

    def update_room_prices(self):
        """Iterates all rooms and updates prices in DB."""
        rooms = Room.query.all()
        updates = []
        
        for room in rooms:
            if not room.base_price:
                 # Initialize base_price if missing
                room.base_price = room.price
                db.session.commit()

            new_price, occupancy = self.calculate_price_for_room(room)
            
            # Only update if significant change (> 2%)
            if abs(new_price - room.price) > (room.price * 0.02):
                old_price = room.price
                room.price = new_price
                
                # Log history
                history = PricingHistory(
                    room_id=room.id,
                    old_price=old_price,
                    new_price=new_price,
                    reason="AI Adjustment: Occupancy {:.1f}%, Seasonality".format(occupancy * 100),
                    occupancy_rate=occupancy,
                    demand_score=0.5 # Placeholder
                )
                db.session.add(history)
                updates.append({
                    'room_number': room.room_number,
                    'old': old_price, 
                    'new': new_price
                })
        
        db.session.commit()
        return updates
