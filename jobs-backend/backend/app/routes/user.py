from flask import Blueprint, request, jsonify
from app import db
from app.models import User
from app.utils.jwt_helpers import token_required
from datetime import datetime

user_bp = Blueprint('user', __name__)

@user_bp.route("/", methods=["GET"])
@token_required
def get_user():
    """Get current user information"""
    try:
        user_id = request.current_user_id
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({"error": "User not found"}), 404
        
        return jsonify({
            "user": {
                "id": user.id,
                "full_name": user.full_name,
                "username": user.username,
                "job": user.job,
                "country": user.country,
                "email": user.email,
                "created_at": user.created_at.isoformat() if user.created_at else None
            }
        })
        
    except Exception as e:
        print(f"User data error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": f"Failed to fetch user data: {str(e)}"}), 500

@user_bp.route("/dashboard", methods=["GET"])
@token_required
def dashboard():
    """Get user dashboard data"""
    try:
        user_id = request.current_user_id
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({"error": "User not found"}), 404
        
        return jsonify({
            "dashboard": {
                "user": {
                    "id": user.id,
                    "full_name": user.full_name,
                    "username": user.username,
                    "job": user.job,
                    "country": user.country,
                    "email": user.email,
                    "created_at": user.created_at.isoformat() if user.created_at else None
                },
                "stats": {
                    "account_age_days": (datetime.utcnow() - user.created_at).days if user.created_at else 0,
                    "profile_complete": bool(user.full_name and user.job and user.country)
                },
                "message": f"Bienvenue sur votre dashboard, {user.full_name}!"
            }
        })
        
    except Exception as e:
        print(f"Dashboard error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": f"Failed to load dashboard: {str(e)}"}), 500

@user_bp.route("/logout", methods=["POST"])
@token_required
def logout():
    """Logout user (client-side token removal)"""
    try:
        return jsonify({
            "message": "Logout successful",
            "action": "Please remove the token from client storage"
        })
        
    except Exception as e:
        print(f"Logout error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": f"Logout failed: {str(e)}"}), 500