from run import create_app
from app.models import db, Room

def update_rooms():
    app = create_app()
    with app.app_context():
        rooms = Room.query.all()
        print(f"Found {len(rooms)} rooms.")
        
        # Image mapping based on room type
        image_map = {
            'Single': '/images/single_room.jpg',
            'Double': '/images/double_room.jpg',
            'Deluxe': '/images/deluxe_room.jpg',
            'Suite': '/images/suite_room.jpg',
            'Family': '/images/family_room.jpg'
        }
        
        for room in rooms:
            # Update price: Multiply current price by 100 to get into thousands
            # If price is like 120, making it 12000
            if room.price < 1000:
                old_price = room.price
                room.price = room.price * 100
                # Ensure it's at least 5000
                if room.price < 5000:
                    room.price = 5000 + (room.id * 500) % 5000
                print(f"Updated Room {room.room_number}: Price {old_price} -> {room.price}")
            
            # Update image if missing or not correctly pathed
            if not room.image_url or not room.image_url.startswith('/images/'):
                found_type = False
                for rtype, url in image_map.items():
                    if rtype.lower() in room.room_type.lower():
                        room.image_url = url
                        print(f"Updated Room {room.room_number}: Image assigned for type {rtype}")
                        found_type = True
                        break
                
                if not found_type:
                    # Fallback to deluxe
                    room.image_url = '/images/deluxe_room.jpg'
                    print(f"Updated Room {room.room_number}: Fallback image assigned")

        db.session.commit()
        print("Room updates committed successfully.")

if __name__ == "__main__":
    update_rooms()
