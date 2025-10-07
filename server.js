// Load environment variables from .env file
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Import route handlers
const authRoutes = require('./routes/auth');
const User = require('./models/User');

// Create Express application
const app = express();

// Get port from environment or use default
const PORT = process.env.PORT || 5000;

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middleware setup
app.use(cors()); // Enable CORS for all routes
app.use(express.json({ limit: '10mb' })); // Parse JSON bodies with size limit
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Basic logging middleware for development
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
  });
}

// Connect to MongoDB database
const connectDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB successfully');
    return true;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    console.log('⚠️  Server will continue running in development mode without database');
    console.log('💡 To fix this: Add your IP address to MongoDB Atlas whitelist or use local MongoDB');
    return false;
  }
};

// API Routes
app.use('/api/auth', authRoutes);

// Database viewer routes (for development only)
if (process.env.NODE_ENV !== 'production') {
  // Get all users (without passwords)
  app.get('/api/db/users', async (req, res) => {
    try {
      const users = await User.find({}).select('-password');
      res.json({
        success: true,
        count: users.length,
        data: users
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching users',
        error: error.message
      });
    }
  });

  // Get specific user by ID
  app.get('/api/db/users/:id', async (req, res) => {
    try {
      const user = await User.findById(req.params.id).select('-password');
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching user',
        error: error.message
      });
    }
  });

  // Database stats
  app.get('/api/db/stats', async (req, res) => {
    try {
      const userCount = await User.countDocuments();
      const recentUsers = await User.find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .select('name email createdAt');

      res.json({
        success: true,
        stats: {
          totalUsers: userCount,
          recentUsers: recentUsers
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching database stats',
        error: error.message
      });
    }
  });

  // Database viewer HTML page
  app.get('/db-viewer', (req, res) => {
    res.send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>TravelEase Database Viewer</title>
          <style>
              body { font-family: Arial, sans-serif; margin: 20px; background: #f0f8ff; }
              .container { max-width: 1200px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
              h1 { color: #5087A6; text-align: center; margin-bottom: 30px; }
              .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 20px 0; }
              .stat-card { background: linear-gradient(135deg, #5087A6, #74A7C2); color: white; padding: 20px; border-radius: 8px; text-align: center; }
              .stat-card h3 { margin: 0 0 10px 0; font-size: 1.2em; }
              .stat-card p { margin: 0; font-size: 2em; font-weight: bold; }
              .users-table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              .users-table th, .users-table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
              .users-table th { background: #5087A6; color: white; }
              .users-table tbody tr:nth-child(even) { background: #f9f9f9; }
              .users-table tbody tr:hover { background: #e3f2fd; }
              .btn { background: #5087A6; color: white; border: none; padding: 10px 20px; border-radius: 4px; cursor: pointer; margin: 5px; transition: background 0.3s; }
              .btn:hover { background: #2F7D7D; }
              .loading { text-align: center; margin: 20px; color: #6D6D6D; }
              .profile-pic { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; }
              .no-data { text-align: center; padding: 40px; color: #6D6D6D; }
          </style>
      </head>
      <body>
          <div class="container">
              <h1>🗄️ TravelEase Database Viewer</h1>
              
              <div class="stats" id="stats">
                  <div class="stat-card">
                      <h3>Total Users</h3>
                      <p id="userCount">Loading...</p>
                  </div>
                  <div class="stat-card">
                      <h3>Database Status</h3>
                      <p id="dbStatus">✅ Connected</p>
                  </div>
              </div>

              <div style="text-align: center; margin: 20px 0;">
                  <button class="btn" onclick="loadUsers()">🔄 Load All Users</button>
                  <button class="btn" onclick="loadStats()">📊 Refresh Stats</button>
              </div>

              <div id="usersContainer">
                  <div class="loading">Click "Load All Users" to view database data</div>
              </div>
          </div>

          <script>
              async function loadStats() {
                  try {
                      const response = await fetch('/api/db/stats');
                      const data = await response.json();
                      
                      if (data.success) {
                          document.getElementById('userCount').textContent = data.stats.totalUsers;
                      }
                  } catch (error) {
                      console.error('Error loading stats:', error);
                      document.getElementById('userCount').textContent = 'Error';
                  }
              }

              async function loadUsers() {
                  document.getElementById('usersContainer').innerHTML = '<div class="loading">Loading users...</div>';
                  
                  try {
                      const response = await fetch('/api/db/users');
                      const data = await response.json();
                      
                      if (data.success) {
                          displayUsers(data.data, data.count);
                      } else {
                          document.getElementById('usersContainer').innerHTML = '<div class="no-data">❌ Error loading users: ' + data.message + '</div>';
                      }
                  } catch (error) {
                      document.getElementById('usersContainer').innerHTML = '<div class="no-data">❌ Error loading users: ' + error.message + '</div>';
                  }
              }

              function displayUsers(users, count) {
                  if (users.length === 0) {
                      document.getElementById('usersContainer').innerHTML = '<div class="no-data">📭 No users found in database.<br><small>Register some users to see data here.</small></div>';
                      return;
                  }

                  let html = \`<h3>👥 Users in Database (\${count} total)</h3>\`;
                  html += '<table class="users-table"><thead><tr><th>Profile</th><th>Name</th><th>Email</th><th>Mobile</th><th>Bio</th><th>Joined</th></tr></thead><tbody>';
                  
                  users.forEach(user => {
                      html += '<tr>';
                      html += '<td>' + (user.profilePicture ? \`<img src="\${user.profilePicture}" class="profile-pic" alt="Profile">\` : '👤') + '</td>';
                      html += '<td>' + (user.name || 'N/A') + '</td>';
                      html += '<td>' + (user.email || 'N/A') + '</td>';
                      html += '<td>' + (user.mobile || 'N/A') + '</td>';
                      html += '<td>' + (user.bio || 'No bio') + '</td>';
                      html += '<td>' + (user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A') + '</td>';
                      html += '</tr>';
                  });
                  
                  html += '</tbody></table>';
                  document.getElementById('usersContainer').innerHTML = html;
              }

              // Load stats on page load
              loadStats();
          </script>
      </body>
      </html>
    `);
  });
}

// Root endpoint for API health check
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'Authentication API is running successfully!',
    timestamp: new Date().toISOString(),
    endpoints: {
      signup: 'POST /api/auth/signup',
      login: 'POST /api/auth/login',
      profile: 'GET /api/auth/profile (requires token)'
    }
  });
});

// Handle 404 for undefined routes
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Route ${req.originalUrl} not found`
  });
});

// Global error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  
  res.status(error.status || 500).json({
    status: 'error',
    message: process.env.NODE_ENV === 'development' 
      ? error.message 
      : 'Something went wrong on the server'
  });
});

// Graceful shutdown handling
process.on('SIGTERM', async () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  try {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
  } catch (error) {
    console.log('Database connection already closed');
  }
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received. Shutting down gracefully...');
  try {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
  } catch (error) {
    console.log('Database connection already closed');
  }
  process.exit(0);
});

// Start the server
const startServer = async () => {
  try {
    // Try to connect to database (but don't fail if it doesn't work)
    const dbConnected = await connectDatabase();
    
    // Start listening for requests regardless of database connection
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📖 API Documentation available at http://localhost:${PORT}`);
      console.log(`🔐 Authentication endpoints:`);
      console.log(`   - POST http://localhost:${PORT}/api/auth/signup`);
      console.log(`   - POST http://localhost:${PORT}/api/auth/login`);
      console.log(`   - GET http://localhost:${PORT}/api/auth/profile`);
      
      if (!dbConnected) {
        console.log(`⚠️  Database not connected - some features may not work`);
        console.log(`💡 Visit MongoDB Atlas and whitelist your IP address to fix this`);
      }
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Initialize the server
startServer();