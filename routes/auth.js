const express = require('express');
const { body } = require('express-validator');
const multer = require('multer');
const path = require('path');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

// Create Express router
const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter for images only
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

// Create multer upload instance
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: fileFilter
});

// Validation rules for user signup
const signupValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Name can only contain letters and spaces'),
  
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  
  body('mobile')
    .matches(/^[\+]?[1-9][\d]{0,15}$/)
    .withMessage('Please provide a valid mobile number'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number')
];

// Validation rules for user login (accepts email or mobile)
const loginValidation = [
  body('email')
    .custom((value) => {
      // Check if it's a valid email
      const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
      // Check if it's a valid mobile number
      const mobileRegex = /^[\+]?[1-9][\d]{0,15}$/;
      
      if (emailRegex.test(value) || mobileRegex.test(value)) {
        return true;
      }
      throw new Error('Please provide a valid email address or mobile number');
    }),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

// POST /signup - Register a new user
router.post('/signup', signupValidation, authController.signup);

// POST /login - Authenticate user and get token
router.post('/login', loginValidation, authController.login);

// GET /profile - Get current user profile (protected route)
router.get('/profile', authMiddleware, authController.getProfile);

// POST /upload-profile-picture - Upload profile picture (protected route)
router.post('/upload-profile-picture', authMiddleware, upload.single('profilePicture'), authController.uploadProfilePicture);

// PUT /update-profile - Update user profile data (protected route)
router.put('/update-profile', authMiddleware, authController.updateProfile);

// PUT /change-password - Change user password (protected route)
router.put('/change-password', authMiddleware, authController.changePassword);

// Export the router
module.exports = router;