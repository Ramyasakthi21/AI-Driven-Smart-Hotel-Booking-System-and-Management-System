from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

class Branch(db.Model):
    __tablename__ = 'branches'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), unique=True, nullable=False)
    address = db.Column(db.Text)
    phone = db.Column(db.String(20))
    manager_name = db.Column(db.String(100))
    total_rooms = db.Column(db.Integer, default=0)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'address': self.address,
            'phone': self.phone,
            'manager_name': self.manager_name,
            'total_rooms': self.total_rooms,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() + 'Z'
        }

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    full_name = db.Column(db.String(100), nullable=False)
    phone = db.Column(db.String(20))
    address = db.Column(db.Text)
    role = db.Column(db.String(20), nullable=False)  # admin, customer, staff
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    created_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    staff_number = db.Column(db.Integer, nullable=True) # Logical ID for staff (1, 2, 3...)
    branch_id = db.Column(db.Integer, db.ForeignKey('branches.id'), nullable=True)
    
    # Relationships
    branch = db.relationship('Branch', backref='users')
    bookings = db.relationship('Booking', backref='customer', lazy=True, foreign_keys='Booking.customer_id')
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'full_name': self.full_name,
            'phone': self.phone,
            'address': self.address,
            'role': self.role,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() + 'Z',
            'staff_number': self.staff_number,
            'branch_id': self.branch_id,
            'branch_name': self.branch.name if self.branch else None
        }

class Room(db.Model):
    __tablename__ = 'rooms'
    
    id = db.Column(db.Integer, primary_key=True)
    room_number = db.Column(db.String(10), unique=True, nullable=False)
    room_type = db.Column(db.String(50), nullable=False)  # Single, Double, Suite, Deluxe
    price = db.Column(db.Float, nullable=False)
    description = db.Column(db.Text)
    image_url = db.Column(db.String(255))
    capacity = db.Column(db.Integer, default=2)
    floor = db.Column(db.String(10))
    is_available = db.Column(db.Boolean, default=True)
    amenities = db.Column(db.Text)  # JSON string of amenities
    branch_id = db.Column(db.Integer, db.ForeignKey('branches.id'), nullable=False, default=1)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    base_price = db.Column(db.Float, nullable=True) # Anchor price for dynamic pricing
    
    # Relationships
    branch = db.relationship('Branch', backref='rooms')
    bookings = db.relationship('Booking', backref='room', lazy=True)
    pricing_history = db.relationship('PricingHistory', backref='room', lazy=True, order_by="desc(PricingHistory.timestamp)")
    
    def to_dict(self):
        return {
            'id': self.id,
            'room_number': self.room_number,
            'room_type': self.room_type,
            'price': self.price,
            'base_price': self.base_price if self.base_price else self.price,
            'description': self.description,
            'image_url': self.image_url,
            'capacity': self.capacity,
            'floor': self.floor,
            'is_available': self.is_available,
            'amenities': self.amenities,
            'branch_id': self.branch_id,
            'branch_name': self.branch.name if self.branch else None,
            'created_at': self.created_at.isoformat() + 'Z'
        }

class PricingHistory(db.Model):
    __tablename__ = 'pricing_history'
    
    id = db.Column(db.Integer, primary_key=True)
    room_id = db.Column(db.Integer, db.ForeignKey('rooms.id'), nullable=False)
    old_price = db.Column(db.Float, nullable=False)
    new_price = db.Column(db.Float, nullable=False)
    reason = db.Column(db.String(255))
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    occupancy_rate = db.Column(db.Float) # Snapshot at time of change
    demand_score = db.Column(db.Float) # Snapshot at time of change
    
    def to_dict(self):
        return {
            'id': self.id,
            'room_id': self.room_id,
            'old_price': self.old_price,
            'new_price': self.new_price,
            'reason': self.reason,
            'timestamp': self.timestamp.isoformat() + 'Z',
            'occupancy_rate': self.occupancy_rate,
            'demand_score': self.demand_score
        }

