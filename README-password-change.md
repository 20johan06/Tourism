# 🔐 Complete Password Change Feature

A secure, production-ready password change implementation with HTML form, JavaScript validation, and backend APIs for both Node.js/Express and Python/Flask.

## 🚀 Quick Start

1. **View the Demo**: Open `password-change-demo.html` in your browser
2. **Login with**: `johanbenedict2530@gmail.com` / `123456`
3. **Change Password**: Use current password `123456` to change to a new one

## 📁 Files Included

### Frontend
- `password-change-demo.html` - Complete working demo with UI
- `password-changer.js` - Reusable JavaScript module

### Backend
- `password-change-server.js` - Node.js/Express implementation
- `password-change-flask.py` - Python/Flask implementation

## 🔧 Implementation Guide

### HTML Form Structure

```html
<form id="passwordChangeForm">
    <div class="form-group">
        <label for="currentPassword">Current Password</label>
        <input type="password" id="currentPassword" required>
    </div>
    
    <div class="form-group">
        <label for="newPassword">New Password</label>
        <input type="password" id="newPassword" required>
        <div id="passwordStrength" class="password-strength"></div>
    </div>
    
    <div class="form-group">
        <label for="confirmPassword">Confirm New Password</label>
        <input type="password" id="confirmPassword" required>
    </div>
    
    <button type="submit" id="changePasswordBtn">Change Password</button>
</form>
```

### JavaScript Integration

```javascript
// Initialize password changer
const passwordChanger = new PasswordChanger({
    apiBaseUrl: 'http://localhost:3004',
    authToken: 'your-jwt-token-here',
    onSuccess: (message) => alert('Success: ' + message),
    onError: (message) => alert('Error: ' + message)
});

// Or handle form submission manually
document.getElementById('passwordChangeForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // Validation
    if (newPassword !== confirmPassword) {
        alert('Passwords do not match');
        return;
    }
    
    // API call
    try {
        const response = await fetch('/api/auth/change-password', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + authToken
            },
            body: JSON.stringify({
                currentPassword,
                newPassword
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Password changed successfully!');
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        alert('Network error: ' + error.message);
    }
});
```

## 🔐 Backend Implementation

### Node.js/Express

```javascript
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Middleware to verify JWT token
const authenticateToken = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            status: 'error',
            message: 'Access token required'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (error) {
        return res.status(403).json({
            status: 'error',
            message: 'Invalid or expired token'
        });
    }
};

// Password change endpoint
app.put('/api/auth/change-password', authenticateToken, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        // Validation
        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                status: 'error',
                message: 'Current password and new password are required'
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                status: 'error',
                message: 'New password must be at least 6 characters long'
            });
        }

        // Get user with password field
        const user = await User.findById(req.userId).select('+password');
        if (!user) {
            return res.status(404).json({
                status: 'error',
                message: 'User not found'
            });
        }

        // Verify current password
        const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
        if (!isCurrentPasswordValid) {
            return res.status(400).json({
                status: 'error',
                message: 'Current password is incorrect'
            });
        }

        // Hash new password
        const saltRounds = 12;
        const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

        // Update password in database
        await User.findByIdAndUpdate(
            req.userId,
            { $set: { password: hashedNewPassword } },
            { runValidators: false }
        );

        res.status(200).json({
            status: 'success',
            message: 'Password changed successfully'
        });

    } catch (error) {
        console.error('Password change error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Internal server error while changing password'
        });
    }
});
```

### Python/Flask

