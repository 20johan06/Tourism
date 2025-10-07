from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import jwt
import datetime
import sqlite3
import hashlib
import re
from functools import wraps

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-here'
CORS(app)

# ============================================
# 🗄️ DATABASE SETUP (SQLite for demo)
# ============================================

def init_db():
    conn = sqlite3.connect('users.db')
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.commit()
    conn.close()

# ============================================
# 🔐 AUTHENTICATION DECORATOR
# ============================================

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        
        if not token:
            return jsonify({
                'status': 'error',
                'message': 'Access token required'
            }), 401
            
        try:
            # Remove 'Bearer ' prefix
            if token.startswith('Bearer '):
                token = token[7:]
                
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
            current_user_id = data['user_id']
        except jwt.ExpiredSignatureError:
            return jsonify({
                'status': 'error',
                'message': 'Token has expired'
            }), 401
        except jwt.InvalidTokenError:
            return jsonify({
                'status': 'error',
                'message': 'Invalid token'
            }), 401
            
        return f(current_user_id, *args, **kwargs)
    return decorated

# ============================================
# 🔐 PASSWORD CHANGE IMPLEMENTATION (FLASK)
# ============================================

@app.route('/api/auth/change-password', methods=['PUT'])
@token_required
def change_password(current_user_id):
    """
    Secure password change endpoint for Flask
    """
    try:
        data = request.get_json()
        
        # 1. Validate input
        if not data or 'currentPassword' not in data or 'newPassword' not in data:
            return jsonify({
                'status': 'error',
                'message': 'Current password and new password are required'
            }), 400
            
        current_password = data['currentPassword']
        new_password = data['newPassword']
        
        # 2. Validate new password strength
        if len(new_password) < 6:
            return jsonify({
                'status': 'error',
                'message': 'New password must be at least 6 characters long'
            }), 400
            
        # Advanced password validation
        if not re.match(r'^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{6,}$', new_password):
            return jsonify({
                'status': 'error',
                'message': 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
            }), 400
            
        # 3. Get user from database
        conn = sqlite3.connect('users.db')
        cursor = conn.cursor()
        cursor.execute('SELECT id, email, password_hash FROM users WHERE id = ?', (current_user_id,))
        user = cursor.fetchone()
        
        if not user:
            conn.close()
            return jsonify({
                'status': 'error',
                'message': 'User not found'
            }), 404
            
        user_id, email, stored_password_hash = user
        
        # 4. Verify current password
        if not check_password_hash(stored_password_hash, current_password):
            conn.close()
            return jsonify({
                'status': 'error',
                'message': 'Current password is incorrect'
            }), 400
            
        # 5. Check if new password is different from current
        if check_password_hash(stored_password_hash, new_password):
            conn.close()
            return jsonify({
                'status': 'error',
                'message': 'New password must be different from current password'
            }), 400
            
        # 6. Hash new password and update database
        new_password_hash = generate_password_hash(new_password, method='pbkdf2:sha256')
        
        cursor.execute('UPDATE users SET password_hash = ? WHERE id = ?', 
                      (new_password_hash, current_user_id))
        conn.commit()
        conn.close()
        
        # 7. Log the password change (for security auditing)
        print(f"Password changed for user: {email} at {datetime.datetime.now()}")
        
        # 8. Return success response
        return jsonify({
            'status': 'success',
            'message': 'Password changed successfully'
        }), 200
        
    except Exception as e:
        print(f"Password change error: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': 'Internal server error while changing password'
        }), 500

# ============================================
# 🔑 SUPPORTING AUTHENTICATION ROUTES (FLASK)
# ============================================

