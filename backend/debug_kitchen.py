import requests
import json

BASE_URL = "http://localhost:5000/api"

def test_kitchen_api():
    # 1. Login to get token (using David as per previous context)
    login_data = {
        "email": "david@rdserenity.com", # Assuming standard email format used in seed
        "password": "david@002" # Assuming ID 002 based on typical seeding order
    }
    
    # Try common David emails if above fails
    emails_to_try = [
        "david@rdserenity.com",
        "david@hotel.com",
        "staff1@hotel.com" # Fallback
    ]
    
    token = None
    for email in emails_to_try:
        try:
            print(f"Trying login for {email}...")
            # We need to find the correct password. Since I fixed staff creation to use firstname@ID
            # I should check the staff list first or try to guess.
            # But wait, I have direct DB access. Let's just use a script to check the DB first.
            pass
        except:
            continue

    print("Checking database directly instead of API login first...")

if __name__ == "__main__":
    # Let's use a simpler script to check the DB records
    from run import create_app
    from app.models import db, KitchenOrder, MenuItem, InventoryItem
    
    app = create_app()
    with app.app_context():
        print("--- Database Check ---")
        orders = KitchenOrder.query.all()
        print(f"Kitchen Orders count: {len(orders)}")
        for o in orders:
            print(f"Order: {o.order_number}, Status: {o.status}, Items: {len(o.items)}")
            
        menu = MenuItem.query.all()
        print(f"Menu Items count: {len(menu)}")
        
        inventory = InventoryItem.query.all()
        print(f"Inventory Items count: {len(inventory)}")
        
        from app.models import User
        chef = User.query.filter_by(role='Chef').first()
        if chef:
            print(f"Found Chef: {chef.full_name}, Email: {chef.email}, ID: {chef.id}")
        else:
            print("No Chef found in DB")
