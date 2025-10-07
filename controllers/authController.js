const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');

// Helper function to generate JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { userId: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};

// Helper function to send success response
const sendSuccessResponse = (res, statusCode, message, data = null) => {
  const response = {
    status: 'success',
    message: message
  };
  
  if (data) {
    response.data = data;
  }
  
  return res.status(statusCode).json(response);
};

// Helper function to send error response
const sendErrorResponse = (res, statusCode, message) => {
  return res.status(statusCode).json({
    status: 'error',
    message: message
  });
};

// Controller for user signup
const signup = async (req, res) => {
  try {
    // Check for validation errors from express-validator
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendErrorResponse(res, 400, errors.array()[0].msg);
    }

    const { name, email, mobile, password } = req.body;

    // Check if user already exists with this email
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return sendErrorResponse(res, 409, 'User already exists with this email address');
    }

    // Check if user already exists with this mobile number
    const existingMobile = await User.findOne({ mobile });
    if (existingMobile) {
      return sendErrorResponse(res, 409, 'User already exists with this mobile number');
    }

    // Create new user (password will be hashed automatically by the pre-save middleware)
    const newUser = new User({
      name,
      email,
      mobile,
      password
    });

    // Save user to database
    const savedUser = await newUser.save();

    // Generate JWT token for the new user
    const token = generateToken(savedUser._id);

    // Send success response with token and user data
    sendSuccessResponse(res, 201, 'User registered successfully', {
      token: token,
      user: savedUser
    });

  } catch (error) {
    console.error('Signup error:', error);
    
    // Handle duplicate key error (in case unique index fails)
    if (error.code === 11000) {
      return sendErrorResponse(res, 409, 'User already exists with this email address');
    }
    
    // Handle validation errors from Mongoose
    if (error.name === 'ValidationError') {
      const errorMessage = Object.values(error.errors)[0].message;
      return sendErrorResponse(res, 400, errorMessage);
    }
    
    // Handle any other server errors
    sendErrorResponse(res, 500, 'Internal server error during registration');
  }
};

// Controller for user login
const login = async (req, res) => {
  try {
    // Check for validation errors from express-validator
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendErrorResponse(res, 400, errors.array()[0].msg);
    }

    const { email, password } = req.body;

    // Find user by email or mobile and include password field for comparison
    // Check if the input looks like a phone number (starts with + or contains only digits)
    const isPhoneNumber = /^[\+]?[0-9\s\-\(\)]+$/.test(email);
    
    let user;
    if (isPhoneNumber) {
      // Search by mobile number
      user = await User.findOne({ mobile: email }).select('+password');
    } else {
      // Search by email
      user = await User.findOne({ email: email }).select('+password');
    }
    
    if (!user) {
      return sendErrorResponse(res, 401, 'Invalid email/mobile or password');
    }

    // Compare provided password with hashed password in database
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return sendErrorResponse(res, 401, 'Invalid email or password');
    }

    // Generate JWT token for authenticated user
    const token = generateToken(user._id);

    // Remove password from user object before sending response
    user.password = undefined;

    // Send success response with token and user data
    sendSuccessResponse(res, 200, 'Login successful', {
      token: token,
      user: user
    });

  } catch (error) {
    console.error('Login error:', error);
    sendErrorResponse(res, 500, 'Internal server error during login');
  }
};

// Controller to get current user profile (for protected routes)
const getProfile = async (req, res) => {
  try {
    // User ID is available from auth middleware
    const user = await User.findById(req.userId);
    if (!user) {
      return sendErrorResponse(res, 404, 'User not found');
    }

    sendSuccessResponse(res, 200, 'Profile retrieved successfully', {
      user: user
    });

  } catch (error) {
    console.error('Get profile error:', error);
    sendErrorResponse(res, 500, 'Internal server error while fetching profile');
  }
};

// Controller to upload profile picture
const uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return sendErrorResponse(res, 400, 'No image file provided');
    }

    // Update user's profile picture in database
    const user = await User.findById(req.userId);
    if (!user) {
      return sendErrorResponse(res, 404, 'User not found');
    }

    // Save the file path (relative to server root)
    user.profilePicture = `/uploads/${req.file.filename}`;
    await user.save();

    sendSuccessResponse(res, 200, 'Profile picture uploaded successfully', {
      profilePicture: user.profilePicture,
      user: user
    });

  } catch (error) {
    console.error('Upload profile picture error:', error);
    sendErrorResponse(res, 500, 'Internal server error while uploading profile picture');
  }
};

// Controller to update user profile
const updateProfile = async (req, res) => {
  try {
    // Validate that user exists first
    const existingUser = await User.findById(req.userId);
    if (!existingUser) {
      return sendErrorResponse(res, 404, 'User not found');
    }

    // Define allowed fields for update
    const allowedUpdates = ['name', 'bio', 'address', 'dateOfBirth', 'gender'];
    const updates = {};
    
    // Build update object with only provided fields
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined && req.body[field] !== null) {
        // Handle empty strings by not including them in updates
        if (typeof req.body[field] === 'string' && req.body[field].trim() === '') {
          // Skip empty strings to avoid validation errors
          return;
        }
        updates[field] = req.body[field];
      }
    });

    // If no valid updates provided, return current user
    if (Object.keys(updates).length === 0) {
      return sendSuccessResponse(res, 200, 'No changes to update', {
        user: existingUser
      });
    }

    // Update user directly in database without full validation
    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      { 
        new: true, 
        runValidators: false  // Skip validation to avoid required field errors
      }
    );

    sendSuccessResponse(res, 200, 'Profile updated successfully', {
      user: updatedUser
    });

  } catch (error) {
    console.error('Update profile error:', error);
    sendErrorResponse(res, 500, 'Internal server error while updating profile');
  }
};

// Controller to change user password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Validate input
    if (!currentPassword || !newPassword) {
      return sendErrorResponse(res, 400, 'Current password and new password are required');
    }

    // Get user with password field (since it's excluded by default)
    const user = await User.findById(req.userId).select('+password');
    if (!user) {
      return sendErrorResponse(res, 404, 'User not found');
    }

    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return sendErrorResponse(res, 400, 'Current password is incorrect');
    }

    // Validate new password strength
    if (newPassword.length < 6) {
      return sendErrorResponse(res, 400, 'New password must be at least 6 characters long');
    }

    // Hash the new password manually and update directly
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password directly without validation to avoid mobile field requirement
    await User.findByIdAndUpdate(
      req.userId,
      { $set: { password: hashedPassword } },
      { runValidators: false }
    );

    sendSuccessResponse(res, 200, 'Password changed successfully');

  } catch (error) {
    console.error('Change password error:', error);
    sendErrorResponse(res, 500, 'Internal server error while changing password');
  }
};

// Temporary admin function to reset password (for development only)
const resetUserPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return sendErrorResponse(res, 400, 'Email and new password are required');
    }

    // Find user first
    const user = await User.findOne({ email });
    if (!user) {
      return sendErrorResponse(res, 404, 'User not found');
    }

    // Hash the password manually and update directly in database
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password directly without validation
    await User.findOneAndUpdate(
      { email },
      { $set: { password: hashedPassword } },
      { runValidators: false }
    );

    sendSuccessResponse(res, 200, `Password reset successfully for user: ${user.name}. New password: ${newPassword}`);

  } catch (error) {
    console.error('Reset password error:', error);
    sendErrorResponse(res, 500, 'Internal server error while resetting password');
  }
};

module.exports = {
  signup,
  login,
  getProfile,
  uploadProfilePicture,
  updateProfile,
  changePassword,
  resetUserPassword
};