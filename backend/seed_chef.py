from run import create_app
from app.models import db, MenuItem, KitchenOrder, KitchenOrderItem, InventoryItem
from datetime import datetime, timedelta

app = create_app()

def seed_chef_data():
    with app.app_context():
        print("Seeding Chef data...")
        
        # 1. Seed Menu Items
        menu_items = [
            MenuItem(name='Classic Club Sandwich', description='Triple-decker with chicken, bacon, lettuce, and tomato', price=18.0, category='Main Course'),
            MenuItem(name='Truffle Fries', description='Crispy fries with parmesan and truffle oil', price=12.0, category='Appetizer'),
            MenuItem(name='Wagyu Beef Burger', description='Premium wagyu beef with caramelized onions and cheddar', price=28.0, category='Main Course'),
            MenuItem(name='Caesar Salad', description='Romaine lettuce, croutons, and parmesan with Caesar dressing', price=15.0, category='Appetizer'),
            MenuItem(name='Chocolate Fondant', description='Warm chocolate cake with a melting heart', price=14.0, category='Dessert'),
            MenuItem(name='Iced Latte', description='Premium Arabica beans with cold milk and ice', price=7.5, category='Beverage')
        ]
        
        for item in menu_items:
            if not MenuItem.query.filter_by(name=item.name).first():
                db.session.add(item)
        
        db.session.commit()
        
        # 2. Seed Kitchen Orders
        if not KitchenOrder.query.first():
            order1 = KitchenOrder(order_number='ORD001', room_number='302', status='preparing', total_amount=40.0)
            order2 = KitchenOrder(order_number='ORD002', room_number='105', status='pending', total_amount=28.0)
            
            db.session.add(order1)
            db.session.add(order2)
            db.session.flush()
            
            # Link items to orders
            item1 = KitchenOrderItem(order_id=order1.id, menu_item_id=menu_items[0].id, quantity=1, price_at_order=18.0)
            item2 = KitchenOrderItem(order_id=order1.id, menu_item_id=menu_items[1].id, quantity=1, price_at_order=12.0)
            item3 = KitchenOrderItem(order_id=order2.id, menu_item_id=menu_items[2].id, quantity=1, price_at_order=28.0)
            
            db.session.add_all([item1, item2, item3])
            
        # 3. Seed Inventory
        inventory_items = [
            InventoryItem(name='Wagyu Beef Patties', category='Food', quantity=45, unit='pieces', min_stock_level=10),
            InventoryItem(name='Truffle Oil', category='Food', quantity=2, unit='liters', min_stock_level=1),
            InventoryItem(name='Potatoes', category='Food', quantity=150, unit='kg', min_stock_level=50),
            InventoryItem(name='Bacon', category='Food', quantity=5, unit='kg', min_stock_level=10), # Low stock
            InventoryItem(name='Coffee Beans', category='Beverage', quantity=12, unit='kg', min_stock_level=5)
        ]
        
        for item in inventory_items:
            if not InventoryItem.query.filter_by(name=item.name).first():
                db.session.add(item)
                
        db.session.commit()
        print("Chef data seeded successfully!")

if __name__ == "__main__":
    seed_chef_data()
