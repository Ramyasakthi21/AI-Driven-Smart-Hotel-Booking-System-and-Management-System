import requests
import json

print("--- Testing Room Management Endpoints ---\n")

# Test 1: Get all rooms
print("1. GET /api/admin/rooms (should work)")
try:
    response = requests.get('http://localhost:5000/api/admin/rooms')
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        rooms = data.get('rooms', [])
        print(f"Rooms found: {len(rooms)}")
        if rooms:
            print("\nFirst room details:")
            first_room = rooms[0]
            print(f"  ID: {first_room.get('id')}")
            print(f"  Room Number: {first_room.get('room_number')}")
            print(f"  Type: {first_room.get('room_type')}")
            
            # Test 2: Get specific room details
            room_id = first_room.get('id')
            print(f"\n2. GET /api/admin/rooms/{room_id} (this is failing)")
            detail_response = requests.get(f'http://localhost:5000/api/admin/rooms/{room_id}')
            print(f"Status: {detail_response.status_code}")
            print(f"Response: {detail_response.text}")
    else:
        print(f"Error: {response.text}")
except Exception as e:
    print(f"ERROR: {e}")
