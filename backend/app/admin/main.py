from flask import Blueprint
from app.admin.dashboard import dashboard_bp
from app.admin.customers import customers_bp
from app.admin.staff import staff_bp
from app.admin.rooms import rooms_bp
from app.admin.bookings import bookings_bp
from app.admin.payments import payments_bp
from app.admin.reports import reports_bp
from app.admin.settings import settings_bp

# Create main admin blueprint
admin_main_bp = Blueprint('admin_main', __name__)

# Register all modular blueprints with appropriate URL prefixes
def register_admin_blueprints(app):
    """Register all admin module blueprints with the Flask app"""
    
    # Register each module blueprint with /api/admin prefix
    app.register_blueprint(dashboard_bp, url_prefix='/api/admin/dashboard')
    app.register_blueprint(customers_bp, url_prefix='/api/admin/customers')
    app.register_blueprint(staff_bp, url_prefix='/api/admin/staff')
    app.register_blueprint(rooms_bp, url_prefix='/api/admin/rooms')
    app.register_blueprint(bookings_bp, url_prefix='/api/admin/bookings')
    app.register_blueprint(payments_bp, url_prefix='/api/admin/payments')
    app.register_blueprint(reports_bp, url_prefix='/api/admin/reports')
    app.register_blueprint(settings_bp, url_prefix='/api/admin/settings')
    
    from app.admin.branches import branches_bp
    app.register_blueprint(branches_bp, url_prefix='/api/admin/branches')
    
    from app.admin.analytics import analytics_bp
    app.register_blueprint(analytics_bp, url_prefix='/api/admin/analytics')
    
    from app.admin.feedback_analytics import feedback_analytics_bp
    app.register_blueprint(feedback_analytics_bp, url_prefix='/api/admin/feedback-analysis')
    
    # Register main admin blueprint for any additional routes
    app.register_blueprint(admin_main_bp, url_prefix='/api/admin')