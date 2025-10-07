// TravelEase Authentication Utility
// Add this script to any page that needs authentication

class AuthManager {
    constructor() {
        this.API_BASE_URL = 'http://localhost:3004/api/auth';
        this.isServerAvailable = null;
        this.checkServerAvailability();
    }
    
    // Check if server is available
    async checkServerAvailability() {
        try {
            const response = await fetch(this.API_BASE_URL.replace('/api/auth', ''), {
                method: 'GET',
                signal: AbortSignal.timeout(3000) // 3 second timeout
            });
            this.isServerAvailable = response.ok;
        } catch (error) {
            console.log('🔄 Server not available, using offline mode');
            this.isServerAvailable = false;
        }
        return this.isServerAvailable;
    }
    
    // Offline signup
    offlineSignup(userData) {
        // Store user data locally
        const users = JSON.parse(localStorage.getItem('offlineUsers') || '[]');
        const existingUser = users.find(user => user.email === userData.email);
        
        if (existingUser) {
            throw new Error('User with this email already exists');
        }
        
        const newUser = {
            _id: Date.now(),
            name: userData.name,
            email: userData.email,
            mobile: userData.mobile || '',
            password: userData.password, // In real app, this would be hashed
            profilePicture: '/uploads/default-avatar.png',
            createdAt: new Date().toISOString()
        };
        
        users.push(newUser);
        localStorage.setItem('offlineUsers', JSON.stringify(users));
        
        // Generate fake token
        const token = 'offline_token_' + Date.now();
        localStorage.setItem('authToken', token);
        localStorage.setItem('user', JSON.stringify(newUser));
        
        return { user: newUser, token };
    }
    
    // Offline login
    offlineLogin(email, password) {
        const users = JSON.parse(localStorage.getItem('offlineUsers') || '[]');
        const user = users.find(u => u.email === email && u.password === password);
        
        if (!user) {
            throw new Error('Invalid email or password');
        }
        
        // Generate fake token
        const token = 'offline_token_' + Date.now();
        localStorage.setItem('authToken', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        return { user, token };
    }
    
    // Get stored authentication token
    getToken() {
        return localStorage.getItem('authToken');
    }
    
    // Get stored user data
    getUser() {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    }
    
    // Check if user is logged in
    isLoggedIn() {
        return !!this.getToken();
    }
    
    // Logout user (clear stored data)
    logout() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    }
    
    // Get user profile from server (verify token is still valid)
    async getUserProfile() {
        const token = this.getToken();
        if (!token) {
            throw new Error('No authentication token found');
        }
        
        try {
            const response = await fetch(`${this.API_BASE_URL}/profile`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            const data = await response.json();
            
            if (data.status === 'success') {
                // Update stored user data
                localStorage.setItem('user', JSON.stringify(data.data.user));
                return data.data.user;
            } else {
                // Token might be expired or invalid
                this.logout();
                throw new Error(data.message || 'Authentication failed');
            }
        } catch (error) {
            console.error('Profile fetch error:', error);
            throw error;
        }
    }
    
    // Protect a page - redirect to login if not authenticated
    requireAuth() {
        if (!this.isLoggedIn()) {
            alert('Please log in to access this page');
            window.location.href = 'login.html';
            return false;
        }
        return true;
    }
    
    // Display user info in navbar or header
    displayUserInfo(elementId) {
        const user = this.getUser();
        const element = document.getElementById(elementId);
        
        if (user && element) {
            element.innerHTML = `
                <span>Welcome, ${user.name}!</span>
                <button onclick="auth.logout()" style="margin-left: 10px; padding: 5px 10px; background: #e74c3c; color: white; border: none; border-radius: 5px; cursor: pointer;">
                    Logout
                </button>
            `;
        }
    }
    
    // Profile update functionality
    async updateProfile(profileData) {
        try {
            // Check if server is available
            await this.checkServerAvailability();
            
            if (this.isServerAvailable) {
                // Try server update
                const token = this.getToken();
                if (!token) {
                    throw new Error('Not authenticated');
                }
                
                const response = await fetch(`${this.API_BASE_URL}/update-profile`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(profileData)
                });
                
                const data = await response.json();
                
                if (data.status === 'success') {
                    // Update stored user data
                    localStorage.setItem('user', JSON.stringify(data.data.user));
                    return { success: true, message: 'Profile updated successfully!' };
                } else {
                    throw new Error(data.message || 'Profile update failed');
                }
            } else {
                // Use offline mode
                const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
                if (!currentUser._id) {
                    throw new Error('User not found');
                }
                
                // Update current user data
                const updatedUser = { ...currentUser, ...profileData, updatedAt: new Date().toISOString() };
                localStorage.setItem('user', JSON.stringify(updatedUser));
                
                // Update in offline users array if it exists
                const users = JSON.parse(localStorage.getItem('offlineUsers') || '[]');
                const userIndex = users.findIndex(u => u._id === currentUser._id);
                if (userIndex !== -1) {
                    users[userIndex] = updatedUser;
                    localStorage.setItem('offlineUsers', JSON.stringify(users));
                }
                
                return { success: true, message: 'Profile updated successfully (offline mode)!' };
            }
        } catch (error) {
            console.error('Profile update error:', error);
            
            // Fallback to offline mode if server error
            try {
                const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
                if (!currentUser._id) {
                    throw new Error('User not found');
                }
                
                const updatedUser = { ...currentUser, ...profileData, updatedAt: new Date().toISOString() };
                localStorage.setItem('user', JSON.stringify(updatedUser));
                
                const users = JSON.parse(localStorage.getItem('offlineUsers') || '[]');
                const userIndex = users.findIndex(u => u._id === currentUser._id);
                if (userIndex !== -1) {
                    users[userIndex] = updatedUser;
                    localStorage.setItem('offlineUsers', JSON.stringify(users));
                }
                
                return { success: true, message: 'Profile updated successfully (offline mode)!' };
            } catch (offlineError) {
                return { success: false, message: 'Profile update failed: ' + offlineError.message };
            }
        }
    }
    
