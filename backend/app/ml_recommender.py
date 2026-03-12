"""
ML-Based Room Recommendation System
====================================

This module implements a hybrid recommendation engine combining:
1. Collaborative Filtering: User-based similarity
2. Content-Based Filtering: Room feature matching
3. Fallback Strategy: Popular rooms for new users

No external APIs - fully self-contained ML system.
"""

import json
import pickle
import os
from datetime import datetime, timedelta
from collections import defaultdict
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import StandardScaler
from app.models import db, User, Room, Booking, Feedback

# ============================================================================
# CONFIGURATION
# ============================================================================

MODEL_PATH = os.path.join(os.path.dirname(__file__), '..', 'models', 'recommender_model.pkl')
COLLABORATIVE_WEIGHT = 0.6
CONTENT_WEIGHT = 0.4
MIN_BOOKINGS_FOR_PERSONALIZATION = 1  # Minimum bookings to show personalized recommendations

# ============================================================================
# DATA EXTRACTION
# ============================================================================

def extract_booking_data():
    """Extract booking data from database for ML training"""
    bookings = Booking.query.filter(
        Booking.status.in_(['confirmed', 'checked_in', 'checked_out'])
    ).all()
    
    data = []
    for booking in bookings:
        data.append({
            'customer_id': booking.customer_id,
            'room_id': booking.room_id,
            'room_type': booking.room.room_type if booking.room else None,
            'price': booking.total_amount,
            'num_guests': booking.num_guests,
            'booking_date': booking.created_at,
            'rating': None  # Will be filled from feedback
        })
    
    # Add ratings from feedback
    feedbacks = Feedback.query.all()
    feedback_map = {f.booking_id: f.rating for f in feedbacks if f.booking_id}
    
    for item in data:
        booking_id = next((b.id for b in bookings 
                          if b.customer_id == item['customer_id'] 
                          and b.room_id == item['room_id']), None)
        if booking_id in feedback_map:
            item['rating'] = feedback_map[booking_id]
    
    return data

def extract_room_features():
    """Extract room features for content-based filtering"""
    rooms = Room.query.filter_by(is_available=True).all()
    
    features = {}
    for room in rooms:
        # Parse amenities from JSON string
        try:
            amenities = json.loads(room.amenities) if room.amenities else []
        except:
            amenities = []
        
        features[room.id] = {
            'room_type': room.room_type,
            'price': room.price,
            'capacity': room.capacity,
            'amenities': amenities,
            'room_object': room  # Keep reference for later
        }
    
    return features

def extract_customer_preferences(customer_id):
    """Extract customer preferences from booking history"""
    bookings = Booking.query.filter_by(
        customer_id=customer_id
    ).filter(
        Booking.status.in_(['confirmed', 'checked_in', 'checked_out'])
    ).all()
    
    if not bookings:
        return None
    
    preferences = {
        'preferred_room_types': [],
        'avg_price': 0,
        'avg_guests': 0,
        'preferred_amenities': [],
        'booking_count': len(bookings)
    }
    
    total_price = 0
    total_guests = 0
    amenity_counts = defaultdict(int)
    
    for booking in bookings:
        if booking.room:
            preferences['preferred_room_types'].append(booking.room.room_type)
            total_price += booking.total_amount
            total_guests += booking.num_guests
            
            # Count amenity preferences
            try:
                amenities = json.loads(booking.room.amenities) if booking.room.amenities else []
                for amenity in amenities:
                    amenity_counts[amenity] += 1
            except:
                pass
    
    preferences['avg_price'] = total_price / len(bookings)
    preferences['avg_guests'] = total_guests / len(bookings)
    preferences['preferred_amenities'] = [
        amenity for amenity, count in sorted(
            amenity_counts.items(), 
            key=lambda x: x[1], 
            reverse=True
        )[:5]  # Top 5 amenities
    ]
    
    return preferences

# ============================================================================
# COLLABORATIVE FILTERING
# ============================================================================

