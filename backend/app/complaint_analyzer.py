import os
import pickle
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

class ComplaintAnalyzer:
    def __init__(self):
        self.model_path = os.path.join(os.path.dirname(__file__), '..', 'models', 'complaint_analyzer.pkl')
        self.pipeline = None
        self.is_trained = False
        
        # Urgent keywords for heuristic boost
        self.urgent_keywords = [
            'unsafe', 'emergency', 'dirty', 'theft', 'harassment', 
            'broken', 'injury', 'accident', 'blood', 'crime',
            'police', 'stolen', 'threat', 'danger', 'cockroach', 'rat'
        ]

    def train_initial(self):
        """Train with a small heuristic dataset for cold start"""
        X = [
            # High Priority
            "I felt unsafe in my room, the lock was broken.",
            "Someone stole my wallet from the room while I was at the pool!",
            "There was an emergency leak and nobody came to help.",
            "I was harassed by one of the staff members in the hallway.",
            "The room was extremely dirty and there were cockroaches everywhere.",
            "I had an accident in the bathroom because of the slippery floor.",
            "My room was broken into!",
            
            # Medium Priority
            "The service was very slow, I waited an hour for water.",
            "The AC is not working and it's very hot.",
            "Room was not ready when I checked in.",
            "The food was cold when it arrived.",
            "Shower pressure is very low.",
            "Wi-Fi connection is terrible and keeps dropping.",
            
            # Low Priority
            "The stay was good, but maybe add more vegan options to the menu.",
            "I liked the pool area, very relaxing.",
            "It would be nice to have a gym on site.",
            "Great stay, thank you!",
            "Small feedback: the pillows are a bit too soft.",
            "The breakfast variety could be better."
        ]
        
        # 0: Low, 1: Medium, 2: High
        y = [2, 2, 2, 2, 2, 2, 2,  1, 1, 1, 1, 1, 1,  0, 0, 0, 0, 0, 0]
        
        self.pipeline = Pipeline([
            ('tfidf', TfidfVectorizer(stop_words='english')),
            ('nb', MultinomialNB())
        ])
        
        self.pipeline.fit(X, y)
        self.is_trained = True
        self.save_model()
        print("Complaint Analyzer model trained successfully.")

    def save_model(self):
        os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
        with open(self.model_path, 'wb') as f:
            pickle.dump(self.pipeline, f)

    def load_model(self):
        if os.path.exists(self.model_path):
            with open(self.model_path, 'rb') as f:
                self.pipeline = pickle.load(f)
                self.is_trained = True
                return True
        return False

    def analyze(self, text):
        """Analyze text and return (severity, score)"""
        if not self.is_trained and not self.load_model():
            self.train_initial()
            
        if not text or len(text.strip()) < 3:
            return "Low", 0.0

        # Heuristic override for urgent keywords
        text_lower = text.lower()
        has_urgent = any(word in text_lower for word in self.urgent_keywords)
        
        # ML Prediction
        probs = self.pipeline.predict_proba([text])[0]
        pred_idx = np.argmax(probs)
        
        # Mapping
        severity_map = {0: "Low", 1: "Medium", 2: "High"}
        severity = severity_map[pred_idx]
        
        # If urgent keyword found, boost to High if it was Medium, or stay High
        if has_urgent and severity != "High":
             severity = "High"
             
        # Sentiment score approximation (using probability of Low vs High)
        # Higher score = more positive? Let's make it -1 to 1 (negative to positive)
        # score = prob(Low) - prob(High)
        sentiment_score = probs[0] - probs[2]
        
        return severity, float(sentiment_score)

complaint_analyzer = ComplaintAnalyzer()
