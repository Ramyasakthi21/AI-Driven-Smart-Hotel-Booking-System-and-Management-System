from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import Config
from app.models import db, User, StaffRole, Report, Setting
from app.auth import auth_bp
from app.customer import customer_bp
from app.staff import staff_bp
from app.payments import payments_bp
from app.chatbot import chatbot_bp
from app.recommendations import recommendations_bp
from app.admin.main import register_admin_blueprints
from app.admin.pricing import pricing_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Disable strict slashes globally to prevent 308 redirects for trailing slashes
    app.url_map.strict_slashes = False
    
    # Initialize extensions - Hardened CORS for enterprise security
    CORS(app, 
         origins=["http://localhost:3000"],
         allow_headers=["Content-Type", "Authorization"],
         methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
         supports_credentials=True,
         max_age=3600)
    
    # Global Preflight Handler: Ensure all OPTIONS requests return 200 OK immediately
    @app.before_request
    def handle_preflight():
        if request.method == "OPTIONS":
            response = app.make_default_options_response()
            # Explicitly set headers for preflight just in case
            response.headers.add("Access-Control-Allow-Origin", "http://localhost:3000")
            response.headers.add("Access-Control-Allow-Headers", "Content-Type,Authorization")
            response.headers.add("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,PATCH,OPTIONS")
            response.headers.add("Access-Control-Allow-Credentials", "true")
            return response, 200

    @app.before_request
    def log_request_info():
        print(f"\n--- INCOMING REQUEST: {request.method} {request.url} ---")
        if request.is_json:
            print(f"Body: {request.get_json()}")
        else:
            print("Body: Not JSON")

    db.init_app(app)
    
    # Configure JWT to skip OPTIONS requests (critical for CORS preflight)
    jwt = JWTManager(app)
    
    @jwt.additional_claims_loader
    def add_claims_to_jwt(identity):
        return {"user_id": identity}
    
    # Handle JWT errors with JSON (never redirect)
    @jwt.unauthorized_loader
    def unauthorized_callback(callback):
        return jsonify({'error': 'unauthorized', 'message': 'Missing Authorization Header'}), 401
    
    @jwt.invalid_token_loader
    def invalid_token_callback(callback):
        return jsonify({'error': 'invalid_token', 'message': 'Token verification failed'}), 401
    
    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({'error': 'token_expired', 'message': 'Your session has expired'}), 401
    
    # Ensure all errors are returned as JSON
    @app.errorhandler(403)
    def forbidden(e):
        return jsonify(error="forbidden", message=str(e)), 403

    @app.errorhandler(404)
    def not_found(e):
        return jsonify(error="not_found", message=str(e)), 404

    @app.errorhandler(405)
    def method_not_allowed(e):
        return jsonify(error="method_not_allowed", message=str(e)), 405

    @app.errorhandler(500)
    def internal_server_error(e):
        return jsonify(error="internal_server_error", message="An unexpected error occurred"), 500
    
    # Register blueprints
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(customer_bp, url_prefix='/api/customer')
    app.register_blueprint(staff_bp, url_prefix='/api/staff')
    app.register_blueprint(payments_bp, url_prefix='/api/payments')
    app.register_blueprint(chatbot_bp, url_prefix='/api')
    app.register_blueprint(recommendations_bp, url_prefix='/api/customer')
    app.register_blueprint(pricing_bp, url_prefix='/api/admin/pricing')
    
    # Register modular admin blueprints
    register_admin_blueprints(app)
    
    # Health check endpoint
    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({'status': 'ok', 'message': 'Server is running'}), 200
    
    # Create database tables and default admin
    with app.app_context():
        db.create_all()
        
        # Create default admin if not exists
        admin = User.query.filter_by(email=Config.ADMIN_EMAIL).first()
        if not admin:
            admin = User(
                email=Config.ADMIN_EMAIL,
                full_name='System Administrator',
                phone='1234567890',
                role='admin'
            )
            admin.set_password(Config.ADMIN_PASSWORD)
            db.session.add(admin)
            db.session.commit()
            print(f"Default admin created: {Config.ADMIN_EMAIL}")
        
        # Create default staff roles
        default_roles = [
            {'name': 'Receptionist', 'description': 'Front desk operations and guest services'},
            {'name': 'Housekeeping', 'description': 'Room cleaning and maintenance'},
            {'name': 'Manager', 'description': 'Overall hotel management and supervision'},
            {'name': 'Concierge', 'description': 'Guest assistance and special requests'},
            {'name': 'Maintenance', 'description': 'Technical and facility maintenance'},
            {'name': 'Front Desk', 'description': 'Customer check-in and check-out services'},
            {'name': 'Bellhop', 'description': 'Luggage handling and guest assistance'}
        ]
        
        for role_data in default_roles:
            existing_role = StaffRole.query.filter_by(name=role_data['name']).first()
            if not existing_role:
                role = StaffRole(
                    name=role_data['name'],
                    description=role_data['description']
                )
                db.session.add(role)
        
        # Create default settings
        default_settings = [
            {'key': 'hotel_name', 'value': 'Grand Hotel', 'description': 'Hotel name displayed in system'},
            {'key': 'hotel_address', 'value': '123 Hotel Street, City, Country', 'description': 'Hotel physical address'},
            {'key': 'hotel_phone', 'value': '+1-234-567-8900', 'description': 'Hotel contact phone number'},
            {'key': 'hotel_email', 'value': 'info@grandhotel.com', 'description': 'Hotel contact email'},
            {'key': 'currency', 'value': 'INR', 'description': 'Default currency for pricing'},
            {'key': 'timezone', 'value': 'UTC', 'description': 'System timezone'},
            {'key': 'booking_policy', 'value': '24 hours advance booking required', 'description': 'General booking policy'},
            {'key': 'cancellation_policy', 'value': 'Free cancellation up to 48 hours before check-in', 'description': 'Cancellation policy'},
            {'key': 'check_in_time', 'value': '14:00', 'description': 'Standard check-in time'},
            {'key': 'check_out_time', 'value': '11:00', 'description': 'Standard check-out time'},
            {'key': 'maintenance_mode', 'value': 'false', 'description': 'System maintenance mode'},
            {'key': 'email_notifications', 'value': 'true', 'description': 'Enable email notifications'},
            {'key': 'sms_notifications', 'value': 'false', 'description': 'Enable SMS notifications'}
        ]
        
        for setting_data in default_settings:
            existing_setting = Setting.query.filter_by(key=setting_data['key']).first()
            if not existing_setting:
                setting = Setting(
                    key=setting_data['key'],
                    value=setting_data['value'],
                    description=setting_data['description']
                )
                db.session.add(setting)
        
        db.session.commit()
        print("Default staff roles and settings created")
    
    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, host='0.0.0.0', port=5000)
