from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from flask_cors import CORS
import os
from dotenv import load_dotenv

load_dotenv()

db = SQLAlchemy()
limiter = Limiter(key_func=get_remote_address)

def create_app():
    app = Flask(__name__)
    
    # Configuration
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///jobfinder.db')
    app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'CHANGE_THIS_TO_A_SECRET_KEY')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    # Rate limiting configuration
    app.config['RATELIMIT_STORAGE_URL'] = os.getenv('RATELIMIT_STORAGE_URL', 'memory://')
    app.config['RATELIMIT_DEFAULT'] = "200 per day"
    
    # Initialize extensions
    db.init_app(app)
    limiter.init_app(app)
    
    # Configure CORS
    CORS(app, origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000", "http://127.0.0.1:3000"])
    
    # Import and register routes
    from app.routes.captcha import captcha_bp
    from app.routes.register import register_bp
    from app.routes.login import login_bp
    from app.routes.user import user_bp
    
    # Apply rate limiting to specific routes
    # limiter.limit("1 per 10 seconds")(captcha_bp)  # Temporairement désactivé pour tests
    # limiter.limit("3 per minute")(register_bp)  # Temporairement désactivé pour tests
    
    app.register_blueprint(captcha_bp, url_prefix='/api/captcha')
    app.register_blueprint(register_bp, url_prefix='/api/register')
    app.register_blueprint(login_bp, url_prefix='/api/login')
    app.register_blueprint(user_bp, url_prefix='/api/user')
    
    # Create database tables
    with app.app_context():
        db.create_all()
    
    return app
