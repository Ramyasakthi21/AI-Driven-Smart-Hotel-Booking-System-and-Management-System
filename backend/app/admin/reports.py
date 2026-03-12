from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, Report, Booking, User, Room, Payment, Feedback
from app.admin.utils import admin_required
from datetime import datetime, timedelta
import json

reports_bp = Blueprint('reports', __name__)

@reports_bp.route('/bookings', methods=['GET'])
@admin_required
def get_booking_report():
    """Generate booking report with filters"""
    try:
        # Get parameters
        date_from = request.args.get('date_from')
        date_to = request.args.get('date_to')
        status = request.args.get('status', '')
        room_type = request.args.get('room_type', '')
        branch_id = request.args.get('branch_id', '')
        
        # Build query
        query = Booking.query
        
        if branch_id:
            query = query.filter_by(branch_id=branch_id)
        
        if date_from:
            query = query.filter(Booking.created_at >= datetime.strptime(date_from, '%Y-%m-%d'))
        
        if date_to:
            # Include the full end day by adding 1 day to the end date
            end_date = datetime.strptime(date_to, '%Y-%m-%d') + timedelta(days=1)
            query = query.filter(Booking.created_at < end_date)
        
        if status:
            query = query.filter(Booking.status.ilike(status))
        
        if room_type:
            query = query.join(Room).filter(Room.room_type == room_type)
        
        bookings = query.order_by(Booking.created_at.desc()).all()
        
        # Generate report data
        report_data = {
            'total_bookings': len(bookings),
            'date_range': {
                'from': date_from,
                'to': date_to
            },
            'filters_applied': {
                'status': status,
                'room_type': room_type,
                'branch_id': branch_id
            }
        }

        # Branch breakdown (for comparison if no branch selected)
        if not branch_id:
            from app.models import Branch
            branches = Branch.query.all()
            branch_breakdown = []
            for branch in branches:
                branch_bookings = [b for b in bookings if b.branch_id == branch.id]
                branch_breakdown.append({
                    'id': branch.id,
                    'name': branch.name,
                    'revenue': sum(b.total_amount for b in branch_bookings), # Keep for comparison component compatibility
                    'count': len(branch_bookings)
                })
            branch_breakdown.sort(key=lambda x: x['count'], reverse=True)
            report_data['branch_breakdown'] = branch_breakdown
        
        # Status breakdown
        status_counts = {}
        for booking in bookings:
            status_counts[booking.status] = status_counts.get(booking.status, 0) + 1
        report_data['status_breakdown'] = status_counts
        
        # Room type breakdown
        room_type_counts = {}
        for booking in bookings:
            if booking.room:
                rtype = booking.room.room_type
                room_type_counts[rtype] = room_type_counts.get(rtype, 0) + 1
        report_data['room_type_breakdown'] = room_type_counts
        
        # Daily booking counts
        daily_counts = {}
        for booking in bookings:
            date_key = booking.created_at.date().isoformat()
            daily_counts[date_key] = daily_counts.get(date_key, 0) + 1
        report_data['daily_bookings'] = daily_counts
        
        # Create report record
        admin_id = get_jwt_identity()
        report = Report(
            report_type='booking',
            title=f'Booking Report - {datetime.now().strftime("%Y-%m-%d")}',
            data=json.dumps(report_data),
            generated_by=admin_id
        )
        
        db.session.add(report)
        db.session.commit()
        
        return jsonify({
            'report': report_data,
            'report_id': report.id,
            'generated_at': report.generated_at.isoformat()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@reports_bp.route('/payments', methods=['GET'])
@admin_required
def get_payment_report():
    """Generate payment report"""
    try:
        # Get parameters
        date_from = request.args.get('date_from')
        date_to = request.args.get('date_to')
        status = request.args.get('status', 'completed')
        method = request.args.get('method', '')
        branch_id = request.args.get('branch_id', '')
        
        # Build query
        query = Payment.query
        
        if branch_id:
            query = query.filter_by(branch_id=branch_id)
        
        if status:
            query = query.filter(Payment.payment_status.ilike(status))
        
        if date_from:
            query = query.filter(Payment.payment_date >= datetime.strptime(date_from, '%Y-%m-%d'))
        
        if date_to:
            # Include the full end day
            end_date = datetime.strptime(date_to, '%Y-%m-%d') + timedelta(days=1)
            query = query.filter(Payment.payment_date < end_date)
        
        if method:
            query = query.filter_by(payment_method=method)
        
        payments = query.order_by(Payment.payment_date.desc()).all()
        
        # Generate report data
        total_amount = sum(p.amount for p in payments)
        report_data = {
            'total_payments': len(payments),
            'total_amount': round(total_amount, 2),
            'average_payment': round(total_amount / len(payments), 2) if payments else 0,
            'date_range': {
                'from': date_from,
                'to': date_to
            },
            'filters_applied': {
                'status': status,
                'method': method,
                'branch_id': branch_id
            }
        }

        # Branch breakdown (for comparison if no branch selected)
        if not branch_id:
            from app.models import Branch
            branches = Branch.query.all()
            branch_breakdown = []
            for branch in branches:
                branch_payments = [p for p in payments if p.branch_id == branch.id]
                branch_total = sum(p.amount for p in branch_payments)
                branch_breakdown.append({
                    'id': branch.id,
                    'name': branch.name,
                    'revenue': round(branch_total, 2),
                    'count': len(branch_payments)
                })
            # Sort by revenue (descending)
            branch_breakdown.sort(key=lambda x: x['revenue'], reverse=True)
            report_data['branch_breakdown'] = branch_breakdown
        
        # Method breakdown
        method_totals = {}
        method_counts = {}
        for payment in payments:
            method = payment.payment_method
            method_totals[method] = method_totals.get(method, 0) + payment.amount
            method_counts[method] = method_counts.get(method, 0) + 1
        
        report_data['method_breakdown'] = {
            method: {
                'count': method_counts[method],
                'total': round(method_totals[method], 2),
                'average': round(method_totals[method] / method_counts[method], 2)
            }
            for method in method_totals
        }
        
        # Daily payment totals
        daily_totals = {}
        for payment in payments:
            if payment.payment_date:
                date_key = payment.payment_date.date().isoformat()
                daily_totals[date_key] = daily_totals.get(date_key, 0) + payment.amount
        
        report_data['daily_totals'] = {
            date: round(amount, 2) for date, amount in daily_totals.items()
        }
        
        # Create report record
        admin_id = get_jwt_identity()
        report = Report(
            report_type='payment',
            title=f'Payment Report - {datetime.now().strftime("%Y-%m-%d")}',
            data=json.dumps(report_data),
            generated_by=admin_id
        )
        
        db.session.add(report)
        db.session.commit()
        
        return jsonify({
            'report': report_data,
            'report_id': report.id,
            'generated_at': report.generated_at.isoformat()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@reports_bp.route('/customers', methods=['GET'])
@admin_required
def get_customer_report():
    """Generate customer report"""
    try:
        # Get parameters
        date_from = request.args.get('date_from')
        date_to = request.args.get('date_to')
        status = request.args.get('status', '').lower()  # active, inactive
        branch_id = request.args.get('branch_id', '')
        
        # Get customers role
        customer_query = User.query.filter_by(role='customer')
        
        if status:
            is_active = status == 'active'
            customer_query = customer_query.filter_by(is_active=is_active)
        
        if date_from:
            customer_query = customer_query.filter(User.created_at >= datetime.strptime(date_from, '%Y-%m-%d'))
        
        if date_to:
            end_date = datetime.strptime(date_to, '%Y-%m-%d') + timedelta(days=1)
            customer_query = customer_query.filter(User.created_at < end_date)
            
        customers = customer_query.all()
        
        # If branch_id is provided, filter customers who have at least one booking at this branch
        if branch_id:
            branch_customers_ids = db.session.query(Booking.customer_id).filter_by(branch_id=branch_id).distinct().all()
            branch_customers_ids = [c[0] for c in branch_customers_ids]
            customers = [c for c in customers if c.id in branch_customers_ids]
        
        # Generate report data
        report_data = {
            'total_customers': len(customers),
            'active_customers': len([c for c in customers if c.is_active]),
            'inactive_customers': len([c for c in customers if not c.is_active]),
            'date_range': {
                'from': date_from,
                'to': date_to
            },
            'filters_applied': {
                'status': status,
                'branch_id': branch_id
            }
        }
        
        # Booking statistics per customer
        customer_details = []
        for customer in customers:
            booking_query = Booking.query.filter_by(customer_id=customer.id)
            if branch_id:
                booking_query = booking_query.filter_by(branch_id=branch_id)
            
            customer_bookings = booking_query.all()
            total_spent = sum(b.total_amount for b in customer_bookings if b.payment_status and b.payment_status.lower() == 'completed')
            
            customer_details.append({
                'customer_id': customer.id,
                'full_name': customer.full_name,
                'email': customer.email,
                'total_bookings': len(customer_bookings),
                'total_spent': round(total_spent, 2),
                'is_active': customer.is_active,
                'created_at': customer.created_at.isoformat()
            })
        
        # Sort by total spent (descending)
        customer_details.sort(key=lambda x: x['total_spent'], reverse=True)
        report_data['customer_details'] = customer_details
        report_data['top_customers'] = customer_details[:10]

        # Branch breakdown for customers
        if not branch_id:
            from app.models import Branch
            branches = Branch.query.all()
            branch_breakdown = []
            for branch in branches:
                # Customers associated with this branch (via bookings)
                b_cust_ids = db.session.query(Booking.customer_id).filter_by(branch_id=branch.id).distinct().all()
                b_cust_ids = [cid[0] for cid in b_cust_ids]
                branch_breakdown.append({
                    'id': branch.id,
                    'name': branch.name,
                    'revenue': sum(b.total_amount for b in Booking.query.filter_by(branch_id=branch.id).all() if b.payment_status=='completed'),
                    'count': len(b_cust_ids)
                })
            branch_breakdown.sort(key=lambda x: x['revenue'], reverse=True)
            report_data['branch_breakdown'] = branch_breakdown
        
        # Create report record
        admin_id = get_jwt_identity()
        report = Report(
            report_type='customer',
            title=f'Customer Report - {datetime.now().strftime("%Y-%m-%d")}',
            data=json.dumps(report_data),
            generated_by=admin_id
        )
        
        db.session.add(report)
        db.session.commit()
        
        return jsonify({
            'report': report_data,
            'report_id': report.id,
            'generated_at': report.generated_at.isoformat()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@reports_bp.route('/occupancy', methods=['GET'])
@admin_required
def get_occupancy_report():
    """Generate room occupancy report"""
    try:
        # Get parameters
        date_from = request.args.get('date_from')
        date_to = request.args.get('date_to')
        room_type = request.args.get('room_type', '')
        branch_id = request.args.get('branch_id', '')
        
        # Get rooms
        room_query = Room.query
        if branch_id:
            room_query = room_query.filter_by(branch_id=branch_id)
        if room_type:
            room_query = room_query.filter_by(room_type=room_type)
        
        rooms = room_query.all()
        total_rooms = len(rooms)
        
        # Get bookings in date range
        booking_query = Booking.query.filter(
            Booking.status.in_(['confirmed', 'checked_in', 'checked_out'])
        )
        
        if branch_id:
            booking_query = booking_query.filter_by(branch_id=branch_id)
        
        if date_from:
            booking_query = booking_query.filter(Booking.check_in_date >= datetime.strptime(date_from, '%Y-%m-%d'))
        
        if date_to:
            booking_query = booking_query.filter(Booking.check_out_date <= datetime.strptime(date_to, '%Y-%m-%d'))
        
        bookings = booking_query.all()
        
        # Calculate occupancy
        total_booking_days = 0
        total_available_days = 0
        
        if date_from and date_to:
            period_start = datetime.strptime(date_from, '%Y-%m-%d')
            period_end = datetime.strptime(date_to, '%Y-%m-%d')
            period_days = (period_end - period_start).days
            total_available_days = total_rooms * period_days if period_days > 0 else 0
            
            for booking in bookings:
                if booking.check_in_date and booking.check_out_date:
                    start = max(booking.check_in_date, period_start.date())
                    end = min(booking.check_out_date, period_end.date())
                    if start < end:
                        total_booking_days += (end - start).days
        
        occupancy_rate = (total_booking_days / total_available_days * 100) if total_available_days > 0 else 0
        
        report_data = {
            'total_rooms': total_rooms,
            'occupied_room_days': total_booking_days,
            'available_room_days': total_available_days,
            'occupancy_rate': round(occupancy_rate, 2),
            'date_range': {
                'from': date_from,
                'to': date_to
            },
            'filters_applied': {
                'room_type': room_type,
                'branch_id': branch_id
            }
        }

        # Branch breakdown for occupancy
        if not branch_id:
            from app.models import Branch
            branches = Branch.query.all()
            branch_breakdown = []
            for branch in branches:
                b_rooms = Room.query.filter_by(branch_id=branch.id).all()
                b_bookings = [b for b in bookings if b.branch_id == branch.id]
                
                b_total_rooms = len(b_rooms)
                b_occ_days = 0
                if date_from and date_to:
                    p_start = datetime.strptime(date_from, '%Y-%m-%d')
                    p_end = datetime.strptime(date_to, '%Y-%m-%d')
                    p_days = (p_end - p_start).days
                    b_avail_days = b_total_rooms * p_days if p_days > 0 else 0
                    
                    for b in b_bookings:
                        if b.check_in_date and b.check_out_date:
                            s = max(b.check_in_date, p_start.date())
                            e = min(b.check_out_date, p_end.date())
                            if s < e:
                                b_occ_days += (e - s).days
                    
                    b_rate = (b_occ_days / b_avail_days * 100) if b_avail_days > 0 else 0
                else:
                    b_rate = 0

                branch_breakdown.append({
                    'id': branch.id,
                    'name': branch.name,
                    'revenue': b_rate, # Use revenue field for occupancy % to reuse component scaling
                    'count': b_total_rooms
                })
            branch_breakdown.sort(key=lambda x: x['revenue'], reverse=True)
            report_data['branch_breakdown'] = branch_breakdown
        
        # Room type occupancy
        room_type_occupancy = {}
        if date_from and date_to:
            period_start = datetime.strptime(date_from, '%Y-%m-%d')
            period_end = datetime.strptime(date_to, '%Y-%m-%d')
            period_days = (period_end - period_start).days
            for room in rooms:
                type_bookings = [b for b in bookings if b.room_id == room.id]
                type_occupied_days = sum(
                    (min(b.check_out_date, period_end.date()) - max(b.check_in_date, period_start.date())).days
                    for b in type_bookings
                    if b.check_in_date and b.check_out_date and 
                    max(b.check_in_date, period_start.date()) < min(b.check_out_date, period_end.date())
                )
                
                if room.room_type not in room_type_occupancy:
                    room_type_occupancy[room.room_type] = {
                        'rooms': 0,
                        'occupied_days': 0,
                        'available_days': 0,
                        'occupancy_rate': 0
                    }
                
                room_type_occupancy[room.room_type]['rooms'] += 1
                room_type_occupancy[room.room_type]['occupied_days'] += type_occupied_days
                room_type_occupancy[room.room_type]['available_days'] += period_days
            
            # Finalize type rates
            for data in room_type_occupancy.values():
                if data['available_days'] > 0:
                    data['occupancy_rate'] = round(data['occupied_days'] / data['available_days'] * 100, 2)
        
        report_data['room_type_occupancy'] = room_type_occupancy
        
        # Create report record
        admin_id = get_jwt_identity()
        report = Report(
            report_type='occupancy',
            title=f'Occupancy Report - {datetime.now().strftime("%Y-%m-%d")}',
            data=json.dumps(report_data),
            generated_by=admin_id
        )
        
        db.session.add(report)
        db.session.commit()
        
        return jsonify({
            'report': report_data,
            'report_id': report.id,
            'generated_at': report.generated_at.isoformat()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@reports_bp.route('/generated', methods=['GET'])
@admin_required
def get_generated_reports():
    """Get list of previously generated reports"""
    try:
        reports = Report.query.order_by(Report.generated_at.desc()).all()
        
        report_list = []
        for report in reports:
            report_list.append({
                'id': report.id,
                'report_type': report.report_type,
                'title': report.title,
                'generated_at': report.generated_at.isoformat(),
                'generated_by': report.generated_by
            })
        
        return jsonify({
            'reports': report_list,
            'total': len(report_list)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@reports_bp.route('/<int:report_id>', methods=['GET'])
@admin_required
def get_report_details(report_id):
    """Get details of a specific report"""
    try:
        report = Report.query.get(report_id)
        if not report:
            return jsonify({'error': 'Report not found'}), 404
        
        report_data = report.to_dict()
        report_data['data'] = json.loads(report.data) if report.data else {}
        
        return jsonify(report_data), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500