@app.route('/api/auth/login', methods=['POST'])
def login():
    """Login endpoint for Flask demo"""
    try:
        data = request.get_json()
        
        if not data or 'email' not in data or 'password' not in data:
            return jsonify({
                'status': 'error',
                'message': 'Email and password are required'
            }), 400
            
        email = data['email']
        password = data['password']
        
        # Find user in database
        conn = sqlite3.connect('users.db')
        cursor = conn.cursor()
        cursor.execute('SELECT id, name, email, password_hash FROM users WHERE email = ?', (email,))
        user = cursor.fetchone()
        conn.close()
        
        if not user or not check_password_hash(user[3], password):
            return jsonify({
                'status': 'error',
                'message': 'Invalid email or password'
            }), 401
            
        # Generate JWT token
        token = jwt.encode({
            'user_id': user[0],
            'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
        }, app.config['SECRET_KEY'], algorithm='HS256')
        
        return jsonify({
            'status': 'success',
            'message': 'Login successful',
            'data': {
                'token': token,
                'user': {
                    'id': user[0],
                    'name': user[1],
                    'email': user[2]
                }
            }
        }), 200
        
    except Exception as e:
        print(f"Login error: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': 'Internal server error during login'
        }), 500

@app.route('/api/auth/register', methods=['POST'])
def register():
    """Registration endpoint for Flask demo"""
    try:
        data = request.get_json()
        
        if not data or 'name' not in data or 'email' not in data or 'password' not in data:
            return jsonify({
                'status': 'error',
                'message': 'Name, email, and password are required'
            }), 400
            
        name = data['name']
        email = data['email']
        password = data['password']
        
        # Check if user already exists
        conn = sqlite3.connect('users.db')
        cursor = conn.cursor()
        cursor.execute('SELECT id FROM users WHERE email = ?', (email,))
        existing_user = cursor.fetchone()
        
        if existing_user:
            conn.close()
            return jsonify({
                'status': 'error',
                'message': 'User already exists with this email'
            }), 409
            
        # Hash password and create user
        password_hash = generate_password_hash(password, method='pbkdf2:sha256')
        cursor.execute('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
                      (name, email, password_hash))
        user_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        # Generate token
        token = jwt.encode({
            'user_id': user_id,
            'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
        }, app.config['SECRET_KEY'], algorithm='HS256')
        
        return jsonify({
            'status': 'success',
            'message': 'User registered successfully',
            'data': {
                'token': token,
                'user': {
                    'id': user_id,
                    'name': name,
                    'email': email
                }
            }
        }), 201
        
    except Exception as e:
        print(f"Registration error: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': 'Internal server error during registration'
        }), 500

@app.route('/api/auth/profile', methods=['GET'])
@token_required
def get_profile(current_user_id):
    """Get current user profile"""
    try:
        conn = sqlite3.connect('users.db')
        cursor = conn.cursor()
        cursor.execute('SELECT id, name, email FROM users WHERE id = ?', (current_user_id,))
        user = cursor.fetchone()
        conn.close()
        
        if not user:
            return jsonify({
                'status': 'error',
                'message': 'User not found'
            }), 404
            
        return jsonify({
            'status': 'success',
            'message': 'Profile retrieved successfully',
            'data': {
                'user': {
                    'id': user[0],
                    'name': user[1],
                    'email': user[2]
                }
            }
        }), 200
        
    except Exception as e:
        print(f"Get profile error: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': 'Internal server error while fetching profile'
        }), 500

# ============================================
# 🔧 ERROR HANDLERS
# ============================================

@app.errorhandler(404)
def not_found(error):
    return jsonify({
        'status': 'error',
        'message': 'Route not found'
    }), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        'status': 'error',
        'message': 'Internal server error'
    }), 500

# ============================================
# 🚀 SERVER STARTUP
# ============================================

if __name__ == '__main__':
    # Initialize database
    init_db()
    
    print("🚀 Flask Password Change Server Starting...")
    print("📖 Password change demo: http://localhost:5000")
    print("\n🔐 API Endpoints:")
    print("   POST http://localhost:5000/api/auth/register")
    print("   POST http://localhost:5000/api/auth/login")
    print("   PUT  http://localhost:5000/api/auth/change-password")
    print("   GET  http://localhost:5000/api/auth/profile")
    
    app.run(debug=True, port=5000)