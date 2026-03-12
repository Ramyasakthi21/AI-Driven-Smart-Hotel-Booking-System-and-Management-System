import requests
import json

# Test login endpoint
url = "http://localhost:5000/api/auth/login"
payload = {
    "email": "customer@example.com",
    "password": "password123"
}

print("Testing login endpoint...")
print(f"URL: {url}")
print(f"Payload: {json.dumps(payload, indent=2)}")
print("\n" + "="*50 + "\n")

try:
    response = requests.post(url, json=payload, headers={"Content-Type": "application/json"})
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
except requests.exceptions.ConnectionError:
    print("ERROR: Cannot connect to backend server.")
    print("Please make sure the Flask server is running on http://localhost:5000")
except Exception as e:
    print(f"ERROR: {str(e)}")
