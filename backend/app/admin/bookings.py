from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, Booking, User, Room, Payment
from app.admin.utils import admin_required
from datetime import datetime

bookings_bp = Blueprint('bookings', __name__)

@bookings_bp.route('/', methods=['GET'])
@admin_required
def get_all_bookings():
    """Get all bookings with filtering and search"""
    try:
        search = request.args.get('search', '')
        status = request.args.get('status', '')  # pending, confirmed, checked_in, checked_out, cancelled
        room_id = request.args.get('room_id', '')
        customer_id = request.args.get('customer_id', '')
        date_from = request.args.get('date_from', '')
        date_to = request.args.get('date_to', '')
        sort_by = request.args.get('sort_by', 'created_at')
        sort_order = request.args.get('sort_order', 'desc')
        
        query = Booking.query
        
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
            query = query.join(User, Booking.customer_id == User.id).join(Room, Booking.room_id == Room.id)
            query = query.filter(
                db.or_(
                    User.full_name.ilike(f'%{search}%'),
                    User.email.ilike(f'%{search}%'),
                    Room.room_number.ilike(f'%{search}%'),
                    Booking.booking_id.ilike(f'%{search}%')
                )
            )
        
        if status:
            query = query.filter_by(status=status)
        
        if room_id:
            query = query.filter_by(room_id=room_id)
        
        if customer_id:
            query = query.filter_by(customer_id=customer_id)
        
        if date_from:
            query = query.filter(Booking.check_in_date >= datetime.strptime(date_from, '%Y-%m-%d'))
        
        if date_to:
            query = query.filter(Booking.check_out_date <= datetime.strptime(date_to, '%Y-%m-%d'))
        
        # Apply sorting
        if sort_order == 'desc':
            query = query.order_by(getattr(Booking, sort_by).desc())
        else:
            query = query.order_by(getattr(Booking, sort_by))
        
        bookings = query.all()
        
        # Enrich booking data
        booking_data = []
        for booking in bookings:
            booking_dict = booking.to_dict()
            booking_dict['customer_name'] = booking.customer.full_name if booking.customer else None
            booking_dict['customer_email'] = booking.customer.email if booking.customer else None
            booking_dict['room_number'] = booking.room.room_number if booking.room else None
            booking_dict['room_type'] = booking.room.room_type if booking.room else None
            
            # Add payment information
            if booking.payment:
                booking_dict['payment_method'] = booking.payment.payment_method
                booking_dict['payment_date'] = booking.payment.payment_date.isoformat() if booking.payment.payment_date else None
            else:
                booking_dict['payment_method'] = None
                booking_dict['payment_date'] = None
            
            booking_data.append(booking_dict)
        
        # Get status statistics
        status_counts = {}
        all_statuses = ['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled']
        for status_type in all_statuses:
            count = Booking.query.filter_by(status=status_type).count()
            status_counts[status_type] = count
        
        return jsonify({
            'bookings': booking_data,
            'total': len(booking_data),
            'status_counts': status_counts
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bookings_bp.route('/<int:booking_id>', methods=['GET'])
@admin_required
def get_booking_details(booking_id):
    """Get detailed booking information"""
    try:
        booking = Booking.query.get(booking_id)
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
            
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        if user.role != 'admin' and booking.branch_id != user.branch_id:
             return jsonify({'error': 'Access denied'}), 403
        
        booking_data = booking.to_dict()
        
        # Add customer details
        customer = booking.customer
        if customer:
            booking_data['customer_details'] = {
                'id': customer.id,
                'full_name': customer.full_name,
                'email': customer.email,
                'phone': customer.phone,
                'is_active': customer.is_active
            }
        else:
            booking_data['customer_details'] = None
        
        # Add room details
        room = booking.room
        if room:
            booking_data['room_details'] = {
                'id': room.id,
                'room_number': room.room_number,
                'room_type': room.room_type,
                'price': room.price,
                'description': room.description,
                'amenities': room.amenities
            }
        else:
            booking_data['room_details'] = None
        
        # Add payment details
        payment = booking.payment
        if payment:
            booking_data['payment_details'] = {
                'id': payment.id,
                'transaction_id': payment.transaction_id,
                'amount': payment.amount,
                'payment_method': payment.payment_method,
                'payment_status': payment.payment_status,
                'payment_date': payment.payment_date.isoformat() if payment.payment_date else None
            }
        else:
            booking_data['payment_details'] = None
        
        # Calculate stay duration
        if booking.check_in_date and booking.check_out_date:
            duration = (booking.check_out_date - booking.check_in_date).days
            booking_data['stay_duration'] = duration
        else:
            booking_data['stay_duration'] = None
        
        return jsonify(booking_data), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bookings_bp.route('/<int:booking_id>/status', methods=['PUT'])
@admin_required
def update_booking_status(booking_id):
    """Update booking status"""
    try:
        booking = Booking.query.get(booking_id)
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404

        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        if user.role != 'admin' and booking.branch_id != user.branch_id:
             return jsonify({'error': 'Access denied'}), 403
        
        data = request.get_json()
        if 'status' not in data:
            return jsonify({'error': 'Status field required'}), 400
        
        new_status = data['status']
        old_status = booking.status
        
        # Validate status transition
        valid_transitions = {
            'pending': ['confirmed', 'cancelled'],
            'confirmed': ['checked_in', 'cancelled'],
            'checked_in': ['checked_out'],
            'checked_out': [],
            'cancelled': []
        }
        
        if new_status not in valid_transitions.get(old_status, []):
            return jsonify({
                'error': f'Invalid status transition from {old_status} to {new_status}'
            }), 400
        
        booking.status = new_status
        booking.updated_at = datetime.utcnow()
        
        # If booking is cancelled, make room available
        if new_status == 'cancelled':
            if booking.room:
                booking.room.is_available = True
        
        # If booking is checked in, update room status
        if new_status == 'checked_in':
            if booking.room:
                booking.room.is_available = False
        
        # If booking is checked out, make room available
        if new_status == 'checked_out':
            if booking.room:
                booking.room.is_available = True
        
        db.session.commit()
        
        return jsonify({
            'message': 'Booking status updated successfully',
            'booking': booking.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bookings_bp.route('/<int:booking_id>/cancel', methods=['POST'])
@admin_required
def cancel_booking(booking_id):
    """Cancel a booking"""
    try:
        booking = Booking.query.get(booking_id)
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404

        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        if user.role != 'admin' and booking.branch_id != user.branch_id:
             return jsonify({'error': 'Access denied'}), 403
        
        if booking.status in ['checked_in', 'checked_out', 'cancelled']:
            return jsonify({
                'error': f'Cannot cancel booking with status {booking.status}'
            }), 400
        
        booking.status = 'cancelled'
        booking.updated_at = datetime.utcnow()
        
        # Make room available
        if booking.room:
            booking.room.is_available = True
        
        db.session.commit()
        
        return jsonify({
            'message': 'Booking cancelled successfully',
            'booking': booking.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bookings_bp.route('/statistics', methods=['GET'])
@admin_required
def get_booking_statistics():
    """Get booking statistics and analytics"""
    try:
        from datetime import timedelta
        
        # Get date range parameters
        days = int(request.args.get('days', 30))
        start_date = datetime.now() - timedelta(days=days)
        
        # Branch Filtering
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        booking_query = Booking.query
        payment_query = Payment.query
        room_query = Room.query
        
        if user.role != 'admin':
            if user.branch_id:
                branch_id = user.branch_id
                booking_query = booking_query.filter_by(branch_id=branch_id)
                payment_query = payment_query.filter_by(branch_id=branch_id)
                room_query = room_query.filter_by(branch_id=branch_id)
        elif request.args.get('branch_id'):
            branch_id = request.args.get('branch_id')
            booking_query = booking_query.filter_by(branch_id=branch_id)
            payment_query = payment_query.filter_by(branch_id=branch_id)
            room_query = room_query.filter_by(branch_id=branch_id)

        # Overall statistics
        total_bookings = booking_query.count()
        recent_bookings = booking_query.filter(Booking.created_at >= start_date).count()
        
        # Status breakdown
        status_stats = {}
        for status in ['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled']:
            count = booking_query.filter_by(status=status).count()
            status_stats[status] = count
        
        # Revenue statistics
        completed_payments = payment_query.filter(
            Payment.payment_status == 'completed',
            Payment.payment_date >= start_date if start_date else None
        ).all()
        
        total_revenue = sum(p.amount for p in completed_payments)
        average_booking_value = total_revenue / len(completed_payments) if completed_payments else 0
        
        # Room occupancy statistics
        total_rooms = room_query.count()
        occupied_rooms = booking_query.filter(
            Booking.status.in_(['confirmed', 'checked_in'])
        ).count()
        
        occupancy_rate = (occupied_rooms / total_rooms * 100) if total_rooms > 0 else 0
        
        # Daily bookings trend
        daily_stats = []
        for i in range(days):
            date = start_date + timedelta(days=i)
            next_date = date + timedelta(days=1)
            
            day_count = booking_query.filter(
                Booking.created_at >= date,
                Booking.created_at < next_date
            ).count()
            
            daily_stats.append({
                'date': date.strftime('%Y-%m-%d'),
                'count': day_count
            })
        
        return jsonify({
            'statistics': {
                'total_bookings': total_bookings,
                'recent_bookings': recent_bookings,
                'status_breakdown': status_stats,
                'revenue': {
                    'total': total_revenue,
                    'average_booking_value': round(average_booking_value, 2)
                },
                'occupancy': {
                    'rate': round(occupancy_rate, 2),
                    'occupied_rooms': occupied_rooms,
                    'total_rooms': total_rooms
                }
            },
            'trends': {
                'daily_bookings': daily_stats
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500