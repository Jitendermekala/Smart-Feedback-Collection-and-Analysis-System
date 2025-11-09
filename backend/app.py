from flask import Flask
from flask_cors import CORS
from werkzeug.security import generate_password_hash
from config import Config
from models import db, User
from auth import auth_bp
from feedback_routes import feedback_bp

app = Flask(__name__)
app.config.from_object(Config)

# Initialize database
db.init_app(app)

# Enable CORS - Allow ALL origins for development
CORS(app, resources={
    r"/api/*": {
        "origins": "*",
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})

# Register blueprints
app.register_blueprint(auth_bp)
app.register_blueprint(feedback_bp)

# Create tables and default admin user
with app.app_context():
    db.create_all()
    
    # Create default admin if not exists
    if not User.query.filter_by(email='admin@feedback.com').first():
        admin = User(
            name='Admin',
            email='admin@feedback.com',
            password=generate_password_hash('admin123'),
            role='admin'
        )
        db.session.add(admin)
        db.session.commit()
        print("✓ Default admin created successfully")
        print("  Email: admin@feedback.com")
        print("  Password: admin123")
    
    print("✓ Database initialized successfully")
    print("✓ Flask backend running on http://localhost:5000")

if __name__ == '__main__':
    app.run(debug=True, port=5000, host='0.0.0.0')
