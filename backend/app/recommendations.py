from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import Booking, Room, User, db
from sqlalchemy import func
import random

recommendations_bp = Blueprint('recommendations', __name__)

@recommendations_bp.route('/recommendations', methods=['GET'])
@jwt_required()
def get_recommendations():
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)

    if not user or user.role != 'customer':
        return jsonify({"error": "Unauthorized"}), 403

    # 1. Analyze User History
    user_bookings = Booking.query.filter_by(customer_id=user.id).all()
    
    recommendations = []
    
    if not user_bookings:
        # COLD START: No history, suggest top-tier or random rooms
        # Strategy: Suggest a mix of affordable and luxury
        available_rooms = Room.query.filter_by(is_available=True).all()
        if available_rooms:
            # Pick up to 3 random rooms
            selected_rooms = random.sample(available_rooms, min(3, len(available_rooms)))
            for room in selected_rooms:
                recommendations.append({
                    "room": room.to_dict(),
                    "reason": "Top Pick for New Guests ✨" if room.price > 10000 else "Great Value Deal 🏷️"
                })
    else:
        # INTELLIGENT RECOMMENDATION: Based on history
        
        # A. Find most booked room type
        room_types = [b.room.room_type for b in user_bookings if b.room]
        if room_types:
            most_common_type = max(set(room_types), key=room_types.count)
            
            # Suggest available rooms of this type
            history_matches = Room.query.filter_by(
                room_type=most_common_type, 
                is_available=True
            ).limit(2).all()
            
            for room in history_matches:
                recommendations.append({
                    "room": room.to_dict(),
                    "reason": f"Because you love {most_common_type}s 🏨"
                })

        # B. Recommend upgrades (slightly more expensive than avg spend)
        avg_spend = sum(b.total_amount for b in user_bookings) / len(user_bookings)
        upgrade_rooms = Room.query.filter(
            Room.price > avg_spend, 
            Room.price < avg_spend * 1.5,
            Room.is_available == True
        ).limit(1).all()
        
        for room in upgrade_rooms:
            # Avoid duplicates
            if not any(r['room']['id'] == room.id for r in recommendations):
                recommendations.append({
                    "room": room.to_dict(),
                    "reason": "Treat Yourself! Users like you upgraded to this 💎"
                })

    # Fill invalid/empty results with generic fallback
    if len(recommendations) < 3:
        remaining_slots = 3 - len(recommendations)
        fallback_rooms = Room.query.filter_by(is_available=True).order_by(func.random()).limit(remaining_slots).all()
        for room in fallback_rooms:
            if not any(r['room']['id'] == room.id for r in recommendations):
                recommendations.append({
                    "room": room.to_dict(),
                    "reason": "Popular Choice 🔥"
                })

    return jsonify({"recommendations": recommendations}), 200