```python
from flask import Flask, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
import jwt
from functools import wraps

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key'

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'status': 'error', 'message': 'Token required'}), 401
            
        try:
            if token.startswith('Bearer '):
                token = token[7:]
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
            current_user_id = data['user_id']
        except:
            return jsonify({'status': 'error', 'message': 'Invalid token'}), 401
            
        return f(current_user_id, *args, **kwargs)
    return decorated

@app.route('/api/auth/change-password', methods=['PUT'])
@token_required
def change_password(current_user_id):
    try:
        data = request.get_json()
        current_password = data.get('currentPassword')
        new_password = data.get('newPassword')
        
        # Validation
        if not current_password or not new_password:
            return jsonify({
                'status': 'error',
                'message': 'Current password and new password are required'
            }), 400
            
        if len(new_password) < 6:
            return jsonify({
                'status': 'error',
                'message': 'New password must be at least 6 characters long'
            }), 400
            
        # Get user from database (implement your database logic here)
        user = get_user_by_id(current_user_id)
        if not user:
            return jsonify({
                'status': 'error',
                'message': 'User not found'
            }), 404
            
        # Verify current password
        if not check_password_hash(user['password_hash'], current_password):
            return jsonify({
                'status': 'error',
                'message': 'Current password is incorrect'
            }), 400
            
        # Hash new password and update database
        new_password_hash = generate_password_hash(new_password)
        update_user_password(current_user_id, new_password_hash)
        
        return jsonify({
            'status': 'success',
            'message': 'Password changed successfully'
        }), 200
        
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': 'Internal server error'
        }), 500
```

## 🔒 Security Features

### Password Requirements
- ✅ Minimum 6 characters (configurable)
- ✅ Must contain uppercase letter
- ✅ Must contain lowercase letter  
- ✅ Must contain at least one number
- ✅ Optional special character requirement

### Security Measures
- ✅ **bcrypt/PBKDF2 hashing** - Industry standard password hashing
- ✅ **JWT Authentication** - Secure token-based authentication
- ✅ **Input validation** - Both client and server-side validation
- ✅ **Current password verification** - Must provide current password
- ✅ **Password confirmation** - Confirm new password to prevent typos
- ✅ **Rate limiting ready** - Easy to add rate limiting middleware
- ✅ **HTTPS ready** - Works with SSL/TLS encryption
- ✅ **SQL injection prevention** - Parameterized queries
- ✅ **XSS prevention** - Proper input sanitization

## 🎨 UI Features

### User Experience
- ✅ **Real-time password strength** - Visual feedback as user types
- ✅ **Password visibility toggle** - Show/hide password option
- ✅ **Requirement checklist** - Visual indicators for password requirements
- ✅ **Loading states** - Shows progress during API calls
- ✅ **Error handling** - Clear error messages
- ✅ **Responsive design** - Works on all device sizes
- ✅ **Accessibility** - Proper labels and ARIA attributes

### Visual Feedback
- 🔴 **Weak** - Less than 2 requirements met
- 🟡 **Fair** - 2-3 requirements met
- 🟢 **Good** - 3 requirements met
- 🔵 **Strong** - All requirements met

## 🚀 Running the Examples

### Node.js Server
```bash
# Install dependencies
npm install express bcryptjs jsonwebtoken mongoose cors dotenv

# Run the server
node password-change-server.js

# Server will start on http://localhost:3004
```

### Flask Server
```bash
# Install dependencies
pip install flask flask-cors pyjwt werkzeug

# Run the server
python password-change-flask.py

# Server will start on http://localhost:5000
```

### Test the Frontend
1. Open `password-change-demo.html` in your browser
2. Make sure your backend server is running
3. Update the API URL in the JavaScript if needed
4. Test the complete flow!

## 📋 API Endpoints

### Change Password
```
PUT /api/auth/change-password
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
    "currentPassword": "old_password",
    "newPassword": "new_password"
}
```

**Success Response:**
```json
{
    "status": "success",
    "message": "Password changed successfully"
}
```

**Error Responses:**
```json
{
    "status": "error",
    "message": "Current password is incorrect"
}
```

### Additional Endpoints
- `POST /api/auth/login` - User authentication
- `POST /api/auth/register` - User registration
- `GET /api/auth/profile` - Get user profile

## 🔧 Customization

### Frontend Customization
```javascript
// Custom password requirements
const customPasswordChanger = new PasswordChanger({
    apiBaseUrl: 'https://your-api.com',
    validateStrength: true,
    onSuccess: (message) => {
        // Custom success handling
        showNotification(message, 'success');
    },
    onError: (message) => {
        // Custom error handling
        showNotification(message, 'error');
    }
});
```

