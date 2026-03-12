from run import create_app
from app.models import db, Room

app = create_app()

with app.app_context():
    print("--- Re-creating Rooms Table ---")
    try:
        # Drop and create the Room table specifically to handle schema changes
        Room.__table__.drop(db.engine, checkfirst=True)
        Room.__table__.create(db.engine)
        print("Successfully re-created rooms table.")
    except Exception as e:
        print(f"Error re-creating rooms table: {e}")
        # If dropping fails, try just deleting contents
        db.session.query(Room).delete()
        db.session.commit()
    
    print("\n--- Seeding 5 New Rooms ---")
    print(f"{'ID':<5} {'Room #':<10} {'Type':<15} {'Price':<10} {'Status'}")
    print("-" * 70)
    
    rooms_data = [
        {
            'room_number': '101',
            'room_type': 'Single',
            'price': 89.99,
            'description': 'Elegant single room with modern minimalist design, city view window, and warm ambient lighting',
            'capacity': 1,
            'floor': '1',
            'amenities': 'WiFi, TV, AC, Mini-fridge, Work desk',
            'image_url': '/images/single_room.jpg',
            'is_available': True
        },
        {
            'room_number': '102',
            'room_type': 'Double',
            'price': 129.99,
            'description': 'Luxurious double room with two elegant beds, modern furniture, and large windows',
            'capacity': 2,
            'floor': '1',
            'amenities': 'WiFi, TV, AC, Mini-bar, Coffee maker',
            'image_url': '/images/double_room.jpg',
            'is_available': True
        },
        {
            'room_number': '201',
            'room_type': 'Deluxe',
            'price': 199.99,
            'description': 'Deluxe room with king size bed, elegant chandelier, balcony with stunning city view',
            'capacity': 2,
            'floor': '2',
            'amenities': 'WiFi, TV, AC, Mini-bar, Balcony, Premium bedding',
            'image_url': '/images/deluxe_room.jpg',
            'is_available': True
        },
        {
            'room_number': '301',
            'room_type': 'Suite',
            'price': 349.99,
            'description': 'Presidential suite with living area, luxury sofa, grand bed, floor-to-ceiling windows and premium decor',
            'capacity': 3,
            'floor': '3',
            'amenities': 'WiFi, TV, AC, Mini-bar, Living area, Premium furniture, Gold accents',
            'image_url': '/images/suite_room.jpg',
            'is_available': True
        },
        {
            'room_number': '202',
            'room_type': 'Family',
            'price': 179.99,
            'description': 'Spacious family room with multiple beds, cozy atmosphere, children-friendly design',
            'capacity': 4,
            'floor': '2',
            'amenities': 'WiFi, TV, AC, Mini-fridge, Children play area, Extra beds',
            'image_url': '/images/family_room.jpg',
            'is_available': True
        }
    ]
    
    for room_data in rooms_data:
        room = Room(
            room_number=room_data['room_number'],
            room_type=room_data['room_type'],
            price=room_data['price'],
            description=room_data['description'],
            capacity=room_data['capacity'],
            floor=room_data['floor'],
            amenities=room_data['amenities'],
            image_url=room_data['image_url'],
            is_available=room_data['is_available']
        )
        db.session.add(room)
        db.session.flush()
        
        status = "Available" if room.is_available else "Unavailable"
        print(f"{room.id:<5} {room.room_number:<10} {room.room_type:<15} ${room.price:<9.2f} {status}")
    
    db.session.commit()
    print("\n✓ Successfully seeded 5 rooms!")
