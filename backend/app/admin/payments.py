from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, Payment, Booking, User, Room
from app.admin.utils import admin_required
from datetime import datetime

payments_bp = Blueprint('payments', __name__)

@payments_bp.route('/', methods=['GET'])
@admin_required
def get_all_payments():
    """Get all payments with filtering"""
    try:
        search = request.args.get('search', '')
        status = request.args.get('status', '')  # pending, completed, refunded
        method = request.args.get('method', '')  # credit_card, debit_card, cash, etc.
        date_from = request.args.get('date_from', '')
        date_to = request.args.get('date_to', '')
        sort_by = request.args.get('sort_by', 'created_at')
        sort_order = request.args.get('sort_order', 'desc')
        
        query = Payment.query
        
        # Apply filters
        if search:
            query = query.join(Booking).join(User).join(Room)
            query = query.filter(
                db.or_(
                    User.full_name.ilike(f'%{search}%'),
                    User.email.ilike(f'%{search}%'),
                    Room.room_number.ilike(f'%{search}%'),
                    Payment.transaction_id.ilike(f'%{search}%')
                )
            )
        
        if status:
            query = query.filter_by(payment_status=status)
        
        if method:
            query = query.filter_by(payment_method=method)
        
        if date_from:
            query = query.filter(Payment.payment_date >= datetime.strptime(date_from, '%Y-%m-%d'))
        
        if date_to:
            query = query.filter(Payment.payment_date <= datetime.strptime(date_to, '%Y-%m-%d'))
        
        # Apply sorting
        if sort_order == 'desc':
            query = query.order_by(getattr(Payment, sort_by).desc())
        else:
            query = query.order_by(getattr(Payment, sort_by))
        
        payments = query.all()
        
        # Enrich payment data
        payment_data = []
        for payment in payments:
            payment_dict = payment.to_dict()
            
            # Add booking details
            if payment.booking:
                payment_dict['booking_id'] = payment.booking.booking_id
                payment_dict['customer_name'] = payment.booking.customer.full_name if payment.booking.customer else None
                payment_dict['customer_email'] = payment.booking.customer.email if payment.booking.customer else None
                payment_dict['room_number'] = payment.booking.room.room_number if payment.booking.room else None
                payment_dict['check_in_date'] = payment.booking.check_in_date.isoformat() if payment.booking.check_in_date else None
                payment_dict['check_out_date'] = payment.booking.check_out_date.isoformat() if payment.booking.check_out_date else None
            else:
                payment_dict['booking_id'] = None
                payment_dict['customer_name'] = None
                payment_dict['customer_email'] = None
                payment_dict['room_number'] = None
                payment_dict['check_in_date'] = None
                payment_dict['check_out_date'] = None
            
            payment_data.append(payment_dict)
        
        # Get payment statistics
        total_payments = Payment.query.count()
        completed_payments = Payment.query.filter_by(payment_status='completed').count()
        pending_payments = Payment.query.filter_by(payment_status='pending').count()
        refunded_payments = Payment.query.filter_by(payment_status='refunded').count()
        
        # Calculate total revenue
        completed_payment_objects = Payment.query.filter_by(payment_status='completed').all()
        total_revenue = sum(p.amount for p in completed_payment_objects)
        
        return jsonify({
            'payments': payment_data,
            'total': len(payment_data),
            'statistics': {
                'total_payments': total_payments,
                'completed': completed_payments,
                'pending': pending_payments,
                'refunded': refunded_payments,
                'total_revenue': round(total_revenue, 2)
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@payments_bp.route('/<int:payment_id>', methods=['GET'])
@admin_required
def get_payment_details(payment_id):
    """Get detailed payment information"""
    try:
        payment = Payment.query.get(payment_id)
        if not payment:
            return jsonify({'error': 'Payment not found'}), 404
        
        payment_data = payment.to_dict()
        
        # Add booking details
        if payment.booking:
            booking = payment.booking
            payment_data['booking_details'] = {
                'id': booking.id,
                'booking_id': booking.booking_id,
                'status': booking.status,
                'check_in_date': booking.check_in_date.isoformat() if booking.check_in_date else None,
                'check_out_date': booking.check_out_date.isoformat() if booking.check_out_date else None,
                'num_guests': booking.num_guests,
                'special_requests': booking.special_requests
            }
            
            # Add customer details
            if booking.customer:
                payment_data['customer_details'] = {
                    'id': booking.customer.id,
                    'full_name': booking.customer.full_name,
                    'email': booking.customer.email,
                    'phone': booking.customer.phone
                }
            else:
                payment_data['customer_details'] = None
            
            # Add room details
            if booking.room:
                payment_data['room_details'] = {
                    'id': booking.room.id,
                    'room_number': booking.room.room_number,
                    'room_type': booking.room.room_type,
                    'price': booking.room.price
                }
            else:
                payment_data['room_details'] = None
        else:
            payment_data['booking_details'] = None
            payment_data['customer_details'] = None
            payment_data['room_details'] = None
        
        return jsonify(payment_data), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@payments_bp.route('/<int:payment_id>/status', methods=['PUT'])
@admin_required
def update_payment_status(payment_id):
    """Update payment status"""
    try:
        payment = Payment.query.get(payment_id)
        if not payment:
            return jsonify({'error': 'Payment not found'}), 404
        
        data = request.get_json()
        if 'payment_status' not in data:
            return jsonify({'error': 'payment_status field required'}), 400
        
        new_status = data['payment_status']
        old_status = payment.payment_status
        
        # Validate status transition
        valid_transitions = {
            'pending': ['completed', 'refunded'],
            'completed': ['refunded'],
            'refunded': []
        }
        
        if new_status not in valid_transitions.get(old_status, []):
            return jsonify({
                'error': f'Invalid status transition from {old_status} to {new_status}'
            }), 400
        
        payment.payment_status = new_status
        payment.payment_date = datetime.utcnow() if new_status == 'completed' else payment.payment_date
        
        db.session.commit()
        
        return jsonify({
            'message': 'Payment status updated successfully',
            'payment': payment.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@payments_bp.route('/statistics', methods=['GET'])
@admin_required
def get_payment_statistics():
    """Get payment statistics and analytics"""
    try:
        from datetime import timedelta
        
        # Get date range parameters
        days = int(request.args.get('days', 30))
        months = int(request.args.get('months', 12))
        start_date = datetime.now() - timedelta(days=days)
        
        # Overall statistics
        total_payments = Payment.query.count()
        
        # Status breakdown
        status_stats = {}
        for status in ['pending', 'completed', 'refunded']:
            count = Payment.query.filter_by(payment_status=status).count()
            status_stats[status] = count
        
        # Method breakdown
        methods = db.session.query(
            Payment.payment_method,
            db.func.count(Payment.id).label('count'),
            db.func.sum(Payment.amount).label('total')
        ).group_by(Payment.payment_method).all()
        
        method_stats = []
        for method, count, total in methods:
            method_stats.append({
                'method': method,
                'count': count,
                'total': round(float(total) if total else 0, 2)
            })
        
        # Revenue statistics
        completed_payments = Payment.query.filter(
            Payment.payment_status == 'completed',
            Payment.payment_date >= start_date if start_date else None
        ).all()
        
        total_revenue = sum(p.amount for p in completed_payments)
        average_payment = total_revenue / len(completed_payments) if completed_payments else 0
        
        # Daily revenue trend
        daily_revenue = []
        for i in range(days):
            date = start_date + timedelta(days=i)
            next_date = date + timedelta(days=1)
            
            day_payments = Payment.query.filter(
                Payment.payment_status == 'completed',
                Payment.payment_date >= date,
                Payment.payment_date < next_date
            ).all()
            
            day_total = sum(p.amount for p in day_payments)
            
            daily_revenue.append({
                'date': date.strftime('%Y-%m-%d'),
                'revenue': round(day_total, 2),
                'count': len(day_payments)
            })
        
        # Monthly revenue trend
        monthly_revenue = []
        for i in range(months-1, -1, -1):
            month_start = datetime.now().replace(day=1) - timedelta(days=30*i)
            month_end = (month_start + timedelta(days=32)).replace(day=1) - timedelta(days=1)
            
            month_payments = Payment.query.filter(
                Payment.payment_status == 'completed',
                Payment.payment_date >= month_start,
                Payment.payment_date <= month_end
            ).all()
            
            month_total = sum(p.amount for p in month_payments)
            
            monthly_revenue.append({
                'month': month_start.strftime('%b %Y'),
                'revenue': round(month_total, 2),
                'count': len(month_payments)
            })
        
        return jsonify({
            'statistics': {
                'total_payments': total_payments,
                'status_breakdown': status_stats,
                'method_breakdown': method_stats,
                'revenue': {
                    'total': round(total_revenue, 2),
                    'average_payment': round(average_payment, 2)
                }
            },
            'trends': {
                'daily_revenue': daily_revenue,
                'monthly_revenue': monthly_revenue
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@payments_bp.route('/refund/<int:payment_id>', methods=['POST'])
@admin_required
def refund_payment(payment_id):
    """Process payment refund"""
    try:
        payment = Payment.query.get(payment_id)
        if not payment:
            return jsonify({'error': 'Payment not found'}), 404
        
        if payment.payment_status != 'completed':
            return jsonify({
                'error': 'Can only refund completed payments'
            }), 400
        
        # Update payment status
        payment.payment_status = 'refunded'
        payment.payment_date = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'message': 'Payment refunded successfully',
            'payment': payment.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500