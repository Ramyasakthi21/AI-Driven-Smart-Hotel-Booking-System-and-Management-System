from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, Room, PricingHistory, Branch, Booking
from app.services.pricing_engine import PricingEngine
from datetime import datetime
from app.admin.utils import admin_required

pricing_bp = Blueprint('pricing', __name__)
engine = PricingEngine()

@pricing_bp.route('/calculate', methods=['POST'])
@jwt_required()
@admin_required
def calculate_prices():
    """Triggers ML training (if needed) and recalculates all room prices."""
    try:
        # Engine handles training and update logic
        updates = engine.update_room_prices()
        
        return jsonify({
            'message': f'Pricing updated for {len(updates)} rooms.',
            'updates': updates,
            'status': 'success'
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@pricing_bp.route('/history', methods=['GET'])
@jwt_required()
@admin_required
def get_pricing_history():
    """Fetch recent pricing changes."""
    try:
        limit = request.args.get('limit', 50)
        history = PricingHistory.query.order_by(PricingHistory.timestamp.desc()).limit(limit).all()
        
        # Enrich with room details manually if needed or via relationship
        data = []
        for h in history:
            item = h.to_dict()
            if h.room:
                item['room_number'] = h.room.room_number
                item['room_type'] = h.room.room_type
                try:
                    item['branch_name'] = h.room.branch.name if h.room.branch else "Unknown"
                except Exception:
                    item['branch_name'] = "Unknown"
            else:
                item['room_number'] = "N/A"
            data.append(item)
            
        return jsonify({'history': data}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@pricing_bp.route('/stats', methods=['GET'])
@admin_required
def get_pricing_stats():
    """Get statistics for dashboard charts."""
    try:
        # Average price by room type
        room_types = db.session.query(
            Room.room_type, 
            db.func.avg(Room.price).label('avg_price'),
            db.func.avg(Room.base_price).label('avg_base')
        ).group_by(Room.room_type).all()
        
        stats = [{
            'room_type': rt[0],
            'current_avg': round(rt[1], 2),
            'base_avg': round(rt[2] if rt[2] else rt[1], 2)
        } for rt in room_types]
        
        return jsonify({'stats': stats}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
