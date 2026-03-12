from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, User, Booking
from app.admin.utils import admin_required
from datetime import datetime

customers_bp = Blueprint('customers', __name__)

@customers_bp.route('/', methods=['GET'])
@admin_required
def get_all_customers():
    """Get all customers with optional filtering"""
    try:
        # Get query parameters
        search = request.args.get('search', '')
        status = request.args.get('status', '')  # active, inactive
        sort_by = request.args.get('sort_by', 'created_at')
        sort_order = request.args.get('sort_order', 'desc')
        
        # Base query
        query = User.query.filter_by(role='customer')
        
        # Apply filters
        if search:
            query = query.filter(
                db.or_(
                    User.full_name.ilike(f'%{search}%'),
                    User.email.ilike(f'%{search}%'),
                    User.phone.ilike(f'%{search}%')
                )
            )
        
        if status:
            is_active = status == 'active'
            query = query.filter_by(is_active=is_active)
        
        # Apply sorting
        if sort_order == 'desc':
            query = query.order_by(getattr(User, sort_by).desc())
        else:
            query = query.order_by(getattr(User, sort_by))
        
        customers = query.all()
        
        # Add booking count to each customer
        customer_data = []
        for customer in customers:
            booking_count = Booking.query.filter_by(customer_id=customer.id).count()
            customer_dict = customer.to_dict()
            customer_dict['booking_count'] = booking_count
            customer_data.append(customer_dict)
        
        return jsonify({
            'customers': customer_data,
            'total': len(customer_data)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@customers_bp.route('/<int:customer_id>', methods=['GET'])
@admin_required
def get_customer_details(customer_id):
    """Get detailed customer information including booking history"""
    try:
        customer = User.query.filter_by(id=customer_id, role='customer').first()
        if not customer:
            return jsonify({'error': 'Customer not found'}), 404
        
        # Get customer bookings
        bookings = Booking.query.filter_by(customer_id=customer_id).order_by(Booking.created_at.desc()).all()
        
        customer_data = customer.to_dict()
        customer_data['bookings'] = [b.to_dict() for b in bookings]
        customer_data['total_bookings'] = len(bookings)
        
        # Calculate total spent
        total_spent = sum(b.total_amount for b in bookings if b.payment_status == 'completed')
        customer_data['total_spent'] = total_spent
        
        return jsonify(customer_data), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@customers_bp.route('/<int:customer_id>/status', methods=['PUT'])
@admin_required
def update_customer_status(customer_id):
    """Activate/deactivate customer account"""
    try:
        customer = User.query.filter_by(id=customer_id, role='customer').first()
        if not customer:
            return jsonify({'error': 'Customer not found'}), 404
        
        data = request.get_json()
        if 'is_active' not in data:
            return jsonify({'error': 'is_active field required'}), 400
        
        customer.is_active = data['is_active']
        db.session.commit()
        
        return jsonify({
            'message': f'Customer {"activated" if data["is_active"] else "deactivated"} successfully',
            'customer': customer.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@customers_bp.route('/<int:customer_id>', methods=['DELETE'])
@admin_required
def delete_customer(customer_id):
    """Delete customer account (soft delete by deactivation)"""
    try:
        customer = User.query.filter_by(id=customer_id, role='customer').first()
        if not customer:
            return jsonify({'error': 'Customer not found'}), 404
        
        # Check if customer has active bookings
        active_bookings = Booking.query.filter_by(
            customer_id=customer_id,
            status=db.or_('pending', 'confirmed', 'checked_in')
        ).count()
        
        if active_bookings > 0:
            return jsonify({
                'error': 'Cannot delete customer with active bookings'
            }), 400
        
        # Soft delete by deactivation
        customer.is_active = False
        db.session.commit()
        
        return jsonify({'message': 'Customer deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@customers_bp.route('/feedback', methods=['GET'])
@admin_required
def get_all_feedback():
    """Get all customer feedback"""
    try:
        from app.models import Feedback
        
        # Query params
        status = request.args.get('rating') # filter by rating
        category = request.args.get('category')
        sort_by = request.args.get('sort_by', 'created_at')
        sort_order = request.args.get('sort_order', 'desc')
        
        query = Feedback.query
        
        if status:
            query = query.filter_by(rating=int(status))
        if category:
            query = query.filter_by(category=category)
            
        # Apply sorting
        if sort_order == 'desc':
            query = query.order_by(getattr(Feedback, sort_by).desc())
        else:
            query = query.order_by(getattr(Feedback, sort_by))
            
        feedback_list = query.all()
        
        return jsonify({
            'feedback': [f.to_dict() for f in feedback_list],
            'total': len(feedback_list)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@customers_bp.route('/<int:customer_id>/feedback', methods=['GET'])
@admin_required
def get_customer_feedback(customer_id):
    """Get feedback for a specific customer"""
    try:
        from app.models import Feedback
        
        feedback_list = Feedback.query.filter_by(customer_id=customer_id).order_by(Feedback.created_at.desc()).all()
        
        return jsonify({
            'feedback': [f.to_dict() for f in feedback_list],
            'total': len(feedback_list)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500