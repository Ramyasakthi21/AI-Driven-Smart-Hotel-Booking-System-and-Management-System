from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, Setting, User
from app.admin.utils import admin_required
from datetime import datetime

settings_bp = Blueprint('settings', __name__)

# Default settings
DEFAULT_SETTINGS = [
    {'key': 'hotel_name', 'value': 'Grand Hotel', 'description': 'Hotel name displayed in system'},
    {'key': 'hotel_address', 'value': '123 Hotel Street, City, Country', 'description': 'Hotel physical address'},
    {'key': 'hotel_phone', 'value': '+1-234-567-8900', 'description': 'Hotel contact phone number'},
    {'key': 'hotel_email', 'value': 'info@grandhotel.com', 'description': 'Hotel contact email'},
    {'key': 'currency', 'value': 'USD', 'description': 'Default currency for pricing'},
    {'key': 'timezone', 'value': 'UTC', 'description': 'System timezone'},
    {'key': 'booking_policy', 'value': '24 hours advance booking required', 'description': 'General booking policy'},
    {'key': 'cancellation_policy', 'value': 'Free cancellation up to 48 hours before check-in', 'description': 'Cancellation policy'},
    {'key': 'check_in_time', 'value': '14:00', 'description': 'Standard check-in time'},
    {'key': 'check_out_time', 'value': '11:00', 'description': 'Standard check-out time'},
    {'key': 'maintenance_mode', 'value': 'false', 'description': 'System maintenance mode'},
    {'key': 'email_notifications', 'value': 'true', 'description': 'Enable email notifications'},
    {'key': 'sms_notifications', 'value': 'false', 'description': 'Enable SMS notifications'},
    {'key': 'hotel_website', 'value': '', 'description': 'Hotel website URL'},
    {'key': 'hotel_description', 'value': '', 'description': 'Hotel description'},
    {'key': 'hotel_logo_url', 'value': '', 'description': 'Hotel logo URL'},
    {'key': 'base_rate', 'value': '150', 'description': 'Base room rate per night'},
    {'key': 'weekend_multiplier', 'value': '1.5', 'description': 'Price multiplier for weekends'},
    {'key': 'holiday_multiplier', 'value': '2.0', 'description': 'Price multiplier for holidays'},
    {'key': 'advance_booking_discount', 'value': '0.1', 'description': 'Discount for early bookings'},
    {'key': 'cancellation_fee', 'value': '50', 'description': 'Standard cancellation fee'}
]

