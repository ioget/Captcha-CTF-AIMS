from flask import Blueprint, request, jsonify
from app import db
from app.models import User, Captcha
from app.utils.jwt_helpers import generate_tokens
import bcrypt
import hashlib

register_bp = Blueprint('register', __name__)

@register_bp.route("/", methods=["POST"])
def register():
    """Register a new user with CAPTCHA validation"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['full_name', 'username', 'job', 'country', 'email', 'password', 'captcha_id', 'captcha_text']
        for field in required_fields:
            if not data or field not in data or not data[field]:
                return jsonify({"error": f"Missing required field: {field}"}), 400
        
        # Extract user data
        full_name = data['full_name'].strip()
        username = data['username'].strip().lower()
        job = data['job'].strip()
        country = data['country'].strip()
        email = data['email'].strip().lower()
        password = data['password']
        captcha_id = data['captcha_id']
        captcha_text = data['captcha_text'].upper().strip()
        
        # Validate email format
        if '@' not in email or '.' not in email.split('@')[-1]:
            return jsonify({"error": "Invalid email format"}), 400
        
        # Validate password length
        if len(password) < 8:
            return jsonify({"error": "Password must be at least 8 characters long"}), 400
        
        # Check if user already exists
        if User.query.filter_by(email=email).first():
            return jsonify({"error": "Email already registered"}), 400
        
        if User.query.filter_by(username=username).first():
            return jsonify({"error": "Username already taken"}), 400
        
        # Validate CAPTCHA
        captcha = Captcha.query.get(captcha_id)
        if not captcha:
            return jsonify({"error": "Invalid CAPTCHA"}), 400
        
        if not captcha.is_valid():
            if captcha.is_expired():
                return jsonify({"error": "CAPTCHA has expired"}), 410
            else:
                return jsonify({"error": "CAPTCHA has already been used"}), 400
        
        # Verify CAPTCHA text
        submitted_hash = hashlib.sha256(captcha_text.encode()).hexdigest()
        if submitted_hash != captcha.text_hash:
            return jsonify({"error": "Invalid CAPTCHA text"}), 400
        
        # Mark CAPTCHA as used
        captcha.is_used = True
        
        # Hash password
        password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        
        # Create new user
        new_user = User(
            full_name=full_name,
            username=username,
            job=job,
            country=country,
            email=email,
            password_hash=password_hash
        )
        
        db.session.add(new_user)
        db.session.commit()
        
        # Generate JWT tokens
        tokens = generate_tokens(new_user.id)
        
        return jsonify({
            "message": "User registered successfully",
            "user": {
                "id": new_user.id,
                "full_name": new_user.full_name,
                "username": new_user.username,
                "job": new_user.job,
                "country": new_user.country,
                "email": new_user.email
            },
            "tokens": tokens
        }), 201
        
    except Exception as e:
        db.session.rollback()
        print(f"Registration error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": f"Registration failed: {str(e)}"}), 500