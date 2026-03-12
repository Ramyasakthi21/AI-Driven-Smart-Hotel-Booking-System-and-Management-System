import requests
import json

print("--- Verifying Rooms API Response ---")

# First login to get token
login_payload = {
    'email': 'admin@hotel.com',
    'password': 'admin123'
}

try:
    auth_response = requests.post('http://localhost:5000/api/auth/login', json=login_payload)
    if auth_response.status_code != 200:
        print(f"Login failed: {auth_response.text}")
        exit(1)
    
    token = auth_response.json()['access_token']
    headers = {'Authorization': f'Bearer {token}'}
    
    # Now fetch rooms
    rooms_response = requests.get('http://localhost:5000/api/admin/rooms', headers=headers)
    print(f"Status Code: {rooms_response.status_code}")
    
    if rooms_response.status_code == 200:
        rooms_data = rooms_response.json()
        print(f"Total Rooms: {rooms_data.get('total', 0)}")
        if rooms_data.get('rooms'):
            first_room = rooms_data['rooms'][0]
            print("\nFirst Room Details:")
            print(json.dumps(first_room, indent=2))
            
            # Verify critical fields for the fix
            has_price = 'price' in first_room
            has_room_type = 'room_type' in first_room
            has_floor = 'floor' in first_room
            
            print(f"\nVerification:")
            print(f"- Has 'price' field: {has_price}")
            print(f"- Has 'room_type' field: {has_room_type}")
            print(f"- Has 'floor' field: {has_floor}")
            
            if has_price and has_room_type and has_floor:
                print("\nSUCCESS: Backend is serving all required fields for the aligned frontend.")
            else:
                print("\nFAILURE: Some required fields are missing.")
    else:
        print(f"Error fetching rooms: {rooms_response.text}")

except Exception as e:
    print(f"Error: {e}")
