from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, User, Room, Booking, Payment, Feedback
from app.ml_recommender import recommender
from datetime import datetime, timedelta
import random
import string

customer_bp = Blueprint('customer', __name__)

def generate_booking_id():
    """Generate unique booking ID"""
    timestamp = datetime.now().strftime('%Y%m%d')
    random_str = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
    return f"BK{timestamp}{random_str}"

@customer_bp.route('/rooms/search', methods=['GET'])
def search_rooms():
    """Search available rooms"""
    try:
        room_type = request.args.get('room_type', '')
        min_price = request.args.get('min_price', type=float)
        max_price = request.args.get('max_price', type=float)
        check_in = request.args.get('check_in')
        check_out = request.args.get('check_out')
        
        query = Room.query.filter_by(is_available=True)
        
        if room_type:
            query = query.filter(Room.room_type == room_type)
        if min_price:
            query = query.filter(Room.price >= min_price)
        if max_price:
            query = query.filter(Room.price <= max_price)
        
        # Check availability for specific dates
        if check_in and check_out:
            check_in_date = datetime.strptime(check_in, '%Y-%m-%d').date()
            check_out_date = datetime.strptime(check_out, '%Y-%m-%d').date()
            
            # Get booked room IDs for the date range
            booked_rooms = db.session.query(Booking.room_id).filter(
                Booking.status.in_(['confirmed', 'checked_in']),
                Booking.check_in_date < check_out_date,
                Booking.check_out_date > check_in_date
            ).distinct().all()
            
            booked_room_ids = [room_id for (room_id,) in booked_rooms]
            
            if booked_room_ids:
                query = query.filter(~Room.id.in_(booked_room_ids))
        
        rooms = query.all()
        
        return jsonify({
            'rooms': [room.to_dict() for room in rooms],
            'count': len(rooms)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@customer_bp.route('/rooms/<int:room_id>', methods=['GET'])
def get_room_details(room_id):
    """Get room details"""
    try:
        room = Room.query.get(room_id)
        if not room:
            return jsonify({'error': 'Room not found'}), 404
        
        return jsonify({'room': room.to_dict()}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@customer_bp.route('/bookings', methods=['POST'])
@jwt_required()
def create_booking():
    """Create new booking"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if user.role != 'customer':
            return jsonify({'error': 'Only customers can make bookings'}), 403
        
        data = request.get_json()
        
        if not all(k in data for k in ['room_id', 'check_in_date', 'check_out_date']):
            return jsonify({'error': 'Missing required fields'}), 400
        
        room = Room.query.get(data['room_id'])
        if not room or not room.is_available:
            return jsonify({'error': 'Room not available'}), 400
        
        check_in = datetime.strptime(data['check_in_date'], '%Y-%m-%d').date()
        check_out = datetime.strptime(data['check_out_date'], '%Y-%m-%d').date()
        num_guests = int(data.get('num_guests', 1))
        
        if check_in >= check_out:
            return jsonify({'error': 'Check-out date must be after check-in date'}), 400
        
        if check_in < datetime.now().date():
            return jsonify({'error': 'Check-in date cannot be in the past'}), 400

        # Validate guest count
        if num_guests > room.capacity:
            return jsonify({'error': f'Room capacity exceeded. Maximum {room.capacity} guests allowed.'}), 400
        
        # Check if room is available for the date range
        existing_booking = Booking.query.filter(
            Booking.room_id == data['room_id'],
            Booking.status.in_(['confirmed', 'checked_in']),
            Booking.check_in_date < check_out,
            Booking.check_out_date > check_in
        ).first()
        
        if existing_booking:
            return jsonify({'error': 'Room is already booked for these dates'}), 400
        
        # Calculate total amount
        num_days = (check_out - check_in).days
        total_amount = room.price * num_days
        
        # Create booking
        booking = Booking(
            booking_id=generate_booking_id(),
            customer_id=user_id,
            room_id=data['room_id'],
            check_in_date=check_in,
            check_out_date=check_out,
            num_guests=num_guests,
            total_amount=total_amount,
            special_requests=data.get('special_requests', ''),
            travel_type=data.get('travel_type', 'Leisure')
        )
        
        db.session.add(booking)
        db.session.commit()
        
        # Proactively trigger service recommender training or refresh
        # The model will pick up the new booking context
        try:
            service_recommender.train()
        except:
            pass # Fail silently if not enough data yet
        
        return jsonify({
            'message': 'Booking created successfully',
            'booking': booking.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@customer_bp.route('/bookings', methods=['GET'])
@jwt_required()
def get_my_bookings():
    """Get customer's bookings"""
    try:
        user_id = get_jwt_identity()
        status = request.args.get('status')
        sort_by = request.args.get('sort_by', 'created_at')
        order = request.args.get('order', 'desc')
        
        query = Booking.query.filter_by(customer_id=user_id)
        
        if status:
            query = query.filter(Booking.status == status)
            
        if sort_by == 'check_in':
            sort_column = Booking.check_in_date
        else:
            sort_column = Booking.created_at
            
        if order == 'asc':
            query = query.order_by(sort_column.asc())
        else:
            query = query.order_by(sort_column.desc())
            
        bookings = query.all()
        
        return jsonify({
            'bookings': [booking.to_dict() for booking in bookings]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@customer_bp.route('/bookings/<int:booking_id>', methods=['GET'])
@jwt_required()
def get_booking_details(booking_id):
    """Get booking details"""
    try:
        user_id = get_jwt_identity()
        booking = Booking.query.filter_by(id=booking_id, customer_id=user_id).first()
        
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        return jsonify({'booking': booking.to_dict()}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@customer_bp.route('/bookings/<int:booking_id>/cancel', methods=['PUT'])
@jwt_required()
def cancel_booking(booking_id):
    """Cancel booking"""
    try:
        user_id = get_jwt_identity()
        booking = Booking.query.filter_by(id=booking_id, customer_id=user_id).first()
        
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        if booking.status in ['cancelled', 'checked_out', 'completed']:
            return jsonify({'error': 'Booking cannot be cancelled'}), 400
            
        # Cancellation policy: Only before check-in date
        if booking.check_in_date <= datetime.now().date():
            return jsonify({'error': 'Cancellations are only allowed before the check-in date.'}), 400
        
        booking.status = 'cancelled'
        db.session.commit()
        
        return jsonify({
            'message': 'Booking cancelled successfully',
            'booking': booking.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@customer_bp.route('/bookings/<int:booking_id>/payment', methods=['POST'])
@jwt_required()
def process_payment(booking_id):
    """Process payment for booking"""
    try:
        user_id = get_jwt_identity()
        booking = Booking.query.filter_by(id=booking_id, customer_id=user_id).first()
        
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        if booking.payment_status == 'completed':
            return jsonify({'error': 'Payment already completed'}), 400
        
        data = request.get_json()
        payment_method = data.get('payment_method', 'card')
        
        # Create payment record
        payment = Payment(
            booking_id=booking.id,
            transaction_id=f"TXN{datetime.now().strftime('%Y%m%d%H%M%S')}{random.randint(1000, 9999)}",
            amount=booking.total_amount,
            payment_method=payment_method,
            payment_status='completed',
            payment_date=datetime.utcnow()
        )
        
        # Update booking
        booking.payment_status = 'completed'
        booking.payment_method = payment_method
        booking.status = 'confirmed'
        
        db.session.add(payment)
        db.session.commit()
        
        return jsonify({
            'message': 'Payment processed successfully',
            'payment': payment.to_dict(),
            'booking': booking.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

from app.complaint_analyzer import complaint_analyzer

@customer_bp.route('/feedback', methods=['POST'])
@jwt_required()
def submit_feedback():
    """Submit feedback with AI severity analysis"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        if not all(k in data for k in ['rating', 'category', 'comment']):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # AI Analysis
        severity, sentiment = complaint_analyzer.analyze(data['comment'])
        
        # If rating is very low (1 or 2) and severity is Low, boost to Medium
        if data['rating'] <= 2 and severity == 'Low':
            severity = 'Medium'
            
        feedback = Feedback(
            customer_id=user_id,
            booking_id=data.get('booking_id'),
            rating=data['rating'],
            category=data['category'],
            comment=data['comment'],
            severity=severity,
            sentiment_score=sentiment
        )
        
        db.session.add(feedback)
        db.session.commit()
        
        return jsonify({
            'message': 'Feedback submitted successfully',
            'severity': severity,
            'feedback': feedback.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@customer_bp.route('/feedback', methods=['GET'])
@jwt_required()
def get_my_feedback():
    """Get customer's own feedback"""
    try:
        user_id = get_jwt_identity()
        feedback_list = Feedback.query.filter_by(customer_id=user_id).order_by(Feedback.created_at.desc()).all()
        
        return jsonify({
            'feedback': [f.to_dict() for f in feedback_list]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ============================================================================
# ML RECOMMENDATION ENDPOINTS
# ============================================================================

from app.ml_recommender import recommender
from app.service_recommender import service_recommender
from app.models import db, User, Room, Booking, Payment, Feedback, ExtraService, CustomerServiceHistory
from datetime import datetime, timedelta
import random
import string

# Assuming customer_bp is defined earlier in the file
# customer_bp = Blueprint('customer', __name__) # This line should already exist

@customer_bp.route('/recommendations/services', methods=['GET'])
@jwt_required()
def get_service_recommendations():
    """Get personalized extra service recommendations using ML clustering"""
    try:
        user_id = get_jwt_identity()
        limit = request.args.get('limit', 4, type=int)
        
        # Ensure model is ready (In production, this would be a background process)
        if not service_recommender.is_trained:
            if not service_recommender.load_model():
                service_recommender.train()
        
        recommendations = service_recommender.get_recommendations(user_id, limit=limit)
        
        return jsonify({
            'recommendations': recommendations,
            'count': len(recommendations)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@customer_bp.route('/bookings/<int:booking_id>/add-service', methods=['POST'])
@jwt_required()
def add_service_to_booking(booking_id):
    """Add an extra service to an existing booking"""
    try:
        user_id = get_jwt_identity()
        booking = Booking.query.filter_by(id=booking_id, customer_id=user_id).first()
        
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
            
        data = request.get_json()
        service_id = data.get('service_id')
        
        service = ExtraService.query.get(service_id)
        if not service:
            return jsonify({'error': 'Service not found'}), 404
            
        # 1. Update booking total
        booking.total_amount += service.price
        
        # 2. Record usage history for ML
        usage = CustomerServiceHistory.query.filter_by(
            customer_id=user_id, 
            service_id=service_id
        ).first()
        
        if usage:
            usage.usage_count += 1
            usage.last_used = datetime.utcnow()
        else:
            usage = CustomerServiceHistory(
                customer_id=user_id,
                service_id=service_id,
                booking_id=booking_id
            )
            db.session.add(usage)
            
        # 3. Update service popularity
        service.popularity_score = (service.popularity_score or 0) + 0.1
        
        db.session.commit()
        
        return jsonify({
            'message': f'{service.name} added to your booking!',
            'new_total': booking.total_amount
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@customer_bp.route('/services', methods=['GET'])
def get_all_services():
    """Get all active services"""
    try:
        category = request.args.get('category')
        query = ExtraService.query.filter_by(is_active=True)
        
        if category:
            query = query.filter_by(category=category)
            
        services = query.all()
        return jsonify({'services': [s.to_dict() for s in services]}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Keep existing room recommendations at the bottom
@customer_bp.route('/recommendations', methods=['GET'])
@jwt_required()
def get_recommendations():
    """Get personalized room recommendations using ML"""
    try:
        user_id = get_jwt_identity()
        top_n = request.args.get('top_n', 5, type=int)
        
        # Load model if not already loaded
        if not recommender.trained:
            recommender.load_model()
        
        # Get recommendations
        recommendations = recommender.get_recommendations(user_id, top_n=top_n)
        
        # Format response
        result = []
        for rec in recommendations:
            room_dict = rec['room'].to_dict()
            room_dict['recommendation_score'] = round(rec['score'], 3)
            room_dict['explanation'] = recommender.explain_recommendation(rec['room'].id, user_id)
            result.append(room_dict)
        
        return jsonify({
            'recommendations': result,
            'count': len(result),
            'is_personalized': len(recommendations) > 0 and rec.get('collab_score', 0) > 0
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@customer_bp.route('/recommendations/feedback', methods=['POST'])
@jwt_required()
def track_recommendation_feedback():
    """Track user interactions with recommendations (for model improvement)"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        if 'room_id' not in data or 'action' not in data:
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Log interaction (can be used for model retraining)
        # For now, just acknowledge
        # In production, you'd store this in a separate table
        
        return jsonify({
            'message': 'Feedback recorded',
            'room_id': data['room_id'],
            'action': data['action']  # 'viewed', 'clicked', 'booked'
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
