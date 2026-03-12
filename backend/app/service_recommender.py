import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from app.models import db, User, Booking, ExtraService, CustomerServiceHistory, ServiceRecommendation
from datetime import datetime, timedelta
import pickle
import os

class ServiceRecommender:
    def __init__(self):
        self.cluster_model = None
        self.scaler = None
        self.is_trained = False
        self.model_path = os.path.join(os.path.dirname(__file__), '..', 'models', 'service_recommender.pkl')

    def get_user_features(self):
        """Extract user features for clustering"""
        users = User.query.filter_by(role='customer').all()
        user_data = []

        for user in users:
            bookings = Booking.query.filter_by(customer_id=user.id).all()
            if not bookings:
                continue
            
            total_spending = sum(b.total_amount for b in bookings)
            booking_count = len(bookings)
            avg_stay = sum((b.check_out_date - b.check_in_date).days for b in bookings) / booking_count
            
            # Category preferences (Luxury if they spent > 15000 per night avg?)
            avg_nightly = total_spending / sum((b.check_out_date - b.check_in_date).days or 1 for b in bookings)
            
            # Simple feature vector
            user_data.append({
                'user_id': user.id,
                'total_spending': total_spending,
                'booking_count': booking_count,
                'avg_stay': avg_stay,
                'avg_nightly': avg_nightly
            })
        
        return pd.DataFrame(user_data)

    def train(self):
        """Train clustering model"""
        df = self.get_user_features()
        if df.empty or len(df) < 3:
            print("Not enough data to train service recommender")
            return False

        features = ['total_spending', 'booking_count', 'avg_stay', 'avg_nightly']
        X = df[features]

        self.scaler = StandardScaler()
        X_scaled = self.scaler.fit_transform(X)

        # We'll use 4 clusters as requested: Luxury, Business, Budget, Frequent
        self.cluster_model = KMeans(n_clusters=min(4, len(df)), random_state=42)
        df['cluster'] = self.cluster_model.fit_predict(X_scaled)

        # Map clusters to labels (heuristic)
        # Cluster with highest avg_nightly -> Luxury
        # Cluster with highest booking_count -> Frequent
        # Cluster with lowest avg_nightly -> Budget
        # Others -> Business/General
        
        self.is_trained = True
        self.save_model()
        return True

    def save_model(self):
        os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
        with open(self.model_path, 'wb') as f:
            pickle.dump({'model': self.cluster_model, 'scaler': self.scaler}, f)

    def load_model(self):
        if os.path.exists(self.model_path):
            with open(self.model_path, 'rb') as f:
                data = pickle.load(f)
                self.cluster_model = data['model']
                self.scaler = data['scaler']
                self.is_trained = True
                return True
        return False

    def predict_cluster(self, user_id):
        """Predict which cluster a user belongs to"""
        if not self.is_trained and not self.load_model():
            return None

        bookings = Booking.query.filter_by(customer_id=user_id).all()
        if not bookings: return None

        total_spending = sum(b.total_amount for b in bookings)
        booking_count = len(bookings)
        avg_stay = sum((b.check_out_date - b.check_in_date).days for b in bookings) / booking_count
        avg_nightly = total_spending / sum((b.check_out_date - b.check_in_date).days or 1 for b in bookings)

        X = np.array([[total_spending, booking_count, avg_stay, avg_nightly]])
        X_scaled = self.scaler.transform(X)
        return self.cluster_model.predict(X_scaled)[0]

    def get_recommendations(self, user_id, limit=4):
        """Hybrid Recommendation Logic"""
        # 1. Get cluster
        cluster = self.predict_cluster(user_id)
        
        # 2. Get user history
        history = CustomerServiceHistory.query.filter_by(customer_id=user_id).all()
        used_service_ids = [h.service_id for h in history]

        recommendations = []
        
        # 3. Cluster-based recommendations (Knowledge-based fallback)
        # In a real system, we'd look at what other users in this cluster bought.
        # Here we use semi-hardcoded logic for the segments.
        
        all_services = ExtraService.query.filter_by(is_active=True).all()
        
        if cluster is not None:
            # Simple heuristic mapping
            # cluster 0: Luxury, 1: Business, 2: Budget, 3: Frequent
            # We'll just sort services by popularity for now, but in a real ML model 
            # we'd match service categories to clusters.
            
            # Map categories to clusters (Heuristic)
            cluster_preferences = {
                0: ['Spa', 'Upgrade'], # Luxury
                1: ['Restaurant', 'Checkout'], # Business
                2: ['Restaurant', 'Checkout'], # Budget
                3: ['Spa', 'Restaurant', 'Upgrade', 'Checkout'] # Frequent
            }
            
            pref_categories = cluster_preferences.get(cluster % 4, [])
            
            scored_services = []
            for s in all_services:
                score = s.popularity_score
                if s.category in pref_categories:
                    score += 2.0 # Boost preferred categories
                
                # Boost if not used before
                if s.id not in used_service_ids:
                    score += 1.0
                
                scored_services.append((s, score))
            
            scored_services.sort(key=lambda x: x[1], reverse=True)
            
            for s, score in scored_services[:limit]:
                reason = "Based on your travel style ✨"
                if s.category == 'Spa': reason = "Relax & Rejuvenate 💆"
                elif s.category == 'Upgrade': reason = "Experience Premium Comfort 🛏️"
                elif s.category == 'Restaurant': reason = "Delightful Dining 🍽️"
                
                recommendations.append({
                    'service': s.to_dict(),
                    'recommendation_score': score,
                    'reason': reason
                })

        # Fallback if no cluster (new user)
        if not recommendations:
            popular = ExtraService.query.filter_by(is_active=True).order_by(ExtraService.popularity_score.desc()).limit(limit).all()
            for s in popular:
                recommendations.append({
                    'service': s.to_dict(),
                    'recommendation_score': s.popularity_score,
                    'reason': "Guest Favorite! 🔥"
                })

        return recommendations

service_recommender = ServiceRecommender()
