from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, Room, Booking, User, Payment, Branch
from app.admin.utils import admin_required
from datetime import datetime, timedelta
import json

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/stats', methods=['GET'])
@admin_required
def get_dashboard_stats():
    """Get comprehensive dashboard statistics"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        # Base queries
        room_query = Room.query
        booking_query = Booking.query
        customer_query = User.query.filter_by(role='customer')
        staff_query = User.query.filter_by(role='staff')
        payment_query = Payment.query
        
        # Apply branch filter if not super admin
        if user.role != 'admin':
            if user.branch_id:
                branch_id = user.branch_id
                room_query = room_query.filter_by(branch_id=branch_id)
                booking_query = booking_query.filter_by(branch_id=branch_id)
                # Customers are global, but maybe filter by bookings? For now keep global or filter if linked.
                # Staff linked to branch
                staff_query = staff_query.filter_by(branch_id=branch_id)
                payment_query = payment_query.filter_by(branch_id=branch_id)
        elif request.args.get('branch_id'):
            # Super admin filtering by specific branch
            branch_id = request.args.get('branch_id')
            room_query = room_query.filter_by(branch_id=branch_id)
            booking_query = booking_query.filter_by(branch_id=branch_id)
            staff_query = staff_query.filter_by(branch_id=branch_id)
            payment_query = payment_query.filter_by(branch_id=branch_id)

        # Room statistics
        total_rooms = room_query.count()
        available_rooms = room_query.filter_by(is_available=True).count()
        occupied_rooms = total_rooms - available_rooms
        
        # Booking statistics
        total_bookings = booking_query.count()
        pending_bookings = booking_query.filter_by(status='pending').count()
        confirmed_bookings = booking_query.filter_by(status='confirmed').count()
        checked_in_bookings = booking_query.filter_by(status='checked_in').count()
        checked_out_bookings = booking_query.filter_by(status='checked_out').count()
        cancelled_bookings = booking_query.filter_by(status='cancelled').count()
        
        # Customer statistics (Global for now, or could filter by having bookings in this branch)
        total_customers = customer_query.count()
        active_customers = customer_query.filter_by(is_active=True).count()
        
        # Staff statistics
        total_staff = staff_query.count()
        active_staff = staff_query.filter_by(is_active=True).count()
        
        # Revenue statistics
        completed_payments = payment_query.filter_by(payment_status='completed').all()
        total_revenue = sum(p.amount for p in completed_payments)

        # Monthly revenue (last 6 months)
        monthly_revenue = []
        for i in range(5, -1, -1):
            start_date = datetime.now().replace(day=1) - timedelta(days=30*i)
            end_date = (start_date + timedelta(days=32)).replace(day=1) - timedelta(days=1)
            
            monthly_payments = payment_query.filter(
                Payment.payment_status == 'completed',
                Payment.payment_date >= start_date,
                Payment.payment_date <= end_date
            ).all()
            
            monthly_total = sum(p.amount for p in monthly_payments)
            monthly_revenue.append({
                'month': start_date.strftime('%b %Y'),
                'revenue': monthly_total
            })
        
        response_data = {
            'stats': {
                'rooms': {
                    'total': total_rooms,
                    'available': available_rooms,
                    'occupied': occupied_rooms
                },
                'bookings': {
                    'total': total_bookings,
                    'pending': pending_bookings,
                    'confirmed': confirmed_bookings,
                    'checked_in': checked_in_bookings,
                    'checked_out': checked_out_bookings,
                    'cancelled': cancelled_bookings
                },
                'customers': {
                    'total': total_customers,
                    'active': active_customers
                },
                'staff': {
                    'total': total_staff,
                    'active': active_staff
                },
                'revenue': {
                    'total': total_revenue,
                    'monthly': monthly_revenue
                }
            }
        }

        # Add Branch Comparison if Super Admin
        if user.role == 'admin' and not request.args.get('branch_id'):
            branches = Branch.query.all()
            branch_revenue = []
            for branch in branches:
                revenue = db.session.query(db.func.sum(Payment.amount)).filter(
                    Payment.branch_id == branch.id,
                    Payment.payment_status == 'completed'
                ).scalar() or 0
                branch_revenue.append({
                    'name': branch.name,
                    'revenue': revenue
                })
            response_data['branch_comparison'] = sorted(branch_revenue, key=lambda x: x['revenue'], reverse=True)

        return jsonify(response_data), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@dashboard_bp.route('/charts/booking-trends', methods=['GET'])
@admin_required
def get_booking_trends():
    """Get booking trends data for charts"""
    try:
        days = int(request.args.get('days', 30))
        start_date = datetime.now() - timedelta(days=days)
        
        # Branch Filtering
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        query_base = Booking.query
        if user.role != 'admin':
            if user.branch_id:
                query_base = query_base.filter_by(branch_id=user.branch_id)
        elif request.args.get('branch_id'):
            query_base = query_base.filter_by(branch_id=request.args.get('branch_id'))

        # Daily booking counts
        daily_bookings = []
        for i in range(days):
            date = start_date + timedelta(days=i)
            next_date = date + timedelta(days=1)
            
            count = query_base.filter(
                Booking.created_at >= date,
                Booking.created_at < next_date
            ).count()
            
            daily_bookings.append({
                'date': date.strftime('%Y-%m-%d'),
                'count': count
            })
        
        return jsonify({
            'daily_bookings': daily_bookings
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@dashboard_bp.route('/charts/revenue-trends', methods=['GET'])
@admin_required
def get_revenue_trends():
    """Get revenue trends data for charts"""
    try:
        months = int(request.args.get('months', 12))
        
        # Branch Filtering
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        query_base = Payment.query
        if user.role != 'admin':
            if user.branch_id:
                query_base = query_base.filter_by(branch_id=user.branch_id)
        elif request.args.get('branch_id'):
            query_base = query_base.filter_by(branch_id=request.args.get('branch_id'))

        # Monthly revenue
        monthly_revenue = []
        for i in range(months-1, -1, -1):
            start_date = datetime.now().replace(day=1) - timedelta(days=30*i)
            end_date = (start_date + timedelta(days=32)).replace(day=1) - timedelta(days=1)
            
            monthly_payments = query_base.filter(
                Payment.payment_status == 'completed',
                Payment.payment_date >= start_date,
                Payment.payment_date <= end_date
            ).all()
            
            monthly_total = sum(p.amount for p in monthly_payments)
            
            monthly_revenue.append({
                'month': start_date.strftime('%b %Y'),
                'revenue': monthly_total
            })
        
        return jsonify({
            'monthly_revenue': monthly_revenue
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500