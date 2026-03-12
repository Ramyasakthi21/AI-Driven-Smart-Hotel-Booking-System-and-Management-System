from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, Feedback, User, Branch, Booking
from app.admin.utils import admin_required
from sqlalchemy import func
from datetime import datetime, timedelta

feedback_analytics_bp = Blueprint('feedback_analytics', __name__)

@feedback_analytics_bp.route('/insights', methods=['GET'])
@admin_required
def get_feedback_insights():
    """Get AI-powered feedback insights and priority alerts"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        # Base query
        query = Feedback.query
        
        # Branch filtering
        if user.role != 'admin' and user.branch_id:
            # Filter feedback by bookings in this branch
            query = query.join(Booking).filter(Booking.branch_id == user.branch_id)
        
        # Statistics
        total_complaints = query.count()
        high_priority = query.filter_by(severity='High').all()
        medium_priority_count = query.filter_by(severity='Medium').count()
        low_priority_count = query.filter_by(severity='Low').count()
        
        # Severity distribution
        severity_dist = [
            {'name': 'High Priority', 'count': len(high_priority), 'color': '#ef4444'},
            {'name': 'Medium Priority', 'count': medium_priority_count, 'color': '#f59e0b'},
            {'name': 'Low Priority', 'count': low_priority_count, 'color': '#10b981'}
        ]
        
        # Category analysis
        category_stats = db.session.query(
            Feedback.category, 
            func.count(Feedback.id)
        ).group_by(Feedback.category).all()
        
        categories = [{'category': c, 'count': count} for c, count in category_stats]
        
        # Recent Alerts (High Priority)
        alerts = []
        for f in high_priority[:10]: # Top 10 recent high priority
            alerts.append({
                'id': f.id,
                'customer_name': f.customer.full_name,
                'issue': f.comment[:100] + '...' if len(f.comment) > 100 else f.comment,
                'category': f.category,
                'timestamp': f.created_at.isoformat() + 'Z',
                'branch': f.booking.branch.name if f.booking and f.booking.branch else "N/A"
            })
            
        # Average Sentiment
        avg_sentiment = db.session.query(func.avg(Feedback.sentiment_score)).scalar() or 0
        
        return jsonify({
            'summary': {
                'total': total_complaints,
                'high_priority_count': len(high_priority),
                'avg_sentiment': round(float(avg_sentiment), 2)
            },
            'severity_distribution': severity_dist,
            'category_distribution': categories,
            'alerts': sorted(alerts, key=lambda x: x['timestamp'], reverse=True)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@feedback_analytics_bp.route('/all', methods=['GET'])
@admin_required
def get_all_feedback():
    """Get all feedback with AI analysis details"""
    try:
        severity = request.args.get('severity')
        category = request.args.get('category')
        status = request.args.get('status')
        
        query = Feedback.query
        
        if severity:
            query = query.filter_by(severity=severity)
        if category:
            query = query.filter_by(category=category)
        if status:
            query = query.filter_by(status=status)
            
        feedback_list = query.order_by(Feedback.created_at.desc()).all()
        
        return jsonify({
            'feedback': [f.to_dict() for f in feedback_list],
            'count': len(feedback_list)
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@feedback_analytics_bp.route('/<int:feedback_id>/resolve', methods=['PUT'])
@admin_required
def resolve_feedback(feedback_id):
    """Mark a complaint or feedback as resolved"""
    try:
        f = Feedback.query.get(feedback_id)
        if not f:
            return jsonify({'error': 'Feedback not found'}), 404
        
        f.status = 'resolved'
        db.session.commit()
        
        return jsonify({
            'message': 'Issue marked as resolved',
            'feedback': f.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
