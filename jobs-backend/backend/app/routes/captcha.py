from flask import Blueprint, request, jsonify
from app import db
from app.models import Captcha
from app.utils.captcha_generator import CaptchaGenerator
import hashlib

captcha_bp = Blueprint('captcha', __name__)

@captcha_bp.route("/", methods=["GET"])
def get_captcha():
    """Generate and return a new CAPTCHA"""
    try:
        # Get client IP
        client_ip = request.remote_addr
        
        # Generate CAPTCHA
        generator = CaptchaGenerator()
        captcha_data = generator.generate_captcha()
        
        # Store in database
        captcha = Captcha(
            text_hash=captcha_data['text_hash'],
            ip_address=client_ip,
            ttl_minutes=2
        )
        
        db.session.add(captcha)
        db.session.commit()
        
        return jsonify({
            "captcha_id": captcha.id,
            "image": captcha_data['image_data'],
            # "text": captcha_data['text']  # Pour tests uniquement
        })
        
    except Exception as e:
        db.session.rollback()
        print(f"CAPTCHA generation error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": f"Failed to generate CAPTCHA: {str(e)}"}), 500

@captcha_bp.route("/validate", methods=["POST"])
def validate_captcha():
    """Validate a CAPTCHA submission"""
    try:
        data = request.get_json()
        
        if not data or 'captcha_id' not in data or 'captcha_text' not in data:
            return jsonify({"error": "Missing required fields"}), 400
        
        captcha_id = data['captcha_id']
        captcha_text = data['captcha_text'].upper().strip()
        
        # Find CAPTCHA in database
        captcha = Captcha.query.get(captcha_id)
        
        if not captcha:
            return jsonify({"error": "Invalid CAPTCHA ID"}), 400
        
        # Check if CAPTCHA is still valid
        if not captcha.is_valid():
            if captcha.is_expired():
                return jsonify({"error": "CAPTCHA has expired"}), 410
            else:
                return jsonify({"error": "CAPTCHA has already been used"}), 400
        
        # Hash the submitted text and compare
        submitted_hash = hashlib.sha256(captcha_text.encode()).hexdigest()
        
        if submitted_hash != captcha.text_hash:
            return jsonify({"error": "Invalid CAPTCHA text"}), 400
        
        # Mark as used
        captcha.is_used = True
        db.session.commit()
        
        return jsonify({"success": True, "message": "CAPTCHA validated successfully"})
        
    except Exception as e:
        db.session.rollback()
        print(f"CAPTCHA validation error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": f"Validation failed: {str(e)}"}), 500

@captcha_bp.route("/refresh", methods=["POST"])
def refresh_captcha():
    """Generate a new CAPTCHA (alternative endpoint)"""
    return get_captcha()