def build_user_item_matrix(booking_data):
    """Build user-item interaction matrix"""
    # Get unique users and rooms
    users = sorted(set(item['customer_id'] for item in booking_data))
    rooms = sorted(set(item['room_id'] for item in booking_data if item['room_id']))
    
    # Create mapping
    user_to_idx = {user: idx for idx, user in enumerate(users)}
    room_to_idx = {room: idx for idx, room in enumerate(rooms)}
    
    # Initialize matrix
    matrix = np.zeros((len(users), len(rooms)))
    
    # Fill matrix with booking counts and ratings
    for item in booking_data:
        if item['room_id'] in room_to_idx:
            user_idx = user_to_idx[item['customer_id']]
            room_idx = room_to_idx[item['room_id']]
            
            # Score = booking count + rating bonus
            matrix[user_idx, room_idx] += 1
            if item['rating']:
                matrix[user_idx, room_idx] += (item['rating'] / 5.0)  # Normalize rating
    
    return matrix, user_to_idx, room_to_idx, users, rooms

def collaborative_filtering_score(customer_id, room_id, user_item_matrix, user_to_idx, room_to_idx, users):
    """Calculate collaborative filtering score for a room"""
    if customer_id not in user_to_idx or room_id not in room_to_idx:
        return 0.0
    
    user_idx = user_to_idx[customer_id]
    room_idx = room_to_idx[room_id]
    
    # If user already booked this room, return high score
    if user_item_matrix[user_idx, room_idx] > 0:
        return 0.0  # Don't recommend already booked rooms
    
    # Calculate user similarity
    user_vector = user_item_matrix[user_idx].reshape(1, -1)
    similarity_scores = cosine_similarity(user_vector, user_item_matrix)[0]
    
    # Find similar users (excluding self)
    similar_users = []
    for idx, score in enumerate(similarity_scores):
        if idx != user_idx and score > 0.1:  # Threshold for similarity
            similar_users.append((idx, score))
    
    if not similar_users:
        return 0.0
    
    # Weighted average of similar users' ratings for this room
    weighted_sum = 0
    total_weight = 0
    
    for user_idx_similar, similarity in similar_users:
        rating = user_item_matrix[user_idx_similar, room_idx]
        if rating > 0:
            weighted_sum += similarity * rating
            total_weight += similarity
    
    return weighted_sum / total_weight if total_weight > 0 else 0.0

# ============================================================================
# CONTENT-BASED FILTERING
# ============================================================================

def encode_room_features(room_features):
    """Encode room features into numerical vectors"""
    # Get all unique room types and amenities
    all_room_types = set()
    all_amenities = set()
    
    for features in room_features.values():
        all_room_types.add(features['room_type'])
        all_amenities.update(features['amenities'])
    
    room_type_to_idx = {rt: idx for idx, rt in enumerate(sorted(all_room_types))}
    amenity_to_idx = {am: idx for idx, am in enumerate(sorted(all_amenities))}
    
    # Create feature vectors
    feature_vectors = {}
    
    for room_id, features in room_features.items():
        # One-hot encode room type
        room_type_vec = [0] * len(room_type_to_idx)
        if features['room_type'] in room_type_to_idx:
            room_type_vec[room_type_to_idx[features['room_type']]] = 1
        
        # Multi-hot encode amenities
        amenity_vec = [0] * len(amenity_to_idx)
        for amenity in features['amenities']:
            if amenity in amenity_to_idx:
                amenity_vec[amenity_to_idx[amenity]] = 1
        
        # Combine features: [room_type, price, capacity, amenities]
        feature_vectors[room_id] = (
            room_type_vec + 
            [features['price'] / 10000.0] +  # Normalize price
            [features['capacity'] / 10.0] +   # Normalize capacity
            amenity_vec
        )
    
    return feature_vectors, room_type_to_idx, amenity_to_idx