class Booking(db.Model):
    __tablename__ = 'bookings'
    
    id = db.Column(db.Integer, primary_key=True)
    booking_id = db.Column(db.String(20), unique=True, nullable=False)
    customer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    room_id = db.Column(db.Integer, db.ForeignKey('rooms.id'), nullable=False)
    check_in_date = db.Column(db.Date, nullable=False)
    check_out_date = db.Column(db.Date, nullable=False)
    num_guests = db.Column(db.Integer, default=1)
    total_amount = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(20), default='pending')  # pending, confirmed, checked_in, checked_out, cancelled
    payment_status = db.Column(db.String(20), default='pending')  # pending, completed, refunded
    payment_method = db.Column(db.String(50))
    special_requests = db.Column(db.Text)
    travel_type = db.Column(db.String(20), default='Leisure') # Business, Leisure, Luxury, Budget
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    branch_id = db.Column(db.Integer, db.ForeignKey('branches.id'), nullable=False, default=1)
    
    # Relationships
    branch = db.relationship('Branch', backref='bookings')
    payment = db.relationship('Payment', backref='booking', uselist=False, lazy=True)
    invoice = db.relationship('Invoice', backref='booking', uselist=False, lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'booking_id': self.booking_id,
            'customer_id': self.customer_id,
            'customer_name': self.customer.full_name if self.customer else None,
            'room_id': self.room_id,
            'room_number': self.room.room_number if self.room else None,
            'room_type': self.room.room_type if self.room else None,
            'check_in_date': self.check_in_date.isoformat(),
            'check_out_date': self.check_out_date.isoformat(),
            'num_guests': self.num_guests,
            'total_amount': self.total_amount,
            'status': self.status,
            'payment_status': self.payment_status,
            'payment_method': self.payment_method,
            'special_requests': self.special_requests,
            'travel_type': self.travel_type,
            'branch_id': self.branch_id,
            'branch_name': self.branch.name if self.branch else None,
            'created_at': self.created_at.isoformat() + 'Z'
        }

class ExtraService(db.Model):
    __tablename__ = 'extra_services'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(50), nullable=False) # Spa, Restaurant, Upgrade, Checkout
    price = db.Column(db.Float, nullable=False)
    description = db.Column(db.Text)
    image_url = db.Column(db.String(255))
    popularity_score = db.Column(db.Float, default=0.0)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'category': self.category,
            'price': self.price,
            'description': self.description,
            'image_url': self.image_url,
            'popularity_score': self.popularity_score,
            'is_active': self.is_active
        }

class CustomerServiceHistory(db.Model):
    __tablename__ = 'customer_service_history'
    
    id = db.Column(db.Integer, primary_key=True)
    customer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    service_id = db.Column(db.Integer, db.ForeignKey('extra_services.id'), nullable=False)
    booking_id = db.Column(db.Integer, db.ForeignKey('bookings.id'), nullable=True)
    usage_count = db.Column(db.Integer, default=1)
    last_used = db.Column(db.DateTime, default=datetime.utcnow)
    
    customer = db.relationship('User', backref='service_history')
    service = db.relationship('ExtraService')
    
    def to_dict(self):
        return {
            'id': self.id,
            'customer_id': self.customer_id,
            'service_id': self.service_id,
            'service_name': self.service.name,
            'usage_count': self.usage_count,
            'last_used': self.last_used.isoformat() + 'Z'
        }

class ServiceRecommendation(db.Model):
    __tablename__ = 'service_recommendations'
    
    id = db.Column(db.Integer, primary_key=True)
    customer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    service_id = db.Column(db.Integer, db.ForeignKey('extra_services.id'), nullable=False)
    recommendation_score = db.Column(db.Float, nullable=False)
    reason = db.Column(db.String(255))
    generated_at = db.Column(db.DateTime, default=datetime.utcnow)
    expires_at = db.Column(db.DateTime)
    
    customer = db.relationship('User', backref='service_recommendations')
    service = db.relationship('ExtraService')
    
    def to_dict(self):
        return {
            'id': self.id,
            'service': self.service.to_dict(),
            'recommendation_score': self.recommendation_score,
            'reason': self.reason,
            'generated_at': self.generated_at.isoformat() + 'Z'
        }

class Payment(db.Model):
    __tablename__ = 'payments'
    
    id = db.Column(db.Integer, primary_key=True)
    booking_id = db.Column(db.Integer, db.ForeignKey('bookings.id'), nullable=False)
    transaction_id = db.Column(db.String(100), unique=True)
    amount = db.Column(db.Float, nullable=False)
    payment_method = db.Column(db.String(50), nullable=False)
    payment_status = db.Column(db.String(20), default='pending')
    payment_date = db.Column(db.DateTime)
    branch_id = db.Column(db.Integer, db.ForeignKey('branches.id'), nullable=False, default=1)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    branch = db.relationship('Branch', backref='payments')
    
    def to_dict(self):
        return {
            'id': self.id,
            'booking_id': self.booking_id,
            'transaction_id': self.transaction_id,
            'amount': self.amount,
            'payment_method': self.payment_method,
            'payment_status': self.payment_status,
            'payment_date': self.payment_date.isoformat() + 'Z' if self.payment_date else None,
            'created_at': self.created_at.isoformat() + 'Z'
        }

