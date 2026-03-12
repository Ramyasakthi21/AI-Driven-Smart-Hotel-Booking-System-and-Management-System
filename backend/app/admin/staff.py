from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, User, StaffRole
from app.admin.utils import admin_required
from datetime import datetime
import re

staff_bp = Blueprint('admin_staff', __name__)

# Staff roles data
STAFF_ROLES = [
    {'name': 'branch_admin', 'description': 'Branch Manager with full access to branch operations'},
    {'name': 'Manager', 'description': 'Overall hotel management and supervision'},
    {'name': 'Receptionist', 'description': 'Front desk operations and guest services'},
    {'name': 'Housekeeping', 'description': 'Room cleaning and maintenance'},
    {'name': 'Concierge', 'description': 'Guest assistance and special requests'},
    {'name': 'Maintenance', 'description': 'Technical and facility maintenance'},
    {'name': 'Front Desk', 'description': 'Customer check-in and check-out services'},
    {'name': 'Bellhop', 'description': 'Luggage handling and guest assistance'},
    {'name': 'Chef', 'description': 'Kitchen management and order preparation'}
]

@staff_bp.route('/roles', methods=['GET'])
@admin_required
def get_staff_roles():
    """Get all available staff roles"""
    try:
        # Ensure roles exist in database
        for role_data in STAFF_ROLES:
            existing_role = StaffRole.query.filter_by(name=role_data['name']).first()
            if not existing_role:
                role = StaffRole(
                    name=role_data['name'],
                    description=role_data['description']
                )
                db.session.add(role)
        
        db.session.commit()
        
        roles = StaffRole.query.all()
        return jsonify({
            'roles': [r.to_dict() for r in roles]
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/', methods=['POST'])
@admin_required
def create_staff():
    """Create new staff member"""
    try:
        data = request.get_json()
        admin_id = get_jwt_identity()
        
        # Password is no longer required in input
        required_fields = ['email', 'full_name', 'role_id']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Check permissions for assigning branch_id
        admin_user = User.query.get(admin_id)
        branch_id = None
        
        if admin_user.role == 'admin':
            # Super admin can assign any branch
            branch_id = data.get('branch_id', 1)
        else:
            # Branch admin creates staff for their branch
            branch_id = admin_user.branch_id
            
        email = data['email'].lower()
        
        # Check if email exists
        if User.query.filter_by(email=email).first():
            return jsonify({'error': 'Email already exists'}), 400
        
        # Verify role exists
        role = StaffRole.query.get(data['role_id'])
        if not role:
            return jsonify({'error': 'Invalid role'}), 400
        
        # Calculate logical Staff ID (starting from 1)
        last_staff = User.query.filter(User.role.notin_(['admin', 'customer'])).order_by(User.staff_number.desc()).first()
        staff_number = (last_staff.staff_number + 1) if last_staff and last_staff.staff_number else 1
        
        staff = User(
            email=email,
            full_name=data['full_name'],
            phone=data.get('phone', ''),
            role=role.name,
            is_active=True,
            created_by=admin_id,
            staff_number=staff_number,
            branch_id=branch_id
        )
        
        # Set Password: firstname@id (e.g. james@01)
        first_name = data['full_name'].split()[0].lower()
        # Clean first name (remove non-alphanumeric)
        first_name = "".join(c for c in first_name if c.isalnum())
        
        # Pad staff number with leading zero if single digit (e.g., 1 -> 01, 10 -> 10)
        id_str = str(staff_number).zfill(2)
        password = f"{first_name}@{id_str}"
        staff.set_password(password)
        
        db.session.add(staff)
        db.session.commit()
        
        staff_data = staff.to_dict()
        staff_data['role_name'] = role.name
        staff_data['role_description'] = role.description
        staff_data['initial_password'] = password # Return explicitly for display
        
        return jsonify({
            'message': 'Staff created successfully',
            'staff': staff_data
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/', methods=['GET'])
@admin_required
def get_all_staff():
    """Get all staff members with filtering"""
    try:
        search = request.args.get('search', '')
        role_name = request.args.get('role_id', '') # Frontend sends role name as filterRole
        status = request.args.get('status', '')  # active, inactive
        sort_by = request.args.get('sort_by', 'created_at')
        sort_order = request.args.get('sort_order', 'desc')
        
        # Filter for ANY role that is not admin or customer
        query = User.query.filter(User.role.notin_(['admin', 'customer']))
        
        # Apply filters
        if search:
            query = query.filter(
                db.or_(
                    User.full_name.ilike(f'%{search}%'),
                    User.email.ilike(f'%{search}%'),
                    User.phone.ilike(f'%{search}%')
                )
            )
        
        if role_name:
             query = query.filter(User.role == role_name)
            
        if status:
            is_active = status == 'active' or status == 'true'
            query = query.filter_by(is_active=is_active)
            
        # Branch Filtering
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if user.role != 'admin':
            if user.branch_id:
                query = query.filter_by(branch_id=user.branch_id)
        elif request.args.get('branch_id'):
            query = query.filter_by(branch_id=request.args.get('branch_id'))
        
        # Apply sorting
        if sort_order == 'desc':
            query = query.order_by(getattr(User, sort_by).desc())
        else:
            query = query.order_by(getattr(User, sort_by))
        
        staff_members = query.all()
        
        # Add role information
        staff_data = []
        for staff in staff_members:
            staff_dict = staff.to_dict()
            # Dynamic role assignment (User model now holds the specific role)
            staff_dict['role_name'] = staff.role 
            staff_dict['role_description'] = next((r['description'] for r in STAFF_ROLES if r['name'] == staff.role), 'Staff Member')
            staff_data.append(staff_dict)
        
        return jsonify({
            'staff': staff_data,
            'total': len(staff_data),
            'roles': STAFF_ROLES
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/<int:staff_id>', methods=['GET'])
@admin_required
def get_staff_details(staff_id):
    """Get detailed staff information"""
    try:
        staff = User.query.filter(User.id == staff_id, User.role.notin_(['admin', 'customer'])).first()
        if not staff:
            return jsonify({'error': 'Staff member not found'}), 404
        
        staff_data = staff.to_dict()
        staff_data['role_name'] = staff.role
        staff_data['role_description'] = next((r['description'] for r in STAFF_ROLES if r['name'] == staff.role), 'Staff Member')
        
        return jsonify(staff_data), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/<int:staff_id>', methods=['PUT'])
@admin_required
def update_staff(staff_id):
    """Update staff details"""
    try:
        staff = User.query.filter(User.id == staff_id, User.role.notin_(['admin', 'customer'])).first()
        if not staff:
            return jsonify({'error': 'Staff member not found'}), 404
        
        data = request.get_json()
        
        # Update allowed fields
        if 'full_name' in data:
            staff.full_name = data['full_name']
        if 'phone' in data:
            staff.phone = data['phone']
        if 'is_active' in data:
            staff.is_active = data['is_active']
        if 'role_id' in data: # Handle role update via ID lookup or name
             role = StaffRole.query.get(data['role_id'])
             if role:
                 staff.role = role.name
        elif 'role' in data: # Handle direct role name update
             staff.role = data['role']
             
        if 'password' in data and data['password']:
            staff.set_password(data['password'])

        # Update branch_id if admin
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        if user.role == 'admin' and 'branch_id' in data:
            staff.branch_id = data['branch_id']
        
        db.session.commit()
        
        staff_data = staff.to_dict()
        staff_data['role_name'] = staff.role
        
        return jsonify({
            'message': 'Staff updated successfully',
            'staff': staff_data
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/<int:staff_id>/status', methods=['PUT'])
@admin_required
def update_staff_status(staff_id):
    """Activate/deactivate staff member"""
    try:
        staff = User.query.filter(User.id == staff_id, User.role.notin_(['admin', 'customer'])).first()
        if not staff:
            return jsonify({'error': 'Staff member not found'}), 404
        
        data = request.get_json()
        if 'is_active' not in data:
            return jsonify({'error': 'is_active field required'}), 400
        
        staff.is_active = data['is_active']
        db.session.commit()
        
        return jsonify({
            'message': f'Staff {"activated" if data["is_active"] else "deactivated"} successfully',
            'staff': staff.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/<int:staff_id>', methods=['DELETE'])
@admin_required
def delete_staff(staff_id):
    """Delete staff member (soft delete by deactivation)"""
    try:
        staff = User.query.filter(User.id == staff_id, User.role.notin_(['admin', 'customer'])).first()
        if not staff:
            return jsonify({'error': 'Staff member not found'}), 404
        
        staff.is_active = False
        db.session.commit()
        
        return jsonify({'message': 'Staff member deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500