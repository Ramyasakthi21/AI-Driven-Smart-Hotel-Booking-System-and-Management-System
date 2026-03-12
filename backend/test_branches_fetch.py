import requests

try:
    print("Fetching branches from http://localhost:5000/api/admin/branches")
    # Note: Using a test token or disabling auth temporarily if endpoints are protected would be needed.
    # But for now, let's see if we get 401 (Unauthorized) which implies server is reachable,
    # or ConnectionError which implies server down.
    
    response = requests.get('http://localhost:5000/api/admin/branches', timeout=5)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")

except Exception as e:
    print(f"Error fetching branches: {e}")
