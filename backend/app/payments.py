from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, User, Booking, Payment, Invoice, Room
from datetime import datetime
import random
import string

payments_bp = Blueprint('customer_payments', __name__)

def generate_invoice_number():
    """Generate unique invoice number"""
    timestamp = datetime.now().strftime('%Y%m')
    random_str = ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))
    return f"INV-{timestamp}-{random_str}"

@payments_bp.route('/initiate', methods=['POST'])
@jwt_required()
def initiate_payment():
    """Initiate payment for a booking"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        booking_id = data.get('booking_id')
        payment_method = data.get('payment_method', 'card')
        
        booking = Booking.query.filter_by(id=booking_id, customer_id=user_id).first()
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        if booking.payment_status == 'completed':
            return jsonify({'error': 'Payment already completed'}), 400
        
        # In a real scenario, this would interact with a payment gateway (Stripe, Razorpay, etc.)
        # Here we simulate the initiation by returning a response with a "payment_url" or "session_id"
        
        # We can create a pending payment record
        transaction_id = f"TXN{datetime.now().strftime('%Y%m%d%H%M%S')}{random.randint(1000, 9999)}"
        
        payment = Payment(
            booking_id=booking.id,
            transaction_id=transaction_id,
            amount=booking.total_amount,
            payment_method=payment_method,
            payment_status='pending',
            created_at=datetime.utcnow()
        )
        
        db.session.add(payment)
        db.session.commit()
        
        return jsonify({
            'message': 'Payment initiated',
            'transaction_id': transaction_id,
            'amount': booking.total_amount,
            'booking_id': booking.id,
            'status': 'pending'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@payments_bp.route('/verify', methods=['POST'])
@jwt_required()
def verify_payment():
    """Verify payment status (Simulated)"""
    try:
        data = request.get_json()
        transaction_id = data.get('transaction_id')
        success = data.get('success', True) # Simulated gateway response
        
        payment = Payment.query.filter_by(transaction_id=transaction_id).first()
        if not payment:
            return jsonify({'error': 'Payment record not found'}), 404
        
        booking = Booking.query.get(payment.booking_id)
        
        if success:
            payment.payment_status = 'completed'
            payment.payment_date = datetime.utcnow()
            
            booking.payment_status = 'completed'
            booking.payment_method = payment.payment_method
            booking.status = 'confirmed'
            
            # Generate Invoice
            base_amount = booking.total_amount / 1.12 # Assuming 12% tax
            tax_amount = booking.total_amount - base_amount
            
            invoice = Invoice(
                invoice_number=generate_invoice_number(),
                booking_id=booking.id,
                customer_id=booking.customer_id,
                base_amount=round(base_amount, 2),
                tax_amount=round(tax_amount, 2),
                total_amount=booking.total_amount,
                status='paid',
                issue_date=datetime.utcnow()
            )
            
            db.session.add(invoice)
            db.session.commit()
            
            return jsonify({
                'message': 'Payment verified and invoice generated',
                'payment': payment.to_dict(),
                'invoice': invoice.to_dict(),
                'booking': booking.to_dict()
            }), 200
        else:
            payment.payment_status = 'failed'
            db.session.commit()
            return jsonify({'error': 'Payment failed', 'status': 'failed'}), 400
            
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@payments_bp.route('/invoices/<int:booking_id>', methods=['GET'])
@jwt_required()
def get_invoice(booking_id):
    """Retrieve invoice for a specific booking"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        # Customers can only see their own invoices
        # Admin/Manager can see any invoice
        query = Invoice.query.filter_by(booking_id=booking_id)
        
        if user.role == 'customer':
            query = query.filter_by(customer_id=user_id)
        elif user.role not in ['admin', 'manager']:
            return jsonify({'error': 'Unauthorized access'}), 403
            
        invoice = query.first()
        if not invoice:
            return jsonify({'error': 'Invoice not found'}), 404
            
        return jsonify({'invoice': invoice.to_dict()}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@payments_bp.route('/my-payments', methods=['GET'])
@jwt_required()
def get_my_payments():
    """Get all payments for the current customer"""
    try:
        user_id = get_jwt_identity()
        
        # Get all bookings with payments for this customer
        bookings = Booking.query.filter_by(customer_id=user_id).all()
        
        payments_list = []
        for booking in bookings:
            # Only include bookings that have payment records
            payment = Payment.query.filter_by(booking_id=booking.id).first()
            if payment:
                payment_data = {
                    'id': booking.id,
                    'booking_id': booking.booking_id,
                    'room_type': booking.room.room_type if booking.room else None,
                    'room_number': booking.room.room_number if booking.room else None,
                    'amount': payment.amount,
                    'payment_status': payment.payment_status,
                    'payment_method': payment.payment_method,
                    'payment_date': payment.payment_date.isoformat() if payment.payment_date else payment.created_at.isoformat(),
                    'check_in_date': booking.check_in_date.isoformat(),
                    'check_out_date': booking.check_out_date.isoformat(),
                    'transaction_id': payment.transaction_id
                }
                payments_list.append(payment_data)
        
        return jsonify({
            'payments': payments_list,
            'total': len(payments_list)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