    // Profile picture update functionality
    async updateProfilePicture(file) {
        try {
            // Check if server is available
            await this.checkServerAvailability();
            
            if (this.isServerAvailable) {
                // Try server upload
                const token = this.getToken();
                if (!token) {
                    throw new Error('Not authenticated');
                }
                
                const formData = new FormData();
                formData.append('profilePicture', file);
                
                const response = await fetch(`${this.API_BASE_URL}/upload-profile-picture`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    body: formData
                });
                
                const data = await response.json();
                
                if (data.status === 'success') {
                    // Update stored user data
                    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
                    currentUser.profilePicture = data.data.profilePicture;
                    localStorage.setItem('user', JSON.stringify(currentUser));
                    return { success: true, message: 'Profile picture updated successfully!', profilePicture: data.data.profilePicture };
                } else {
                    throw new Error(data.message || 'Profile picture update failed');
                }
            } else {
                // Use offline mode - convert file to base64
                return new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        try {
                            const base64 = e.target.result;
                            const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
                            currentUser.profilePicture = base64;
                            currentUser.updatedAt = new Date().toISOString();
                            localStorage.setItem('user', JSON.stringify(currentUser));
                            
                            // Update in offline users array if it exists
                            const users = JSON.parse(localStorage.getItem('offlineUsers') || '[]');
                            const userIndex = users.findIndex(u => u._id === currentUser._id);
                            if (userIndex !== -1) {
                                users[userIndex] = currentUser;
                                localStorage.setItem('offlineUsers', JSON.stringify(users));
                            }
                            
                            resolve({ success: true, message: 'Profile picture updated successfully (offline mode)!', profilePicture: base64 });
                        } catch (error) {
                            resolve({ success: false, message: 'Failed to update profile picture: ' + error.message });
                        }
                    };
                    reader.readAsDataURL(file);
                });
            }
        } catch (error) {
            console.error('Profile picture update error:', error);
            return { success: false, message: 'Profile picture update failed: ' + error.message };
        }
    }
    
    // Get current user profile
    getCurrentUserProfile() {
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            return user;
        } catch (error) {
            console.error('Error getting user profile:', error);
            return {};
        }
    }
}

// Create global auth instance
const auth = new AuthManager();

// Example usage in your HTML pages:
// 
// 1. To protect a page:
//    <script>auth.requireAuth();</script>
//
// 2. To show user info:
//    <div id="userInfo"></div>
//    <script>auth.displayUserInfo('userInfo');</script>
//
// 3. To logout:
//    <button onclick="auth.logout()">Logout</button>