class Invoice(db.Model):
    __tablename__ = 'invoices'
    
    id = db.Column(db.Integer, primary_key=True)
    invoice_number = db.Column(db.String(30), unique=True, nullable=False)
    booking_id = db.Column(db.Integer, db.ForeignKey('bookings.id'), nullable=False)
    customer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    base_amount = db.Column(db.Float, nullable=False)
    tax_amount = db.Column(db.Float, nullable=False)
    total_amount = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(20), default='pending') # pending, paid, cancelled
    issue_date = db.Column(db.DateTime, default=datetime.utcnow)
    
    customer = db.relationship('User', backref='invoices')

    def to_dict(self):
        return {
            'id': self.id,
            'invoice_number': self.invoice_number,
            'booking_id': self.booking_id,
            'booking_ref': self.booking.booking_id if self.booking else None,
            'customer_name': self.customer.full_name if self.customer else None,
            'customer_email': self.customer.email if self.customer else None,
            'base_amount': self.base_amount,
            'tax_amount': self.tax_amount,
            'total_amount': self.total_amount,
            'status': self.status,
            'issue_date': self.issue_date.isoformat() + 'Z',
            'stay_dates': {
                'check_in': self.booking.check_in_date.isoformat(),
                'check_out': self.booking.check_out_date.isoformat()
            } if self.booking else None,
            'room_details': {
                'room_number': self.booking.room.room_number,
                'room_type': self.booking.room.room_type
            } if self.booking and self.booking.room else None
        }

class Feedback(db.Model):
    __tablename__ = 'feedback'
    
    id = db.Column(db.Integer, primary_key=True)
    customer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    booking_id = db.Column(db.Integer, db.ForeignKey('bookings.id'), nullable=True)
    rating = db.Column(db.Integer, nullable=False)  # 1-5
    category = db.Column(db.String(50), nullable=False, default='General')
    comment = db.Column(db.Text)
    severity = db.Column(db.String(20), default='Low') # Low, Medium, High
    sentiment_score = db.Column(db.Float, default=0.0) # -1.0 to 1.0
    status = db.Column(db.String(20), default='pending') # pending, resolved
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    customer = db.relationship('User', backref='feedback', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'customer_id': self.customer_id,
            'customer_name': self.customer.full_name if self.customer else None,
            'booking_id': self.booking_id,
            'rating': self.rating,
            'category': self.category,
            'comment': self.comment,
            'severity': self.severity,
            'sentiment_score': self.sentiment_score,
            'status': self.status,
            'created_at': self.created_at.isoformat() + 'Z'
        }


class StaffRole(db.Model):
    __tablename__ = 'staff_roles'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), unique=True, nullable=False)  # Receptionist, Housekeeping, etc.
    description = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'created_at': self.created_at.isoformat() + 'Z'
        }


class Report(db.Model):
    __tablename__ = 'reports'
    
    id = db.Column(db.Integer, primary_key=True)
    report_type = db.Column(db.String(50), nullable=False)  # booking, payment, customer
    title = db.Column(db.String(200), nullable=False)
    data = db.Column(db.Text)  # JSON data
    generated_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    generated_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'report_type': self.report_type,
            'title': self.title,
            'data': self.data,
            'generated_by': self.generated_by,
            'generated_at': self.generated_at.isoformat() + 'Z'
        }


class Setting(db.Model):
    __tablename__ = 'settings'
    
    id = db.Column(db.Integer, primary_key=True)
    key = db.Column(db.String(100), unique=True, nullable=False)
    value = db.Column(db.Text, nullable=False)
    description = db.Column(db.Text)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    @staticmethod
    def get_setting(key, default=None):
        setting = Setting.query.filter_by(key=key).first()
        return setting.value if setting else default
    
    @staticmethod
    def set_setting(key, value, description=None):
        setting = Setting.query.filter_by(key=key).first()
        if setting:
            setting.value = value
            setting.description = description
        else:
            setting = Setting(key=key, value=value, description=description)
            db.session.add(setting)
        db.session.commit()
        return setting
    
    def to_dict(self):
        return {
            'id': self.id,
            'key': self.key,
            'value': self.value,
            'description': self.description,
            'updated_at': self.updated_at.isoformat() + 'Z' if self.updated_at else None
        }


class Attendance(db.Model):
    __tablename__ = 'attendance'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    check_in = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    check_out = db.Column(db.DateTime)
    status = db.Column(db.String(20), default='present') # present, late, absent
    notes = db.Column(db.Text)
    
    user = db.relationship('User', backref='attendance_records', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'user_name': self.user.full_name if self.user else None,
            'check_in': self.check_in.isoformat() + 'Z' if self.check_in else None,
            'check_out': self.check_out.isoformat() + 'Z' if self.check_out else None,
            'status': self.status,
            'notes': self.notes
        }


