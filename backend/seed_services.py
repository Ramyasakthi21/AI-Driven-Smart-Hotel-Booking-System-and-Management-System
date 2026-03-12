from run import create_app
from app.models import db, ExtraService
import json

def seed_services():
    app = create_app()
    with app.app_context():
        # Create tables
        db.create_all()
        print("Database tables created/verified.")

        # Check if services already exist
        if ExtraService.query.first():
            print("Services already seeded.")
            return

        services = [
            # Spa Services
            {
                "name": "Luxury Aroma Spa",
                "category": "Spa",
                "price": 2500,
                "description": "A relaxing 60-minute aromatherapy session with essential oils.",
                "image_url": "https://images.unsplash.com/photo-1544161515-4ae6ce6ea858?auto=format&fit=crop&w=800&q=80",
                "popularity_score": 4.8
            },
            {
                "name": "Swedish Massage",
                "category": "Spa",
                "price": 1800,
                "description": "Classic Swedish massage for muscle relaxation and stress relief.",
                "image_url": "https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=800&q=80",
                "popularity_score": 4.5
            },
            # Restaurant Packages
            {
                "name": "Candlelight Dinner",
                "category": "Restaurant",
                "price": 3500,
                "description": "A romantic 3-course dinner by the poolside with a bottle of wine.",
                "image_url": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
                "popularity_score": 4.9
            },
            {
                "name": "Family Brunch Buffet",
                "category": "Restaurant",
                "price": 1200,
                "description": "Unlimited Sunday brunch with international cuisines and live music.",
                "image_url": "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80",
                "popularity_score": 4.2
            },
            # Room Upgrades
            {
                "name": "Ocean View Upgrade",
                "category": "Upgrade",
                "price": 1500,
                "description": "Upgrade your room to a clear ocean-facing view.",
                "image_url": "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80",
                "popularity_score": 4.6
            },
            {
                "name": "Executive Suite Upgrade",
                "category": "Upgrade",
                "price": 5000,
                "description": "Experience luxury in our executive suite with premium amenities.",
                "image_url": "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80",
                "popularity_score": 4.3
            },
            # Late Checkout
            {
                "name": "Standard Late Checkout",
                "category": "Checkout",
                "price": 500,
                "description": "Extend your stay until 4:00 PM.",
                "image_url": "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
                "popularity_score": 4.0
            },
            {
                "name": "Premium Late Checkout",
                "category": "Checkout",
                "price": 1000,
                "description": "Extend your stay until 8:00 PM with access to club lounge.",
                "image_url": "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80",
                "popularity_score": 3.5
            }
        ]

        for s in services:
            service = ExtraService(**s)
            db.session.add(service)
        
        db.session.commit()
        print(f"Successfully seeded {len(services)} services.")

if __name__ == "__main__":
    seed_services()
