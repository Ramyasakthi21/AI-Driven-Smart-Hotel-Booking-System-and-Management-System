from run import create_app
from app.models import db, ExtraService

def update_service_images():
    app = create_app()
    with app.app_context():
        # Using a very reliable, high-quality Unsplash image for the Spa
        spa_url = "https://images.unsplash.com/photo-1544161515-4ae6ce6ea858?auto=format&fit=crop&w=800&q=80"
        # Alternative high-quality spa image
        alt_spa_url = "https://images.unsplash.com/photo-1540555700478-4be289a5080d?auto=format&fit=crop&w=800&q=80"
        
        # Update Luxury Aroma Spa
        spa = ExtraService.query.filter_by(name="Luxury Aroma Spa").first()
        if spa:
            spa.image_url = spa_url
            print(f"Updated {spa.name} image URL.")
        
        # Update Swedish Massage if it exists
        massage = ExtraService.query.filter_by(name="Swedish Massage").first()
        if massage:
            massage.image_url = "https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=800&q=80"
            print(f"Updated {massage.name} image URL.")

        db.session.commit()

if __name__ == "__main__":
    update_service_images()
