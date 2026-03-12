"""
ML Recommender Training Script
================================

Run this script to train the room recommendation model.
Can be scheduled to run periodically (e.g., weekly via cron job).

Usage:
    python train_recommender.py
"""

import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from run import create_app
from app.ml_recommender import recommender

def main():
    """Train and save the recommendation model"""
    print("=" * 60)
    print("ML Room Recommendation System - Training Script")
    print("=" * 60)
    print()
    
    # Create Flask app context
    app = create_app()
    
    with app.app_context():
        # Train the model
        success = recommender.train()
        
        if success:
            # Save the trained model
            recommender.save_model()
            print()
            print("✅ Model training completed successfully!")
            print(f"   Users: {len(recommender.users)}")
            print(f"   Rooms: {len(recommender.rooms)}")
            print(f"   Model saved to: {recommender.MODEL_PATH if hasattr(recommender, 'MODEL_PATH') else 'models/recommender_model.pkl'}")
        else:
            print()
            print("❌ Model training failed!")
            print("   Make sure you have booking data in the database.")
            return 1
    
    print()
    print("=" * 60)
    return 0

if __name__ == '__main__':
    exit(main())
