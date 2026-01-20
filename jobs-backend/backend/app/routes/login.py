from flask import Blueprint, request, jsonify
from app import db
from app.models import User, Captcha
from app.utils.jwt_helpers import generate_tokens
import bcrypt
import hashlib

login_bp = Blueprint('login', __name__)

@login_bp.route("/", methods=["POST"])
def login():
    """Authenticate user and return JWT tokens"""
    try:
        data = request.get_json()
        
        if not data or 'email' not in data or 'password' not in data:
            return jsonify({"error": "Email and password are required"}), 400
        
        email = data['email'].strip().lower()
        password = data['password']
        
        # Optional: CAPTCHA for login after failed attempts
        captcha_id = data.get('captcha_id')
        captcha_text = data.get('captcha_text')
        
        if captcha_id and captcha_text:
            # Validate CAPTCHA if provided
            captcha = Captcha.query.get(captcha_id)
            if not captcha:
                return jsonify({"error": "Invalid CAPTCHA"}), 400
            
            if not captcha.is_valid():
                if captcha.is_expired():
                    return jsonify({"error": "CAPTCHA has expired"}), 410
                else:
                    return jsonify({"error": "CAPTCHA has already been used"}), 400
            
            # Verify CAPTCHA text
            submitted_hash = hashlib.sha256(captcha_text.upper().strip().encode()).hexdigest()
            if submitted_hash != captcha.text_hash:
                return jsonify({"error": "Invalid CAPTCHA text"}), 400
            
            # Mark CAPTCHA as used
            captcha.is_used = True
            db.session.commit()
        
        # Find user by email
        user = User.query.filter_by(email=email).first()
        
        if not user:
            return jsonify({"error": "Invalid email or password"}), 401
        
        # Verify password
        if not bcrypt.checkpw(password.encode('utf-8'), user.password_hash.encode('utf-8')):
            return jsonify({"error": "Invalid email or password"}), 401
        
        # Generate JWT tokens
        tokens = generate_tokens(user.id)
        
        return jsonify({
            "message": "Login successful",
            "user": {
                "id": user.id,
                "full_name": user.full_name,
                "username": user.username,
                "job": user.job,
                "country": user.country,
                "email": user.email
            },
            "tokens": tokens
        })
        
    except Exception as e:
        print(f"Login error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": f"Login failed: {str(e)}"}), 500