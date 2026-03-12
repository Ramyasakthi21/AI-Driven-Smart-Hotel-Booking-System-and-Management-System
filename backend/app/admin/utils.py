from flask import jsonify, request
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request
from app.models import User
from functools import wraps

def admin_required(fn):
    """Decorator to require admin role (Super Admin or Branch Admin) for API endpoints"""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        # Allow OPTIONS requests to pass through for CORS preflight
        if request.method == 'OPTIONS':
            return fn(*args, **kwargs)
        
        # Require JWT for all other methods
        verify_jwt_in_request()
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        if not user or user.role not in ['admin', 'branch_admin']:
            return jsonify({'error': 'Admin access required'}), 403
        
        return fn(*args, **kwargs)
    return wrapper

def super_admin_required(fn):
    """Decorator to require Super Admin role for API endpoints"""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        # Allow OPTIONS requests to pass through for CORS preflight
        if request.method == 'OPTIONS':
            return fn(*args, **kwargs)
        
        # Require JWT for all other methods
        verify_jwt_in_request()
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        if not user or user.role != 'admin':
            return jsonify({'error': 'Super Admin access required'}), 403
        
        return fn(*args, **kwargs)
    return wrapper