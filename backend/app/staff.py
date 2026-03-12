from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, User, Booking, Room, Attendance, MenuItem, KitchenOrder, InventoryItem, ShiftSwapRequest
from datetime import datetime
from functools import wraps

staff_bp = Blueprint('staff', __name__)

# Role-Based Permissions Matrix
ROLE_PERMISSIONS = {
    'Receptionist': {
        'modules': ['Check-in', 'Booking Overview', 'Guest Requests', 'Room Availability'],
        'widgets': ['Today\'s Check-ins', 'Available Rooms', 'Pending Requests'],
        'theme_accent': 'var(--gold-primary)'
    },
    'Manager': {
        'modules': ['Property Performance', 'Attendance Overview', 'Revenue Summary', 'Reports', 'Shift Requests'],
        'widgets': ['Revenue (Today)', 'Staff Present', 'Occupancy Rate'],
        'theme_accent': 'var(--gold-accent)'
    },
    'Bellhop': {
        'modules': ['Luggage Tasks', 'Guest Deliveries'],
        'widgets': ['My Tasks', 'Urgent Deliveries'],
        'theme_accent': 'var(--gold-secondary)'
    },
    'Housekeeping': {
        'modules': ['Cleaning Status', 'Cleaning Schedule', 'Maintenance Report'],
        'widgets': ['Rooms to Clean', 'Urgent Maintenance'],
        'theme_accent': 'var(--status-success)'
    },
    'Concierge': {
        'modules': ['Guest Requests', 'Local Bookings', 'VIP Handling'],
        'widgets': ['Pending Services', 'VIP Arrivals'],
        'theme_accent': 'var(--gold-primary)'
    },
    'Maintenance': {
        'modules': ['Tickets', 'Asset Issues'],
        'widgets': ['Open Tickets', 'Priority Tasks'],
        'theme_accent': 'var(--status-error)'
    },
    'Front Desk': {
        'modules': ['Guest Queue', 'Room Assignment', 'Walk-ins', 'Payments'],
        'widgets': ['Queue Length', 'Unassigned Bookings'],
        'theme_accent': 'var(--gold-primary)'
    },
    'Chef': {
        'modules': ['Kitchen Orders', 'Inventory', 'Menu Management'],
        'widgets': ['Active Orders', 'Low Stock Items'],
        'theme_accent': 'var(--status-error)'
    }
}

def staff_required(fn):
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        # Allow any role that is not 'customer'
        if not user or user.role == 'customer':
            return jsonify({'error': 'Staff access required'}), 403
        return fn(*args, **kwargs)
    return wrapper

