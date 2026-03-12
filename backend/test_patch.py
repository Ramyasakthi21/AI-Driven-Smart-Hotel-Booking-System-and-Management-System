import requests
import json

BASE_URL = "http://localhost:5000/api"

def test_patch_order():
    # Try different password formats based on my known logic
    passwords_to_try = ["david@17", "David@17", "david@002", "David@002"]
    
    token = None
    for pwd in passwords_to_try:
        login_data = {"email": "david@hotel.com", "password": pwd}
        print(f"Trying login for {login_data['email']} with password {pwd}...")
        login_res = requests.post(f"{BASE_URL}/auth/login", json=login_data)
        if login_res.status_code == 200:
            token = login_res.json().get('access_token')
            print("Login successful!")
            break
            
    if not token:
        print("All login attempts failed.")
        # Try Priya as a fallback
        login_data = {"email": "priya@hotel.com", "password": "Priya@22"}
        print(f"Trying login for Priya...")
        login_res = requests.post(f"{BASE_URL}/auth/login", json=login_data)
        if login_res.status_code == 200:
            token = login_res.json().get('access_token')
            print("Login for Priya successful!")
        else:
            return

    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    
    # 2. Try to PATCH order 1
    order_id = 1
    status_data = {"status": "preparing"}
    
    print(f"Attempting to PATCH order {order_id} to 'preparing'...")
    try:
        patch_res = requests.patch(
            f"{BASE_URL}/staff/kitchen/orders/{order_id}/status", 
            json=status_data, 
            headers=headers
        )
        print(f"Status Code: {patch_res.status_code}")
        print(f"Response: {patch_res.text}")
    except Exception as e:
        print(f"Request failed: {str(e)}")

if __name__ == "__main__":
    test_patch_order()
