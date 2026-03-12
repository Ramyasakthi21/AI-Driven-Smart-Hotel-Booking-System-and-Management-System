
import requests
import json
import sys

BASE_URL = "http://localhost:5000/api/auth/login"

def test_login(email, password):
    payload = {
        "email": email,
        "password": password
    }
    headers = {
        "Content-Type": "application/json"
    }
    
    try:
        print(f"Attempting login for {email}...")
        response = requests.post(BASE_URL, json=payload, headers=headers)
        
        print(f"Status Code: {response.status_code}")
        try:
            print("Response JSON:", json.dumps(response.json(), indent=2))
        except:
            print("Response Text:", response.text)
            
        if response.status_code == 200:
            print("Login SUCCESS!")
        else:
            print("Login FAILED.")
            
    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == "__main__":
    email = "admin@hotel.com"
    password = "admin123"
    
    if len(sys.argv) > 2:
        email = sys.argv[1]
        password = sys.argv[2]
        
    test_login(email, password)
