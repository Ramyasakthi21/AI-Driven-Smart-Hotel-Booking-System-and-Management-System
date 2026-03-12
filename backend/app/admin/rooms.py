from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, Room, Booking, User, Payment
from app.admin.utils import admin_required
from datetime import datetime, timedelta

rooms_bp = Blueprint('rooms', __name__)

@rooms_bp.route('/', methods=['POST'])
@admin_required
def create_room():
    """Create new room"""
    try:
        data = request.get_json()
        
        required_fields = ['room_number', 'room_type', 'price']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Check if room number exists
        if Room.query.filter_by(room_number=data['room_number']).first():
            return jsonify({'error': 'Room number already exists'}), 400
        
        room = Room(
            room_number=data['room_number'],
            room_type=data['room_type'],
            price=data['price'],
            description=data.get('description', ''),
            image_url=data.get('image_url', ''),
            capacity=data.get('capacity', 2),
            amenities=data.get('amenities', ''),
            is_available=True
        )
        
        # Assign branch_id
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if user.role == 'admin':
            # Super admin can assign to any branch, default to Main (1) or from input
            room.branch_id = data.get('branch_id', 1)
        else:
            # Branch admin assigned to their branch
            if not user.branch_id:
                return jsonify({'error': 'User not assigned to any branch'}), 400
            room.branch_id = user.branch_id
        
        db.session.add(room)
        db.session.commit()
        
        return jsonify({
            'message': 'Room created successfully',
            'room': room.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@rooms_bp.route('/', methods=['GET'])
@admin_required
def get_all_rooms():
    """Get all rooms with filtering and booking status"""
    try:
        search = request.args.get('search', '')
        room_type = request.args.get('room_type', '')
        status = request.args.get('status', '')  # available, booked, maintenance
        sort_by = request.args.get('sort_by', 'room_number')
        sort_order = request.args.get('sort_order', 'asc')
        
        query = Room.query
        
        query = Room.query
        
        # Branch Filtering
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if user.role != 'admin':
             if user.branch_id:
                 query = query.filter_by(branch_id=user.branch_id)
        elif request.args.get('branch_id'):
             query = query.filter_by(branch_id=request.args.get('branch_id'))

        # Apply filters
        if search:
            query = query.filter(
                db.or_(
                    Room.room_number.ilike(f'%{search}%'),
                    Room.room_type.ilike(f'%{search}%'),
                    Room.description.ilike(f'%{search}%')
                )
            )
        
        if room_type:
            query = query.filter_by(room_type=room_type)
        
        if status:
            if status == 'available':
                query = query.filter_by(is_available=True)
            elif status == 'booked':
                # Get rooms with active bookings
                active_bookings = Booking.query.filter(
                    Booking.status.in_(['confirmed', 'checked_in'])
                ).all()
                booked_room_ids = [b.room_id for b in active_bookings]
                query = query.filter(Room.id.in_(booked_room_ids))
            elif status == 'maintenance':
                query = query.filter_by(is_available=False)
        
        # Apply sorting
        if sort_order == 'desc':
            query = query.order_by(getattr(Room, sort_by).desc())
        else:
            query = query.order_by(getattr(Room, sort_by))
        
        rooms = query.all()
        
        # Add booking status information
        room_data = []
        for room in rooms:
            room_dict = room.to_dict()
            
            # Get current booking status
            current_booking = Booking.query.filter(
                Booking.room_id == room.id,
                Booking.status.in_(['confirmed', 'checked_in'])
            ).first()
            
            if current_booking:
                room_dict['status'] = 'booked'
                room_dict['current_booking'] = {
                    'id': current_booking.id,
                    'booking_id': current_booking.booking_id,
                    'customer_name': current_booking.customer.full_name if current_booking.customer else None,
                    'customer_email': current_booking.customer.email if current_booking.customer else None,
                    'check_in_date': current_booking.check_in_date.isoformat(),
                    'check_out_date': current_booking.check_out_date.isoformat(),
                    'status': current_booking.status,
                    'payment_status': current_booking.payment_status
                }
            elif not room.is_available:
                room_dict['status'] = 'maintenance'
                room_dict['current_booking'] = None
            else:
                room_dict['status'] = 'available'
                room_dict['current_booking'] = None
            
            room_data.append(room_dict)
        
        # Get room type statistics
        room_types = db.session.query(
            Room.room_type,
            db.func.count(Room.id).label('count')
        ).group_by(Room.room_type).all()
        
        room_type_stats = [{'type': rt[0], 'count': rt[1]} for rt in room_types]
        
        return jsonify({
            'rooms': room_data,
            'total': len(room_data),
            'room_types': room_type_stats
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@rooms_bp.route('/<int:room_id>', methods=['GET'])
@admin_required
def get_room_details(room_id):
    """Get detailed room information including booking history"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        room = Room.query.get(room_id)
        if not room:
            return jsonify({'error': 'Room not found'}), 404
        
        # Check permissions
        if user.role != 'admin' and room.branch_id != user.branch_id:
             return jsonify({'error': 'Access denied'}), 403
        
        # Get booking history for this room
        bookings = Booking.query.filter_by(room_id=room_id).order_by(Booking.created_at.desc()).all()
        
        room_data = room.to_dict()
        
        # Add booking history
        booking_history = []
        for booking in bookings:
            booking_dict = booking.to_dict()
            booking_dict['customer_name'] = booking.customer.full_name if booking.customer else None
            booking_dict['customer_email'] = booking.customer.email if booking.customer else None
            booking_history.append(booking_dict)
        
        room_data['booking_history'] = booking_history
        room_data['total_bookings'] = len(bookings)
        
        # Calculate occupancy rate (last 30 days)
        thirty_days_ago = datetime.now() - timedelta(days=30)
        recent_bookings = [b for b in bookings if b.created_at >= thirty_days_ago]
        occupancy_rate = (len(recent_bookings) / 30) * 100 if recent_bookings else 0
        
        room_data['occupancy_rate'] = round(occupancy_rate, 2)
        
        # Get current status
        current_booking = Booking.query.filter(
            Booking.room_id == room_id,
            Booking.status.in_(['confirmed', 'checked_in'])
        ).first()
        
        if current_booking:
            room_data['status'] = 'booked'
            room_data['current_booking'] = {
                'id': current_booking.id,
                'booking_id': current_booking.booking_id,
                'customer_name': current_booking.customer.full_name if current_booking.customer else None,
                'customer_email': current_booking.customer.email if current_booking.customer else None,
                'check_in_date': current_booking.check_in_date.isoformat(),
                'check_out_date': current_booking.check_out_date.isoformat(),
                'status': current_booking.status,
                'payment_status': current_booking.payment_status
            }
        elif not room.is_available:
            room_data['status'] = 'maintenance'
        else:
            room_data['status'] = 'available'
        
        return jsonify(room_data), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@rooms_bp.route('/<int:room_id>', methods=['PUT'])
@admin_required
def update_room(room_id):
    """Update room details"""
    try:
        room = Room.query.get(room_id)
        if not room:
            return jsonify({'error': 'Room not found'}), 404

        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        if user.role != 'admin' and room.branch_id != user.branch_id:
             return jsonify({'error': 'Access denied'}), 403
        
        data = request.get_json()
        
        # Update allowed fields
        if 'room_type' in data:
            room.room_type = data['room_type']
        if 'price' in data:
            room.price = data['price']
        if 'description' in data:
            room.description = data['description']
        if 'image_url' in data:
            room.image_url = data['image_url']
        if 'capacity' in data:
            room.capacity = data['capacity']
        if 'is_available' in data:
            room.is_available = data['is_available']
        if 'amenities' in data:
            room.amenities = data['amenities']
        
        db.session.commit()
        
        return jsonify({
            'message': 'Room updated successfully',
            'room': room.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@rooms_bp.route('/<int:room_id>/maintenance', methods=['PUT'])
@admin_required
def set_room_maintenance(room_id):
    """Set room to maintenance status"""
    try:
        room = Room.query.get(room_id)
        if not room:
             return jsonify({'error': 'Room not found'}), 404

        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        if user.role != 'admin' and room.branch_id != user.branch_id:
             return jsonify({'error': 'Access denied'}), 403
        
        # Check if room has active bookings
        current_booking = Booking.query.filter(
            Booking.room_id == room_id,
            Booking.status.in_(['confirmed', 'checked_in'])
        ).first()
        
        if current_booking:
            return jsonify({
                'error': 'Cannot set room to maintenance - has active booking'
            }), 400
        
        room.is_available = False
        db.session.commit()
        
        return jsonify({
            'message': 'Room set to maintenance successfully',
            'room': room.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@rooms_bp.route('/<int:room_id>/available', methods=['PUT'])
@admin_required
def set_room_available(room_id):
    """Set room to available status"""
    try:
        room = Room.query.get(room_id)
        if not room:
             return jsonify({'error': 'Room not found'}), 404

        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        if user.role != 'admin' and room.branch_id != user.branch_id:
             return jsonify({'error': 'Access denied'}), 403
        
        room.is_available = True
        db.session.commit()
        
        return jsonify({
            'message': 'Room set to available successfully',
            'room': room.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@rooms_bp.route('/<int:room_id>', methods=['DELETE'])
@admin_required
def delete_room(room_id):
    """Delete room (check for active bookings first)"""
    try:
        room = Room.query.get(room_id)
        if not room:
             return jsonify({'error': 'Room not found'}), 404

        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        if user.role != 'admin' and room.branch_id != user.branch_id:
             return jsonify({'error': 'Access denied'}), 403
        
        # Check if room has active bookings
        current_booking = Booking.query.filter(
            Booking.room_id == room_id,
            Booking.status.in_(['confirmed', 'checked_in'])
        ).first()
        
        if current_booking:
            return jsonify({
                'error': 'Cannot delete room with active bookings'
            }), 400
        
        db.session.delete(room)
        db.session.commit()
        
        return jsonify({'message': 'Room deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500