class ShiftSwapRequest(db.Model):
    __tablename__ = 'shift_swap_requests'
    
    id = db.Column(db.Integer, primary_key=True)
    staff_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    shift_date = db.Column(db.String(20), nullable=False)
    shift_details = db.Column(db.String(100), nullable=False)
    reason = db.Column(db.Text)
    status = db.Column(db.String(20), default='pending') # pending, approved, rejected
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    staff = db.relationship('User', backref='shift_requests', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'staff_id': self.staff_id,
            'staff_name': self.staff.full_name,
            'shift_date': self.shift_date,
            'shift_details': self.shift_details,
            'reason': self.reason,
            'status': self.status,
            'created_at': self.created_at.isoformat() + 'Z'
        }

class MenuItem(db.Model):
    __tablename__ = 'menu_items'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    price = db.Column(db.Float, nullable=False)
    category = db.Column(db.String(50)) # Appetizer, Main Course, Dessert, Beverage
    is_available = db.Column(db.Boolean, default=True)
    image_url = db.Column(db.String(255))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'price': self.price,
            'category': self.category,
            'is_available': self.is_available,
            'image_url': self.image_url
        }

class KitchenOrder(db.Model):
    __tablename__ = 'kitchen_orders'
    
    id = db.Column(db.Integer, primary_key=True)
    order_number = db.Column(db.String(20), unique=True, nullable=False)
    room_number = db.Column(db.String(20)) # For room service
    status = db.Column(db.String(20), default='pending') # pending, preparing, ready, delivered, cancelled
    total_amount = db.Column(db.Float, default=0.0)
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    branch_id = db.Column(db.Integer, db.ForeignKey('branches.id'), nullable=False, default=1)
    
    branch = db.relationship('Branch', backref='kitchen_orders')
    
    items = db.relationship('KitchenOrderItem', backref='order', lazy=True, cascade="all, delete-orphan")
    
    def to_dict(self):
        return {
            'id': self.id,
            'order_number': self.order_number,
            'room_number': self.room_number,
            'status': self.status,
            'total_amount': self.total_amount,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() + 'Z',
            'items': [item.to_dict() for item in self.items]
        }

class KitchenOrderItem(db.Model):
    __tablename__ = 'kitchen_order_items'
    
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('kitchen_orders.id'), nullable=False)
    menu_item_id = db.Column(db.Integer, db.ForeignKey('menu_items.id'), nullable=False)
    quantity = db.Column(db.Integer, default=1)
    price_at_order = db.Column(db.Float, nullable=False)
    
    menu_item = db.relationship('MenuItem')
    
    def to_dict(self):
        return {
            'id': self.id,
            'menu_item_id': self.menu_item_id,
            'menu_item_name': self.menu_item.name if self.menu_item else "Unknown",
            'quantity': self.quantity,
            'price': self.price_at_order
        }

class InventoryItem(db.Model):
    __tablename__ = 'inventory_items'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(50)) # Food, Beverage, Cleaning, Linens, etc.
    quantity = db.Column(db.Integer, default=0)
    unit = db.Column(db.String(20)) # kg, liters, pieces, boxes
    min_stock_level = db.Column(db.Integer, default=10)
    last_restocked = db.Column(db.DateTime)
    branch_id = db.Column(db.Integer, db.ForeignKey('branches.id'), nullable=False, default=1)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    branch = db.relationship('Branch', backref='inventory_items')
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'category': self.category,
            'quantity': self.quantity,
            'unit': self.unit,
            'min_stock_level': self.min_stock_level,
            'last_restocked': self.last_restocked.isoformat() + 'Z' if self.last_restocked else None,
            'is_low_stock': self.quantity <= self.min_stock_level
        }

class StaffPerformance(db.Model):
    __tablename__ = 'staff_performance'
    
    id = db.Column(db.Integer, primary_key=True)
    staff_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    attendance_score = db.Column(db.Float, default=0.0)
    tasks_completed = db.Column(db.Integer, default=0)
    avg_response_time = db.Column(db.Float, default=0.0) # In minutes
    efficiency_rating = db.Column(db.Float, default=0.0) # 0-5
    productivity_score = db.Column(db.Float, default=0.0) # 0-100 (AI Predicted)
    performance_level = db.Column(db.String(20)) # Excellent, Good, Average, Needs Improvement
    last_updated = db.Column(db.DateTime, default=datetime.utcnow)
    
    staff = db.relationship('User', backref='performance_metrics')
    
    def to_dict(self):
        return {
            'id': self.id,
            'staff_id': self.staff_id,
            'staff_name': self.staff.full_name if self.staff else "Unknown",
            'branch_name': self.staff.branch.name if self.staff and self.staff.branch else "Main Branch",
            'attendance_score': self.attendance_score,
            'tasks_completed': self.tasks_completed,
            'avg_response_time': self.avg_response_time,
            'efficiency_rating': self.efficiency_rating,
            'productivity_score': self.productivity_score,
            'performance_level': self.performance_level,
            'last_updated': self.last_updated.isoformat() + 'Z'
        }
