from flask import Blueprint, request, jsonify
from app.models import db, Branch
from app.admin.utils import super_admin_required

branches_bp = Blueprint('branches', __name__)

@branches_bp.route('/', methods=['POST'])
@super_admin_required
def create_branch():
    """Create new branch"""
    try:
        data = request.get_json()
        
        required_fields = ['name', 'address', 'phone', 'manager_name']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Check if branch name exists
        if Branch.query.filter_by(name=data['name']).first():
            return jsonify({'error': 'Branch name already exists'}), 400
        
        branch = Branch(
            name=data['name'],
            address=data['address'],
            phone=data['phone'],
            manager_name=data['manager_name'],
            is_active=data.get('is_active', True)
        )
        
        db.session.add(branch)
        db.session.commit()
        
        return jsonify({
            'message': 'Branch created successfully',
            'branch': branch.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@branches_bp.route('/', methods=['GET'])
@super_admin_required
def get_all_branches():
    """Get all branches"""
    try:
        branches = Branch.query.all()
        return jsonify([branch.to_dict() for branch in branches]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@branches_bp.route('/<int:branch_id>', methods=['GET'])
@super_admin_required
def get_branch(branch_id):
    """Get branch details"""
    try:
        branch = Branch.query.get(branch_id)
        if not branch:
            return jsonify({'error': 'Branch not found'}), 404
            
        # Compile stats
        stats = {
            'total_staff': len([u for u in branch.users if u.role != 'customer']), 
            'total_bookings': len(branch.bookings),
            'total_revenue': sum(p.amount for p in branch.payments if p.payment_status == 'completed'),
            'occupancy_rate': calculate_occupancy(branch)
        }
        
        response = branch.to_dict()
        response['stats'] = stats
        return jsonify(response), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def calculate_occupancy(branch):
    total_rooms = branch.total_rooms
    if total_rooms == 0:
        return 0
    occupied = len([r for r in branch.rooms if not r.is_available])
    return round((occupied / total_rooms) * 100, 1)

@branches_bp.route('/<int:branch_id>', methods=['PUT'])
@super_admin_required
def update_branch(branch_id):
    """Update branch details"""
    try:
        branch = Branch.query.get(branch_id)
        if not branch:
            return jsonify({'error': 'Branch not found'}), 404
        
        data = request.get_json()
        
        if 'name' in data:
            branch.name = data['name']
        if 'address' in data:
            branch.address = data['address']
        if 'phone' in data:
            branch.phone = data['phone']
        if 'manager_name' in data:
            branch.manager_name = data['manager_name']
        if 'is_active' in data:
            branch.is_active = data['is_active']
            
        db.session.commit()
        
        return jsonify({
            'message': 'Branch updated successfully',
            'branch': branch.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@branches_bp.route('/<int:branch_id>', methods=['DELETE'])
@super_admin_required
def delete_branch(branch_id):
    """Delete branch (or deactivate)"""
    try:
        branch = Branch.query.get(branch_id)
        if not branch:
            return jsonify({'error': 'Branch not found'}), 404
        
        # Check if branch has dependent data (users, rooms, bookings)
        # For simplicity, we might just prevent deletion if data exists, or soft delete
        if branch.users or branch.rooms or branch.bookings:
             return jsonify({'error': 'Cannot delete branch with associated data. Deactivate it instead.'}), 400

        db.session.delete(branch)
        db.session.commit()
        
        return jsonify({'message': 'Branch deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