@settings_bp.route('/', methods=['GET'])
@admin_required
def get_all_settings():
    """Get all system settings"""
    try:
        # Ensure default settings exist
        for default_setting in DEFAULT_SETTINGS:
            existing = Setting.query.filter_by(key=default_setting['key']).first()
            if not existing:
                setting = Setting(
                    key=default_setting['key'],
                    value=default_setting['value'],
                    description=default_setting['description']
                )
                db.session.add(setting)
        
        db.session.commit()
        
        # Get all settings
        settings = Setting.query.all()
        
        settings_dict = {}
        for setting in settings:
            settings_dict[setting.key] = {
                'value': setting.value,
                'description': setting.description,
                'updated_at': setting.updated_at.isoformat()
            }
        
        return jsonify({
            'settings': settings_dict,
            'total': len(settings)
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@settings_bp.route('/<string:key>', methods=['GET'])
@admin_required
def get_setting(key):
    """Get specific setting by key"""
    try:
        setting = Setting.query.filter_by(key=key).first()
        if not setting:
            return jsonify({'error': 'Setting not found'}), 404
        
        return jsonify({
            'key': setting.key,
            'value': setting.value,
            'description': setting.description,
            'updated_at': setting.updated_at.isoformat()
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@settings_bp.route('/', methods=['PUT'])
@admin_required
def update_settings():
    """Update multiple settings"""
    try:
        data = request.get_json()
        
        if not isinstance(data, dict):
            return jsonify({'error': 'Invalid data format'}), 400
        
        updated_settings = []
        
        for key, value in data.items():
            setting = Setting.query.filter_by(key=key).first()
            if setting:
                setting.value = str(value)
                setting.updated_at = datetime.utcnow()
                # Use a dictionary instead of to_dict() if it hasn't been committed
                updated_settings.append({
                    'key': setting.key,
                    'value': setting.value
                })
            else:
                # Create new setting
                new_setting = Setting(
                    key=key,
                    value=str(value),
                    description=f'Custom setting for {key}'
                )
                db.session.add(new_setting)
                updated_settings.append({
                    'key': key,
                    'value': str(value)
                })
        
        db.session.commit()
        
        return jsonify({
            'message': 'Settings updated successfully',
            'updated_settings': updated_settings
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@settings_bp.route('/<string:key>', methods=['PUT'])
@admin_required
def update_setting(key):
    """Update specific setting"""
    try:
        setting = Setting.query.filter_by(key=key).first()
        if not setting:
            return jsonify({'error': 'Setting not found'}), 404
        
        data = request.get_json()
        if 'value' not in data:
            return jsonify({'error': 'Value field required'}), 400
        
        setting.value = str(data['value'])
        setting.updated_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'message': 'Setting updated successfully',
            'setting': setting.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@settings_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_hotel_profile():
    """Get hotel profile information"""
    try:
        profile_settings = [
            'hotel_name', 'hotel_address', 'hotel_phone', 
            'hotel_email', 'currency', 'timezone'
        ]
        
        profile = {}
        for key in profile_settings:
            setting = Setting.query.filter_by(key=key).first()
            if setting:
                profile[key] = setting.value
            else:
                # Find default value
                default = next((s for s in DEFAULT_SETTINGS if s['key'] == key), None)
                profile[key] = default['value'] if default else ''
        
        return jsonify(profile), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@settings_bp.route('/profile', methods=['PUT'])
@admin_required
def update_hotel_profile():
    """Update hotel profile information"""
    try:
        data = request.get_json()
        
        profile_settings = [
            'hotel_name', 'hotel_address', 'hotel_phone', 
            'hotel_email', 'currency', 'timezone'
        ]
        
        updated_fields = []
        
        for key in profile_settings:
            if key in data:
                setting = Setting.query.filter_by(key=key).first()
                if setting:
                    setting.value = str(data[key])
                    setting.updated_at = datetime.utcnow()
                else:
                    # Create new setting
                    default_desc = next((s['description'] for s in DEFAULT_SETTINGS if s['key'] == key), f'{key} setting')
                    new_setting = Setting(
                        key=key,
                        value=str(data[key]),
                        description=default_desc
                    )
                    db.session.add(new_setting)
                updated_fields.append(key)
        
        db.session.commit()
        
        return jsonify({
            'message': 'Hotel profile updated successfully',
            'updated_fields': updated_fields
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@settings_bp.route('/policies', methods=['GET'])
@admin_required
def get_policies():
    """Get hotel policies"""
    try:
        policy_settings = [
            'booking_policy', 'cancellation_policy', 
            'check_in_time', 'check_out_time'
        ]
        
        policies = {}
        for key in policy_settings:
            setting = Setting.query.filter_by(key=key).first()
            if setting:
                policies[key] = setting.value
            else:
                # Find default value
                default = next((s for s in DEFAULT_SETTINGS if s['key'] == key), None)
                policies[key] = default['value'] if default else ''
        
        return jsonify(policies), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@settings_bp.route('/policies', methods=['PUT'])
@admin_required
def update_policies():
    """Update hotel policies"""
    try:
        data = request.get_json()
        
        policy_settings = [
            'booking_policy', 'cancellation_policy', 
            'check_in_time', 'check_out_time'
        ]
        
        updated_policies = []
        
        for key in policy_settings:
            if key in data:
                setting = Setting.query.filter_by(key=key).first()
                if setting:
                    setting.value = str(data[key])
                    setting.updated_at = datetime.utcnow()
                else:
                    # Create new setting
                    default_desc = next((s['description'] for s in DEFAULT_SETTINGS if s['key'] == key), f'{key} policy')
                    new_setting = Setting(
                        key=key,
                        value=str(data[key]),
                        description=default_desc
                    )
                    db.session.add(new_setting)
                updated_policies.append(key)
        
        db.session.commit()
        
        return jsonify({
            'message': 'Policies updated successfully',
            'updated_policies': updated_policies
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@settings_bp.route('/admin-password', methods=['PUT'])
@admin_required
def change_admin_password():
    """Change admin password"""
    try:
        data = request.get_json()
        
        if not all(k in data for k in ['current_password', 'new_password']):
            return jsonify({'error': 'Missing required fields'}), 400
        
        admin_id = get_jwt_identity()
        admin = User.query.get(admin_id)
        
        if not admin or admin.role != 'admin':
            return jsonify({'error': 'Admin user not found'}), 404
        
        # Verify current password
        if not admin.check_password(data['current_password']):
            return jsonify({'error': 'Current password is incorrect'}), 400
        
        # Update password
        admin.set_password(data['new_password'])
        db.session.commit()
        
        return jsonify({'message': 'Password changed successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@settings_bp.route('/system-status', methods=['GET'])
@admin_required
def get_system_status():
    """Get system status and configuration"""
    try:
        # Get maintenance mode status
        maintenance_setting = Setting.query.filter_by(key='maintenance_mode').first()
        maintenance_mode = maintenance_setting.value.lower() == 'true' if maintenance_setting else False
        
        # Get notification settings
        email_setting = Setting.query.filter_by(key='email_notifications').first()
        sms_setting = Setting.query.filter_by(key='sms_notifications').first()
        
        email_notifications = email_setting.value.lower() == 'true' if email_setting else True
        sms_notifications = sms_setting.value.lower() == 'true' if sms_setting else False
        
        # Get system info
        total_settings = Setting.query.count()
        last_updated = db.session.query(db.func.max(Setting.updated_at)).scalar()
        
        return jsonify({
            'maintenance_mode': maintenance_mode,
            'notifications': {
                'email': email_notifications,
                'sms': sms_notifications
            },
            'system_info': {
                'total_settings': total_settings,
                'last_updated': last_updated.isoformat() if last_updated else None
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@settings_bp.route('/maintenance', methods=['PUT'])
@admin_required
def toggle_maintenance_mode():
    """Toggle maintenance mode"""
    try:
        data = request.get_json()
        
        if 'maintenance_mode' not in data:
            return jsonify({'error': 'maintenance_mode field required'}), 400
        
        maintenance_mode = str(data['maintenance_mode']).lower()
        
        setting = Setting.query.filter_by(key='maintenance_mode').first()
        if setting:
            setting.value = maintenance_mode
            setting.updated_at = datetime.utcnow()
        else:
            setting = Setting(
                key='maintenance_mode',
                value=maintenance_mode,
                description='System maintenance mode'
            )
            db.session.add(setting)
        
        db.session.commit()
        
        status = 'enabled' if maintenance_mode == 'true' else 'disabled'
        return jsonify({
            'message': f'Maintenance mode {status} successfully',
            'maintenance_mode': maintenance_mode == 'true'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500