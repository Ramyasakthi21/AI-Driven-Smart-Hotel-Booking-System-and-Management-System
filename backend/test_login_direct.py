import requests
import json

print("--- Testing Admin Login API ---")

payload = {
    'email': 'admin@hotel.com',
    'password': 'admin123'
}

try:
    response = requests.post('http://localhost:5000/api/auth/login', json=payload)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