def content_based_score(customer_preferences, room_id, room_features, feature_vectors):
    """Calculate content-based filtering score"""
    if not customer_preferences or room_id not in feature_vectors:
        return 0.0
    
    room_vector = np.array(feature_vectors[room_id])
    
    # Build customer preference vector
    # Prefer rooms similar to previously booked ones
    preferred_types = customer_preferences['preferred_room_types']
    preferred_amenities = customer_preferences['preferred_amenities']
    
    score = 0.0
    
    # Room type match
    if room_features[room_id]['room_type'] in preferred_types:
        score += 0.3
    
    # Price match (within 20% of average)
    price_diff = abs(room_features[room_id]['price'] - customer_preferences['avg_price'])
    if price_diff < customer_preferences['avg_price'] * 0.2:
        score += 0.3
    
    # Amenity match
    room_amenities = set(room_features[room_id]['amenities'])
    preferred_amenities_set = set(preferred_amenities)
    amenity_overlap = len(room_amenities & preferred_amenities_set)
    if preferred_amenities_set:
        score += 0.4 * (amenity_overlap / len(preferred_amenities_set))
    
    return score

# ============================================================================
# HYBRID RECOMMENDATION ENGINE
# ============================================================================

class RoomRecommender:
    """Hybrid recommendation engine"""
    
    def __init__(self):
        self.user_item_matrix = None
        self.user_to_idx = None
        self.room_to_idx = None
        self.users = None
        self.rooms = None
        self.room_features = None
        self.feature_vectors = None
        self.room_type_to_idx = None
        self.amenity_to_idx = None
        self.trained = False
    
    def train(self):
        """Train the recommendation model"""
        print("Training recommendation model...")
        
        # Extract data
        booking_data = extract_booking_data()
        self.room_features = extract_room_features()
        
        if not booking_data:
            print("No booking data available for training")
            return False
        
        # Build collaborative filtering model
        self.user_item_matrix, self.user_to_idx, self.room_to_idx, self.users, self.rooms = \
            build_user_item_matrix(booking_data)
        
        # Build content-based filtering model
        self.feature_vectors, self.room_type_to_idx, self.amenity_to_idx = \
            encode_room_features(self.room_features)
        
        self.trained = True
        print(f"Model trained with {len(self.users)} users and {len(self.rooms)} rooms")
        return True
    
    def get_recommendations(self, customer_id, top_n=5, exclude_booked=True):
        """Get personalized recommendations for a customer"""
        # Check if customer has booking history
        customer_prefs = extract_customer_preferences(customer_id)
        
        if not customer_prefs or customer_prefs['booking_count'] < MIN_BOOKINGS_FOR_PERSONALIZATION:
            # Fallback to popular rooms
            return self.get_popular_rooms(top_n)
        
        if not self.trained:
            self.train()
        
        # Get all available rooms
        available_rooms = Room.query.filter_by(is_available=True).all()
        
        # Calculate scores for each room
        room_scores = []
        
        for room in available_rooms:
            # Skip if customer already booked this room
            if exclude_booked:
                existing_booking = Booking.query.filter_by(
                    customer_id=customer_id,
                    room_id=room.id
                ).first()
                if existing_booking:
                    continue
            
            # Collaborative score
            collab_score = collaborative_filtering_score(
                customer_id, room.id,
                self.user_item_matrix, self.user_to_idx, self.room_to_idx, self.users
            )
            
            # Content-based score
            content_score = content_based_score(
                customer_prefs, room.id, self.room_features, self.feature_vectors
            )
            
            # Hybrid score
            final_score = (COLLABORATIVE_WEIGHT * collab_score) + (CONTENT_WEIGHT * content_score)
            
            room_scores.append({
                'room': room,
                'score': final_score,
                'collab_score': collab_score,
                'content_score': content_score
            })
        
        # Sort by score and return top N
        room_scores.sort(key=lambda x: x['score'], reverse=True)
        return room_scores[:top_n]
    
    def get_popular_rooms(self, top_n=5):
        """Get popular rooms (fallback for new users)"""
        # Count bookings per room
        booking_counts = db.session.query(
            Booking.room_id,
            db.func.count(Booking.id).label('count')
        ).filter(
            Booking.status.in_(['confirmed', 'checked_in', 'checked_out'])
        ).group_by(Booking.room_id).order_by(db.desc('count')).limit(top_n).all()
        
        popular_rooms = []
        for room_id, count in booking_counts:
            room = Room.query.get(room_id)
            if room and room.is_available:
                popular_rooms.append({
                    'room': room,
                    'score': count / 10.0,  # Normalize
                    'collab_score': 0,
                    'content_score': 0,
                    'reason': f'Booked {count} times'
                })
        
        # If not enough popular rooms, add random available rooms
        if len(popular_rooms) < top_n:
            additional_rooms = Room.query.filter_by(is_available=True).limit(top_n - len(popular_rooms)).all()
            for room in additional_rooms:
                if room.id not in [r['room'].id for r in popular_rooms]:
                    popular_rooms.append({
                        'room': room,
                        'score': 0.5,
                        'collab_score': 0,
                        'content_score': 0,
                        'reason': 'Featured room'
                    })
        
        return popular_rooms[:top_n]
    
    def explain_recommendation(self, room_id, customer_id):
        """Generate explanation for why a room was recommended"""
        customer_prefs = extract_customer_preferences(customer_id)
        
        if not customer_prefs:
            return "Popular choice among our guests"
        
        room = Room.query.get(room_id)
        if not room:
            return ""
        
        explanations = []
        
        # Check room type match
        if room.room_type in customer_prefs['preferred_room_types']:
            explanations.append(f"You previously stayed in {room.room_type} rooms")
        
        # Check price match
        price_diff_pct = abs(room.price - customer_prefs['avg_price']) / customer_prefs['avg_price'] * 100
        if price_diff_pct < 20:
            explanations.append("Matches your price range")
        
        # Check amenity match
        try:
            room_amenities = json.loads(room.amenities) if room.amenities else []
            matching_amenities = set(room_amenities) & set(customer_prefs['preferred_amenities'])
            if matching_amenities:
                explanations.append(f"Has {', '.join(list(matching_amenities)[:2])}")
        except:
            pass
        
        return " • ".join(explanations) if explanations else "Recommended for you"
    
    def save_model(self):
        """Save trained model to disk"""
        os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
        
        model_data = {
            'user_item_matrix': self.user_item_matrix,
            'user_to_idx': self.user_to_idx,
            'room_to_idx': self.room_to_idx,
            'users': self.users,
            'rooms': self.rooms,
            'room_features': self.room_features,
            'feature_vectors': self.feature_vectors,
            'room_type_to_idx': self.room_type_to_idx,
            'amenity_to_idx': self.amenity_to_idx,
            'trained': self.trained,
            'trained_at': datetime.now().isoformat()
        }
        
        with open(MODEL_PATH, 'wb') as f:
            pickle.dump(model_data, f)
        
        print(f"Model saved to {MODEL_PATH}")
    
    def load_model(self):
        """Load trained model from disk"""
        if not os.path.exists(MODEL_PATH):
            print("No saved model found, training new model...")
            return self.train()
        
        try:
            with open(MODEL_PATH, 'rb') as f:
                model_data = pickle.load(f)
            
            self.user_item_matrix = model_data['user_item_matrix']
            self.user_to_idx = model_data['user_to_idx']
            self.room_to_idx = model_data['room_to_idx']
            self.users = model_data['users']
            self.rooms = model_data['rooms']
            self.room_features = model_data['room_features']
            self.feature_vectors = model_data['feature_vectors']
            self.room_type_to_idx = model_data['room_type_to_idx']
            self.amenity_to_idx = model_data['amenity_to_idx']
            self.trained = model_data['trained']
            
            print(f"Model loaded from {MODEL_PATH}")
            print(f"Trained at: {model_data.get('trained_at', 'Unknown')}")
            return True
        except Exception as e:
            print(f"Error loading model: {e}")
            print("Training new model...")
            return self.train()

# ============================================================================
# GLOBAL RECOMMENDER INSTANCE
# ============================================================================

recommender = RoomRecommender()
