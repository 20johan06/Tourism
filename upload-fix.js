// Fixed Profile Picture Upload Function
// Replace the uploadProfilePicture function in your profile.html with this one

async function uploadProfilePicture(file) {
    try {
        console.log('🔄 Starting photo upload:', file.name, file.size, file.type);
        
        // Check authentication
        const token = auth.getToken();
        if (!token) {
            showMessage('Please log in to upload photos', 'error');
            return;
        }
        console.log('🔑 Token available:', token.substring(0, 20) + '...');
        
        showMessage('Uploading image...', 'info');
        
        // Create FormData for file upload
        const formData = new FormData();
        formData.append('profilePicture', file);
        
        console.log('📡 Making POST request to /api/auth/upload-profile-picture...');
        
        // Upload using FormData
        const response = await fetch(`http://localhost:3004/api/auth/upload-profile-picture`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
                // Don't set Content-Type for FormData - browser will set it automatically
            },
            body: formData
        });
        
        console.log('📥 Response status:', response.status);
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ HTTP Error:', response.status, errorText);
            throw new Error(`HTTP ${response.status}: ${errorText}`);
        }
        
        const data = await response.json();
        console.log('📦 Response data:', data);
        
        if (data.status === 'success') {
            showMessage('Profile picture uploaded successfully!', 'success');
            
            // Update the image source to show the uploaded picture
            const profileImg = document.getElementById('profilePictureDisplay');
            if (profileImg.tagName === 'IMG') {
                // Use the full URL from server response
                const imageUrl = `http://localhost:3004${data.data.profilePicture}?t=${Date.now()}`;
                profileImg.src = imageUrl;
                profileImg.onload = () => {
                    console.log('✅ New profile image loaded successfully');
                };
                profileImg.onerror = () => {
                    console.error('❌ Failed to load new profile image from:', imageUrl);
                    showMessage('Image uploaded but failed to display. Please refresh the page.', 'warning');
                };
            }
            
            // Update local storage with new user data
            if (data.data.user) {
                localStorage.setItem('user', JSON.stringify(data.data.user));
                currentUser = data.data.user;
            }
            
            // Update the original data to reflect the change
            if (originalData) {
                originalData.profilePicture = data.data.profilePicture;
            }
            
            console.log('✅ Photo upload completed successfully');
            return true; // Indicate success
        } else {
            throw new Error(data.message || 'Upload failed for unknown reason');
        }
        
    } catch (error) {
        console.error('❌ Profile picture upload error:', error);
        showMessage('Failed to upload profile picture. Network error - please check your connection.', 'error');
        return false; // Indicate failure
    }
}