@staff_bp.route('/dashboard', methods=['GET'])
@staff_required
def get_staff_dashboard():
    """Get dynamic dashboard content based on role"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        role_config = ROLE_PERMISSIONS.get(user.role, {
            'modules': ['Attendance', 'Profile', 'Tasks'],
            'widgets': [],
            'theme_accent': 'var(--gold-primary)'
        })
        
        # Add shared modules for everyone
        shared_modules = ['Attendance', 'Profile', 'Notifications', 'Shift Schedule', 'Tasks']
        role_config['modules'] = list(set(role_config['modules'] + shared_modules))
        
        return jsonify({
            'user': user.to_dict(),
            'role_config': role_config,
            'server_time': datetime.utcnow().isoformat(),
            'stats': {
                'notifications_count': 3,
                'tasks_pending': 5
            }
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/attendance/status', methods=['GET'])
@staff_required
def get_attendance_status():
    """Get current user's attendance status for today"""
    try:
        user_id = get_jwt_identity()
        today = datetime.utcnow().date()
        
        attendance = Attendance.query.filter(
            Attendance.user_id == user_id,
            db.func.date(Attendance.check_in) == today
        ).order_by(Attendance.check_in.desc()).first()
        
        return jsonify({
            'is_checked_in': attendance is not None and attendance.check_out is None,
            'current_session': attendance.to_dict() if attendance else None
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/attendance/check-in', methods=['POST'])
@staff_required
def attendance_check_in():
    """Clock in for work"""
    try:
        user_id = get_jwt_identity()
        today = datetime.utcnow().date()
        
        existing = Attendance.query.filter(
            Attendance.user_id == user_id,
            db.func.date(Attendance.check_in) == today,
            Attendance.check_out == None
        ).first()
        
        if existing:
            return jsonify({'error': 'Already checked in'}), 400
            
        attendance = Attendance(user_id=user_id, status='present')
        db.session.add(attendance)
        db.session.commit()
        
        return jsonify({
            'message': 'Checked in successfully',
            'attendance': attendance.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/attendance/check-out', methods=['POST'])
@staff_required
def attendance_check_out():
    """Clock out from work"""
    try:
        user_id = get_jwt_identity()
        attendance = Attendance.query.filter(
            Attendance.user_id == user_id,
            Attendance.check_out == None
        ).order_by(Attendance.check_in.desc()).first()
        
        if not attendance:
            return jsonify({'error': 'Not checked in'}), 400
            
        attendance.check_out = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'message': 'Checked out successfully',
            'attendance': attendance.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/attendance/all', methods=['GET'])
@staff_required
def get_all_attendance():
    """Get all staff attendance records (Manager only)"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if user.role != 'Manager' and user.role != 'admin':
            return jsonify({'error': 'Manager access required'}), 403
            
        records = Attendance.query.order_by(Attendance.check_in.desc()).all()
        return jsonify({
            'attendance': [record.to_dict() for record in records]
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@staff_bp.route('/shift-swap', methods=['POST'])
@staff_required
def request_shift_swap():
    """Submit a shift swap request"""
    try:
        data = request.get_json()
        user_id = get_jwt_identity()
        
        new_request = ShiftSwapRequest(
            staff_id=user_id,
            shift_date=data.get('shift_date'),
            shift_details=data.get('shift_details'),
            reason=data.get('reason', 'None provided')
        )
        
        db.session.add(new_request)
        db.session.commit()
        
        return jsonify({'message': 'Shift swap request submitted successfully'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@staff_bp.route('/shift-swap/all', methods=['GET'])
@staff_required
def get_all_shift_requests():
    """Get all shift swap requests (Manager only)"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if user.role != 'Manager' and user.role != 'admin':
            return jsonify({'error': 'Manager access required'}), 403
            
        requests = ShiftSwapRequest.query.order_by(ShiftSwapRequest.created_at.desc()).all()
        return jsonify({
            'requests': [req.to_dict() for req in requests]
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@staff_bp.route('/shift-swap/<int:request_id>/status', methods=['PATCH'])
@staff_required
def update_shift_request_status(request_id):
    """Approve or reject a shift swap request (Manager only)"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if user.role != 'Manager' and user.role != 'admin':
            return jsonify({'error': 'Manager access required'}), 403
            
        data = request.get_json()
        status = data.get('status')
        
        if status not in ['approved', 'rejected']:
            return jsonify({'error': 'Invalid status'}), 400
            
        shift_request = ShiftSwapRequest.query.get(request_id)
        if not shift_request:
            return jsonify({'error': 'Request not found'}), 404
            
        shift_request.status = status
        db.session.commit()
        
        return jsonify({
            'message': f'Shift request {status} successfully',
            'request': shift_request.to_dict()
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/bookings', methods=['GET'])
@staff_required
def get_bookings():
    """Get all bookings for staff"""
    try:
        status = request.args.get('status')
        
        query = Booking.query
        
        if status:
            query = query.filter_by(status=status)
        
        bookings = query.order_by(Booking.created_at.desc()).all()
        
        return jsonify({
            'bookings': [booking.to_dict() for booking in bookings]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/bookings/walk-in', methods=['POST'])
@staff_required
def create_walk_in_booking():
    """Create a walk-in booking"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['customer_name', 'customer_email', 'room_id', 'check_in_date', 'check_out_date']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Check if room exists and is available
        room = Room.query.get(data['room_id'])
        if not room or not room.is_available:
            return jsonify({'error': 'Room not available'}), 400
        
        # Parse dates
        check_in = datetime.strptime(data['check_in_date'], '%Y-%m-%d').date()
        check_out = datetime.strptime(data['check_out_date'], '%Y-%m-%d').date()
        
        if check_in >= check_out:
            return jsonify({'error': 'Check-out date must be after check-in date'}), 400
        
        # Calculate total amount
        num_days = (check_out - check_in).days
        total_amount = room.price * num_days
        
        # Generate booking ID
        import random
        import string
        timestamp = datetime.now().strftime('%Y%m%d')
        random_str = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
        booking_id = f"WI{timestamp}{random_str}"
        
        # Create or find customer
        customer = User.query.filter_by(email=data['customer_email']).first()
        if not customer:
            # Create new customer
            customer = User(
                email=data['customer_email'],
                full_name=data['customer_name'],
                phone=data.get('customer_phone', ''),
                role='customer'
            )
            customer.set_password('temp123')  # Temporary password
            db.session.add(customer)
            db.session.flush()
        
        # Create booking
        booking = Booking(
            booking_id=booking_id,
            customer_id=customer.id,
            room_id=data['room_id'],
            check_in_date=check_in,
            check_out_date=check_out,
            num_guests=data.get('num_guests', 1),
            total_amount=total_amount,
            status='confirmed',
            payment_status='completed',
            payment_method=data.get('payment_method', 'cash')
        )
        
        db.session.add(booking)
        db.session.commit()
        
        return jsonify({
            'message': 'Walk-in booking created successfully',
            'booking': booking.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/bookings/<int:booking_id>', methods=['GET'])
@staff_required
def get_booking_details(booking_id):
    """Get booking details"""
    try:
        booking = Booking.query.get(booking_id)
        
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        return jsonify({'booking': booking.to_dict()}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/bookings/<int:booking_id>/checkin', methods=['PUT'])
@staff_required
def checkin_booking(booking_id):
    """Check-in a booking"""
    try:
        booking = Booking.query.get(booking_id)
        
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        if booking.status != 'confirmed':
            return jsonify({'error': 'Only confirmed bookings can be checked in'}), 400
        
        if booking.check_in_date > datetime.now().date():
            return jsonify({'error': 'Check-in date has not arrived yet'}), 400
        
        booking.status = 'checked_in'
        db.session.commit()
        
        return jsonify({
            'message': 'Check-in successful',
            'booking': booking.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/bookings/<int:booking_id>/checkout', methods=['PUT'])
@staff_required
def checkout_booking(booking_id):
    """Check-out a booking"""
    try:
        booking = Booking.query.get(booking_id)
        
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        if booking.status != 'checked_in':
            return jsonify({'error': 'Only checked-in bookings can be checked out'}), 400
        
        booking.status = 'checked_out'
        db.session.commit()
        
        return jsonify({
            'message': 'Check-out successful',
            'booking': booking.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/bookings/<int:booking_id>/assign-room', methods=['PUT'])
@staff_required
def assign_room(booking_id):
    """Assign a room to a booking"""
    try:
        booking = Booking.query.get(booking_id)
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
            
        data = request.get_json()
        room_id = data.get('room_id')
        
        if not room_id:
            return jsonify({'error': 'Room ID is required'}), 400
            
        room = Room.query.get(room_id)
        if not room:
            return jsonify({'error': 'Room not found'}), 404
            
        booking.room_id = room_id
        db.session.commit()
        
        return jsonify({
            'message': 'Room assigned successfully',
            'booking': booking.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/rooms', methods=['GET'])
@staff_required
def get_all_rooms():
    """Get all rooms"""
    try:
        rooms = Room.query.all()
        
        return jsonify({
            'rooms': [room.to_dict() for room in rooms]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/rooms/<int:room_id>/availability', methods=['PUT'])
@staff_required
def update_room_availability(room_id):
    """Update room availability"""
    try:
        room = Room.query.get(room_id)
        
        if not room:
            return jsonify({'error': 'Room not found'}), 404
        
        data = request.get_json()
        
        if 'is_available' in data:
            room.is_available = data['is_available']
        
        db.session.commit()
        
        return jsonify({
            'message': 'Room availability updated',
            'room': room.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/today-checkins', methods=['GET'])
@staff_required
def get_today_checkins():
    """Get today's check-ins"""
    try:
        today = datetime.now().date()
        bookings = Booking.query.filter(
            Booking.check_in_date == today,
            Booking.status == 'confirmed'
        ).all()
        
        return jsonify({
            'bookings': [booking.to_dict() for booking in bookings],
            'count': len(bookings)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/today-checkouts', methods=['GET'])
@staff_required
def get_today_checkouts():
    """Get today's check-outs"""
    try:
        today = datetime.now().date()
        bookings = Booking.query.filter(
            Booking.check_out_date == today,
            Booking.status == 'checked_in'
        ).all()
        
        return jsonify({
            'bookings': [booking.to_dict() for booking in bookings],
            'count': len(bookings)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Kitchen Orders Endpoints
@staff_bp.route('/kitchen/orders', methods=['GET'])
@staff_required
def get_kitchen_orders():
    """Get all kitchen orders"""
    try:
        status = request.args.get('status')
        query = KitchenOrder.query
        if status:
            query = query.filter_by(status=status)
        
        orders = query.order_by(KitchenOrder.created_at.desc()).all()
        return jsonify({'orders': [order.to_dict() for order in orders]}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/kitchen/orders/<int:order_id>/status', methods=['PATCH'])
@staff_required
def update_kitchen_order_status(order_id):
    """Update kitchen order status"""
    try:
        order = KitchenOrder.query.get(order_id)
        if not order:
            return jsonify({'error': 'Order not found'}), 404
        
        data = request.get_json()
        status = data.get('status')
        if status not in ['pending', 'preparing', 'ready', 'delivered', 'cancelled']:
            return jsonify({'error': 'Invalid status'}), 400
            
        order.status = status
        db.session.commit()
        return jsonify({'message': 'Order status updated', 'order': order.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/kitchen/menu', methods=['GET'])
@staff_required
def get_menu_items():
    """Get all menu items"""
    try:
        category = request.args.get('category')
        query = MenuItem.query
        if category:
            query = query.filter_by(category=category)
        
        items = query.all()
        return jsonify({'menu_items': [item.to_dict() for item in items]}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/inventory', methods=['GET'])
@staff_required
def get_inventory():
    """Get all inventory items"""
    try:
        items = InventoryItem.query.all()
        return jsonify({'inventory': [item.to_dict() for item in items]}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
@staff_bp.route('/kitchen/menu/<int:item_id>', methods=['PATCH'])
@staff_required
def update_menu_item(item_id):
    """Update menu item availability or price"""
    try:
        item = MenuItem.query.get(item_id)
        if not item:
            return jsonify({'error': 'Item not found'}), 404
        
        data = request.get_json()
        if 'is_available' in data:
            item.is_available = data['is_available']
        if 'price' in data:
            item.price = float(data['price'])
            
        db.session.commit()
        return jsonify({'message': 'Menu item updated', 'item': item.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/inventory/<int:item_id>', methods=['PATCH'])
@staff_required
def update_inventory_item(item_id):
    """Update inventory item quantity"""
    try:
        item = InventoryItem.query.get(item_id)
        if not item:
            return jsonify({'error': 'Inventory item not found'}), 404
        
        data = request.get_json()
        if 'quantity' in data:
            item.quantity = int(data['quantity'])
        if 'restock' in data: # Add to existing quantity
            item.quantity += int(data['restock'])
            item.last_restocked = datetime.utcnow()
            
        db.session.commit()
        return jsonify({'message': 'Inventory updated', 'item': item.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