### Backend Customization
```javascript
// Custom password requirements
const passwordRequirements = {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true
};

// Custom validation function
function validatePassword(password) {
    if (password.length < passwordRequirements.minLength) {
        return { valid: false, message: `Password must be at least ${passwordRequirements.minLength} characters` };
    }
    // Add more validation...
    return { valid: true };
}
```

## 🐛 Error Handling

### Common Error Messages
- `"Current password is incorrect"` - User entered wrong current password
- `"New passwords do not match"` - Confirmation password doesn't match
- `"Password must be at least 6 characters long"` - Password too short
- `"Access token required"` - No authentication token provided
- `"Invalid or expired token"` - Authentication token is invalid

### Frontend Error Handling
```javascript
try {
    const result = await passwordChanger.changePassword(current, newPass);
} catch (error) {
    if (error.message.includes('401')) {
        // Redirect to login
        window.location.href = '/login';
    } else if (error.message.includes('400')) {
        // Show validation error
        showError('Please check your input');
    } else {
        // Show generic error
        showError('Something went wrong. Please try again.');
    }
}
```

## 📱 Integration Examples

### React Integration
```jsx
import { PasswordChanger } from './password-changer.js';

function PasswordChangeForm() {
    const [authToken, setAuthToken] = useState('');
    
    useEffect(() => {
        const passwordChanger = new PasswordChanger({
            apiBaseUrl: process.env.REACT_APP_API_URL,
            authToken: authToken,
            onSuccess: (message) => {
                toast.success(message);
            },
            onError: (message) => {
                toast.error(message);
            }
        });
    }, [authToken]);
    
    return (
        <form id="passwordChangeForm">
            {/* Your form fields here */}
        </form>
    );
}
```

### Vue.js Integration
```vue
<template>
    <form id="passwordChangeForm" @submit="handleSubmit">
        <!-- Your form fields here -->
    </form>
</template>

<script>
import { PasswordChanger } from './password-changer.js';

export default {
    mounted() {
        this.passwordChanger = new PasswordChanger({
            apiBaseUrl: process.env.VUE_APP_API_URL,
            authToken: this.$store.state.auth.token,
            onSuccess: (message) => {
                this.$toast.success(message);
            },
            onError: (message) => {
                this.$toast.error(message);
            }
        });
    }
}
</script>
```

## 🔍 Testing

### Frontend Testing
```javascript
// Test password strength validation
const password = 'TestPassword123';
const result = PasswordUtils.validateStrength(password);
console.log(result); // { hasMinLength: true, hasUppercase: true, ... }

// Test password change
const passwordChanger = new PasswordChanger({ 
    apiBaseUrl: 'http://localhost:3004' 
});
```

### Backend Testing (Node.js with Jest)
```javascript
const request = require('supertest');
const app = require('./password-change-server');

describe('Password Change', () => {
    test('should change password with valid inputs', async () => {
        const response = await request(app)
            .put('/api/auth/change-password')
            .set('Authorization', 'Bearer valid-token')
            .send({
                currentPassword: 'oldPassword123',
                newPassword: 'newPassword123'
            });
            
        expect(response.status).toBe(200);
        expect(response.body.status).toBe('success');
    });
    
    test('should reject invalid current password', async () => {
        const response = await request(app)
            .put('/api/auth/change-password')
            .set('Authorization', 'Bearer valid-token')
            .send({
                currentPassword: 'wrongPassword',
                newPassword: 'newPassword123'
            });
            
        expect(response.status).toBe(400);
        expect(response.body.message).toBe('Current password is incorrect');
    });
});
```

## 📚 Additional Resources

- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [bcrypt Documentation](https://github.com/kelektiv/node.bcrypt.js)
- [JWT Best Practices](https://auth0.com/blog/a-look-at-the-latest-draft-for-jwt-bcp/)
- [Web Security Guidelines](https://developer.mozilla.org/en-US/docs/Web/Security)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - feel free to use in your projects!

---

**🔐 Made with security in mind - Production ready password change implementation**