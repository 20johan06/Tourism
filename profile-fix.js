// Comprehensive profile page fix - automatically detects and fixes any profile forms

(function() {
    'use strict';
    
    // Global configuration
    const API_BASE_URL = 'http://localhost:3004/api/auth';
    let serverAvailable = false;
    
    // Check server availability
    async function checkServerAvailability() {
        try {
            const response = await fetch(API_BASE_URL.replace('/api/auth', '/'), {
                method: 'GET',
                signal: AbortSignal.timeout(2000)
            });
            serverAvailable = response.ok;
            console.log('Server status:', serverAvailable ? 'Available' : 'Unavailable');
        } catch (error) {
            serverAvailable = false;
            console.log('Server unavailable, using offline mode');
        }
    }
    
    // Enhanced profile update function
    async function updateProfile(profileData) {
        try {
            if (serverAvailable) {
                // Try server update
                const token = localStorage.getItem('authToken');
                if (token) {
                    const response = await fetch(`${API_BASE_URL}/update-profile`, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify(profileData),
                        signal: AbortSignal.timeout(5000)
                    });
                    
                    if (response.ok) {
                        const data = await response.json();
                        if (data.status === 'success') {
                            localStorage.setItem('user', JSON.stringify(data.data.user));
                            return { success: true, message: 'Profile updated successfully!' };
                        }
                    }
                }
            }
            
            // Fallback to offline mode
            const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
            if (!currentUser._id && !currentUser.email) {
                // Create a basic user if none exists
                currentUser._id = 'offline_user_' + Date.now();
                currentUser.email = profileData.email || 'user@example.com';
                currentUser.name = profileData.name || profileData.fullName || 'User';
            }
            
            // Update user data
            Object.keys(profileData).forEach(key => {
                if (profileData[key] !== undefined && profileData[key] !== '') {
                    currentUser[key] = profileData[key];
                }
            });
            
            currentUser.updatedAt = new Date().toISOString();
            localStorage.setItem('user', JSON.stringify(currentUser));
            
            // Also update offline users array
            const users = JSON.parse(localStorage.getItem('offlineUsers') || '[]');
            const userIndex = users.findIndex(u => u._id === currentUser._id);
            if (userIndex !== -1) {
                users[userIndex] = currentUser;
            } else {
                users.push(currentUser);
            }
            localStorage.setItem('offlineUsers', JSON.stringify(users));
            
            return { success: true, message: 'Profile updated successfully (offline mode)!' };
            
        } catch (error) {
            console.error('Profile update error:', error);
            return { success: false, message: 'Failed to update profile: ' + error.message };
        }
    }
    
    // Enhanced profile picture update
    async function updateProfilePicture(file) {
        try {
            if (serverAvailable) {
                const token = localStorage.getItem('authToken');
                if (token) {
                    const formData = new FormData();
                    formData.append('profilePicture', file);
                    
                    const response = await fetch(`${API_BASE_URL}/upload-profile-picture`, {
                        method: 'POST',
                        headers: { 'Authorization': `Bearer ${token}` },
                        body: formData,
                        signal: AbortSignal.timeout(10000)
                    });
                    
                    if (response.ok) {
                        const data = await response.json();
                        if (data.status === 'success') {
                            const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
                            currentUser.profilePicture = data.data.profilePicture;
                            localStorage.setItem('user', JSON.stringify(currentUser));
                            return { success: true, message: 'Profile picture updated!', profilePicture: data.data.profilePicture };
                        }
                    }
                }
            }
            
            // Offline mode - convert to base64
            return new Promise((resolve) => {
                const reader = new FileReader();
                reader.onload = function(e) {
                    const base64 = e.target.result;
                    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
                    currentUser.profilePicture = base64;
                    localStorage.setItem('user', JSON.stringify(currentUser));
                    
                    // Update profile images in the page
                    document.querySelectorAll('.profile-picture img, .profile-img, [data-profile-img]').forEach(img => {
                        img.src = base64;
                    });
                    
                    resolve({ success: true, message: 'Profile picture updated (offline)!', profilePicture: base64 });
                };
                reader.onerror = () => resolve({ success: false, message: 'Failed to process image' });
                reader.readAsDataURL(file);
            });
        } catch (error) {
            return { success: false, message: 'Failed to update profile picture: ' + error.message };
        }
    }
    
    // Message display functions
    function showMessage(message, type = 'info') {
        // Remove existing messages
        document.querySelectorAll('.profile-message').forEach(el => el.remove());
        
        // Create message element
        const messageEl = document.createElement('div');
        messageEl.className = `profile-message ${type}`;
        messageEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 10px;
            color: white;
            font-weight: 500;
            z-index: 1000;
            max-width: 400px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.2);
            ${type === 'success' ? 'background: #51cf66;' : 
              type === 'error' ? 'background: #ff6b6b;' : 
              'background: #3498db;'}
        `;
        messageEl.textContent = message;
        
        document.body.appendChild(messageEl);
        
        // Auto remove after 5 seconds
        setTimeout(() => messageEl.remove(), 5000);
        
        // Also try other notification methods
        if (window.showSuccess && type === 'success') {
            window.showSuccess(message);
        } else if (window.showError && type === 'error') {
            window.showError(message);
        }
    }
    
    // Form submission handler
    function handleFormSubmit(event) {
        event.preventDefault();
        const form = event.target;
        const submitBtn = form.querySelector('button[type="submit"], .btn-save, .save-btn');
        
        // Show loading state
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
        }
        
        // Collect form data
        const formData = new FormData(form);
        const profileData = {};
        
        for (let [key, value] of formData.entries()) {
            if (value && value.trim() !== '') {
                profileData[key] = value.trim();
            }
        }
        
        // Add additional fields from input elements
        form.querySelectorAll('input, select, textarea').forEach(input => {
            if (input.name && input.value && input.value.trim() !== '') {
                profileData[input.name] = input.value.trim();
            }
        });
        
        console.log('Updating profile with data:', profileData);
        
        // Update profile
        updateProfile(profileData).then(result => {
            if (result.success) {
                showMessage(result.message, 'success');
                // Refresh the page data
                loadUserData();
            } else {
                showMessage(result.message, 'error');
            }
        }).finally(() => {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = 'Save Changes';
            }
        });
    }
    
    // Load and display user data
    function loadUserData() {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        console.log('Loading user data:', user);
        
        // Update form fields
        const fieldMappings = {
            'name': user.name || user.fullName,
            'fullName': user.fullName || user.name,
            'email': user.email,
            'mobile': user.mobile || user.phone,
            'dateOfBirth': user.dateOfBirth,
            'gender': user.gender,
            'street': user.street || user.address,
            'city': user.city,
            'state': user.state
        };
        
        Object.entries(fieldMappings).forEach(([fieldName, value]) => {
            if (value) {
                const fields = document.querySelectorAll(`input[name="${fieldName}"], select[name="${fieldName}"], #${fieldName}, .${fieldName}`);
                fields.forEach(field => {
                    if (field.tagName === 'INPUT' || field.tagName === 'SELECT' || field.tagName === 'TEXTAREA') {
                        field.value = value;
                    } else {
                        field.textContent = value;
                    }
                });
            }
        });
        
        // Update display elements
        const nameElements = document.querySelectorAll('.user-name, [data-user-name], h1, h2, h3');
        nameElements.forEach(el => {
            if (el.textContent.toLowerCase().includes('john') || el.textContent.toLowerCase().includes('user') || el.textContent === 'Loading...') {
                el.textContent = user.name || user.fullName || 'User';
            }
        });
        
        // Update profile picture
        if (user.profilePicture) {
            document.querySelectorAll('.profile-picture img, .profile-img, [data-profile-img]').forEach(img => {
                img.src = user.profilePicture;
            });
        }
    }
    
    // File input handler
    function handleFileInput(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        if (!file.type.startsWith('image/')) {
            showMessage('Please select a valid image file', 'error');
            return;
        }
        
        if (file.size > 5 * 1024 * 1024) {
            showMessage('File size must be less than 5MB', 'error');
            return;
        }
        
        showMessage('Updating profile picture...', 'info');
        
        updateProfilePicture(file).then(result => {
            showMessage(result.message, result.success ? 'success' : 'error');
            if (result.success && result.profilePicture) {
                document.querySelectorAll('.profile-picture img, .profile-img, [data-profile-img]').forEach(img => {
                    img.src = result.profilePicture;
                });
            }
        });
    }
    
    // Initialize profile functionality
    async function initializeProfile() {
        console.log('Initializing profile functionality...');
        
        // Check server availability
        await checkServerAvailability();
        
        // Load user data
        loadUserData();
        
        // Find and enhance all forms
        document.querySelectorAll('form').forEach(form => {
            // Check if this form has profile-related fields
            const hasProfileFields = form.querySelector('input[name*="name"], input[name*="email"], input[name*="mobile"], input[name*="gender"], input[name*="birth"], input[name*="street"], input[name*="city"], input[name*="state"]');
            
            if (hasProfileFields) {
                console.log('Found profile form, enhancing...');
                form.addEventListener('submit', handleFormSubmit);
                
                // Make sure form has a submit button
                if (!form.querySelector('button[type="submit"]')) {
                    const submitBtn = document.createElement('button');
                    submitBtn.type = 'submit';
                    submitBtn.className = 'btn btn-primary';
                    submitBtn.innerHTML = 'Save Changes';
                    submitBtn.style.cssText = 'background: #3498db; color: white; border: none; padding: 10px 20px; border-radius: 5px; margin-top: 10px;';
                    form.appendChild(submitBtn);
                }
            }
        });
        
        // Find and enhance file inputs
        document.querySelectorAll('input[type="file"]').forEach(input => {
            if (input.accept && input.accept.includes('image') || 
                input.className.includes('profile') || 
                input.id.includes('profile') ||
                input.closest('.profile-picture')) {
                console.log('Found profile picture input, enhancing...');
                input.addEventListener('change', handleFileInput);
            }
        });
        
        // Find and enhance edit buttons
        document.querySelectorAll('button, a').forEach(button => {
            if (button.textContent.toLowerCase().includes('edit') && !button.dataset.enhanced) {
                button.dataset.enhanced = 'true';
                button.addEventListener('click', function(e) {
                    e.preventDefault();
                    
                    // Find related form or inputs
                    const container = button.closest('.info-card, .card, .section, form') || document;
                    const inputs = container.querySelectorAll('input, select, textarea');
                    
                    inputs.forEach(input => {
                        input.disabled = false;
                        input.style.backgroundColor = 'white';
                        input.style.border = '2px solid #ecf0f1';
                    });
                    
                    // Show save button
                    const saveBtn = container.querySelector('button[type="submit"], .save-btn, .btn-save');
                    if (saveBtn) {
                        saveBtn.style.display = 'inline-block';
                    }
                    
                    button.textContent = 'Cancel';
                    button.onclick = function() {
                        location.reload(); // Simple way to cancel changes
                    };
                });
            }
        });
        
        // Handle Change Photo button
        document.querySelectorAll('button').forEach(button => {
            if (button.textContent.toLowerCase().includes('change photo')) {
                button.addEventListener('click', function() {
                    const fileInput = document.querySelector('input[type="file"]') || 
                                    button.parentElement.querySelector('input[type="file"]');
                    if (fileInput) {
                        fileInput.click();
                    } else {
                        // Create a file input
                        const input = document.createElement('input');
                        input.type = 'file';
                        input.accept = 'image/*';
                        input.style.display = 'none';
                        input.addEventListener('change', handleFileInput);
                        document.body.appendChild(input);
                        input.click();
                    }
                });
            }
        });
        
        console.log('Profile functionality initialized successfully');
        showMessage('Profile page ready! You can now edit your information.', 'success');
    }
    
    // Start initialization when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeProfile);
    } else {
        initializeProfile();
    }
    
    // Make functions globally available
    window.updateProfile = updateProfile;
    window.updateProfilePicture = updateProfilePicture;
    window.loadUserData = loadUserData;
    
})();