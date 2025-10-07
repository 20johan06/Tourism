# Authentication Backend API

A complete, production-ready authentication system built with Node.js, Express.js, MongoDB, and JWT tokens. This project provides secure user registration, login, and protected routes with proper error handling and validation.

## Features

- 🔐 **Secure Authentication**: JWT-based authentication system
- 🛡️ **Password Security**: Bcrypt hashing with salt rounds
- ✅ **Input Validation**: Comprehensive validation using express-validator
- 🗄️ **MongoDB Integration**: Mongoose ODM with schema validation
- 🚀 **Production Ready**: Error handling, logging, and graceful shutdown
- 📝 **Clean Code Structure**: Organized in MVC pattern
- 🔒 **Protected Routes**: Middleware for route protection

## Project Structure

```
├── server.js                     # Main application entry point
├── package.json                  # Dependencies and scripts
├── .env                         # Environment variables
├── models/
│   └── User.js                  # User schema and methods
├── controllers/
│   └── authController.js        # Authentication business logic
├── routes/
│   └── auth.js                  # Authentication routes
└── middleware/
    └── authMiddleware.js        # JWT verification middleware
```

## Installation

1. **Clone or download the project**
   ```bash
   cd your-project-directory
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy the `.env` file and update the values:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/auth_db
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
   JWT_EXPIRES_IN=1d
   NODE_ENV=development
   ```

4. **Make sure MongoDB is running**
   - Install MongoDB locally or use MongoDB Atlas
   - Update the `MONGODB_URI` in your `.env` file

5. **Start the server**
   ```bash
   # Development mode with nodemon
   npm run dev
   
   # Production mode
   npm start
   ```

## API Endpoints

### Base URL
```
http://localhost:5000
```

### Authentication Endpoints

#### 1. **User Registration**
- **URL**: `POST /api/auth/signup`
- **Description**: Register a new user
- **Request Body**:
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "Password123"
  }
  ```
- **Success Response** (201):
  ```json
  {
    "status": "success",
    "message": "User registered successfully",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "_id": "64f1a2b3c4d5e6f7g8h9i0j1",
        "name": "John Doe",
        "email": "john@example.com",
        "createdAt": "2023-09-22T10:30:00.000Z",
        "updatedAt": "2023-09-22T10:30:00.000Z"
      }
    }
  }
  ```

#### 2. **User Login**
- **URL**: `POST /api/auth/login`
- **Description**: Authenticate user and get token
- **Request Body**:
  ```json
  {
    "email": "john@example.com",
    "password": "Password123"
  }
  ```
- **Success Response** (200):
  ```json
  {
    "status": "success",
    "message": "Login successful",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "_id": "64f1a2b3c4d5e6f7g8h9i0j1",
        "name": "John Doe",
        "email": "john@example.com",
        "createdAt": "2023-09-22T10:30:00.000Z",
        "updatedAt": "2023-09-22T10:30:00.000Z"
      }
    }
  }
  ```

#### 3. **Get User Profile** (Protected)
- **URL**: `GET /api/auth/profile`
- **Description**: Get current user profile
- **Headers**: 
  ```
  Authorization: Bearer <your-jwt-token>
  ```
- **Success Response** (200):
  ```json
  {
    "status": "success",
    "message": "Profile retrieved successfully",
    "data": {
      "user": {
        "_id": "64f1a2b3c4d5e6f7g8h9i0j1",
        "name": "John Doe",
        "email": "john@example.com",
        "createdAt": "2023-09-22T10:30:00.000Z",
        "updatedAt": "2023-09-22T10:30:00.000Z"
      }
    }
  }
  ```

### Error Responses

All error responses follow this format:
```json
{
  "status": "error",
  "message": "Error description"
}
```

Common error codes:
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid credentials or token)
- `409` - Conflict (user already exists)
- `404` - Not Found
- `500` - Internal Server Error

## Usage Examples

### Using cURL

**Register a new user:**
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "Password123"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "Password123"
  }'
```

**Get profile (replace TOKEN with actual token):**
```bash
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer TOKEN"
```

### Using JavaScript (Frontend)

```javascript
// Register user
const registerUser = async (userData) => {
  const response = await fetch('http://localhost:5000/api/auth/signup', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData)
  });
  
  const data = await response.json();
  if (data.status === 'success') {
    localStorage.setItem('token', data.data.token);
  }
  return data;
};

// Login user
const loginUser = async (credentials) => {
  const response = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials)
  });
  
  const data = await response.json();
  if (data.status === 'success') {
    localStorage.setItem('token', data.data.token);
  }
  return data;
};

// Get user profile
const getUserProfile = async () => {
  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:5000/api/auth/profile', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  return await response.json();
};
```

## Validation Rules

### Registration
- **Name**: 2-50 characters, letters and spaces only
- **Email**: Valid email format, automatically normalized
- **Password**: Minimum 6 characters, must contain lowercase, uppercase, and number

### Login
- **Email**: Valid email format required
- **Password**: Required field

## Security Features

- **Password Hashing**: Bcrypt with salt rounds (12)
- **JWT Tokens**: Secure token-based authentication
- **Input Validation**: Comprehensive validation and sanitization
- **Error Handling**: Secure error messages without sensitive data
- **CORS**: Configured for cross-origin requests
- **Environment Variables**: Sensitive data stored in environment

## Environment Configuration

Create a `.env` file with these variables:

```env
# Server Configuration
PORT=5000

# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/auth_db

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
JWT_EXPIRES_IN=1d

# Environment
NODE_ENV=development
```

## Development

**Scripts available:**
- `npm start` - Run in production mode
- `npm run dev` - Run in development mode with nodemon

## Production Deployment

1. **Set environment variables** for production
2. **Change JWT_SECRET** to a strong, random string
3. **Update MONGODB_URI** to your production database
4. **Set NODE_ENV=production**
5. **Use a process manager** like PM2 for production

## Contributing

1. Follow the existing code structure
2. Add proper error handling
3. Include validation for new endpoints
4. Update documentation for new features

## License

MIT License - feel free to use this code for your projects!

---

**Note**: This is a complete, production-ready authentication system. Make sure to change the JWT secret and other sensitive configuration before deploying to production.