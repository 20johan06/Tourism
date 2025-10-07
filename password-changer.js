/**
 * 🔐 Password Change JavaScript Module
 * Complete client-side implementation for secure password changes
 */

class PasswordChanger {
    constructor(options = {}) {
        this.apiBaseUrl = options.apiBaseUrl || 'http://localhost:3004';
        this.authToken = options.authToken || null;
        this.onSuccess = options.onSuccess || this.defaultSuccessHandler;
        this.onError = options.onError || this.defaultErrorHandler;
        this.validateStrength = options.validateStrength !== false;
        
        this.init();
    }

    /**
     * Initialize the password changer
     */
    init() {
        console.log('🔐 Password Changer initialized');
        this.bindEvents();
    }

    /**
     * Set authentication token
     */
    setAuthToken(token) {
        this.authToken = token;
    }

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Find password change form
        const form = document.getElementById('passwordChangeForm') || 
                    document.querySelector('[data-password-change-form]');
        
        if (form) {
            form.addEventListener('submit', this.handlePasswordChange.bind(this));
        }

        // Real-time password strength checking
        const newPasswordInput = document.getElementById('newPassword') || 
                               document.querySelector('[data-new-password]');
        
        if (newPasswordInput) {
            newPasswordInput.addEventListener('input', this.checkPasswordStrength.bind(this));
        }

        // Password match checking
        const confirmPasswordInput = document.getElementById('confirmPassword') || 
                                   document.querySelector('[data-confirm-password]');
        
        if (confirmPasswordInput) {
            confirmPasswordInput.addEventListener('input', this.checkPasswordMatch.bind(this));
        }
    }

    /**
     * Handle password change form submission
     */
    async handlePasswordChange(event) {
        event.preventDefault();
        
        const form = event.target;
        const formData = new FormData(form);
        
        const currentPassword = formData.get('currentPassword') || 
                              document.getElementById('currentPassword')?.value;
        const newPassword = formData.get('newPassword') || 
                          document.getElementById('newPassword')?.value;
        const confirmPassword = formData.get('confirmPassword') || 
                              document.getElementById('confirmPassword')?.value;

        // Client-side validation
        const validation = this.validatePasswordChange(currentPassword, newPassword, confirmPassword);
        if (!validation.isValid) {
            this.onError(validation.message);
            return;
        }

        // Show loading state
        this.setLoadingState(true);

        try {
            const result = await this.changePassword(currentPassword, newPassword);
            
            if (result.success) {
                this.onSuccess(result.message);
                this.clearForm();
            } else {
                this.onError(result.message);
            }
        } catch (error) {
            this.onError('Network error: ' + error.message);
        } finally {
            this.setLoadingState(false);
        }
    }

    /**
     * Validate password change inputs
     */
    validatePasswordChange(currentPassword, newPassword, confirmPassword) {
        if (!currentPassword || !newPassword || !confirmPassword) {
            return {
                isValid: false,
                message: 'Please fill in all password fields'
            };
        }

        if (newPassword !== confirmPassword) {
            return {
                isValid: false,
                message: 'New passwords do not match'
            };
        }

        if (this.validateStrength) {
            const strengthResult = this.checkPasswordStrength({ target: { value: newPassword } });
            if (!strengthResult.isValid) {
                return {
                    isValid: false,
                    message: 'Password does not meet minimum requirements'
                };
            }
        }

        return { isValid: true };
    }

    /**
     * Make API call to change password
     */
    async changePassword(currentPassword, newPassword) {
        if (!this.authToken) {
            throw new Error('Authentication token required');
        }

        const response = await fetch(`${this.apiBaseUrl}/api/auth/change-password`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.authToken}`
            },
            body: JSON.stringify({
                currentPassword,
                newPassword
            })
        });

        const data = await response.json();

        if (response.ok) {
            return {
                success: true,
                message: data.message || 'Password changed successfully'
            };
        } else {
            return {
                success: false,
                message: data.message || 'Failed to change password'
            };
        }
    }

    /**
     * Check password strength
     */
    checkPasswordStrength(event) {
        const password = event.target.value;
        const requirements = {
            length: password.length >= 6,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            number: /\d/.test(password),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
        };

        const score = Object.values(requirements).filter(Boolean).length;
        
        let strength = 'weak';
        let message = 'Weak password';
        let className = 'strength-weak';
        let isValid = false;

        if (score >= 4) {
            strength = 'strong';
            message = 'Strong password';
            className = 'strength-strong';
            isValid = true;
        } else if (score === 3) {
            strength = 'good';
            message = 'Good password';
            className = 'strength-good';
            isValid = true;
        } else if (score === 2) {
            strength = 'fair';
            message = 'Fair password';
            className = 'strength-fair';
            isValid = false;
        }

        // Update UI if strength indicator exists
        const strengthDiv = document.getElementById('passwordStrength') || 
                          document.querySelector('[data-password-strength]');
        
        if (strengthDiv) {
            if (password.length > 0) {
                strengthDiv.textContent = message;
                strengthDiv.className = `password-strength ${className}`;
                strengthDiv.style.display = 'block';
            } else {
                strengthDiv.style.display = 'none';
            }
        }

        // Update requirements if they exist
        this.updateRequirements(requirements);

        return { strength, message, className, isValid, requirements };
    }

    /**
     * Update password requirements indicators
     */
    updateRequirements(requirements) {
        const requirementIds = {
            length: 'req-length',
            uppercase: 'req-uppercase',
            lowercase: 'req-lowercase',
            number: 'req-number',
            special: 'req-special'
        };

        Object.entries(requirements).forEach(([key, met]) => {
            const element = document.getElementById(requirementIds[key]);
            if (element) {
                const icon = element.querySelector('.icon');
                if (met) {
                    element.classList.add('met');
                    if (icon) icon.textContent = '✅';
                } else {
                    element.classList.remove('met');
                    if (icon) icon.textContent = '❌';
                }
            }
        });
    }

    /**
     * Check if passwords match
     */
    checkPasswordMatch() {
        const newPassword = document.getElementById('newPassword')?.value || '';
        const confirmPassword = document.getElementById('confirmPassword')?.value || '';
        const match = newPassword === confirmPassword && newPassword.length > 0;
        
        // Update match requirement
        const matchElement = document.getElementById('req-match');
        if (matchElement) {
            const icon = matchElement.querySelector('.icon');
            if (match) {
                matchElement.classList.add('met');
                if (icon) icon.textContent = '✅';
            } else {
                matchElement.classList.remove('met');
                if (icon) icon.textContent = '❌';
            }
        }

        return match;
    }

    /**
     * Set loading state
     */
    setLoadingState(loading) {
        const submitBtn = document.getElementById('changePasswordBtn') || 
                         document.querySelector('[data-submit-btn]');
        
        if (submitBtn) {
            if (loading) {
                submitBtn.classList.add('loading');
                submitBtn.disabled = true;
            } else {
                submitBtn.classList.remove('loading');
                submitBtn.disabled = false;
            }
        }
    }

    /**
     * Clear the form
     */
    clearForm() {
        const form = document.getElementById('passwordChangeForm') || 
                    document.querySelector('[data-password-change-form]');
        
        if (form) {
            form.reset();
            
            // Hide password strength indicator
            const strengthDiv = document.getElementById('passwordStrength');
            if (strengthDiv) {
                strengthDiv.style.display = 'none';
            }
            
            // Reset requirements
            const requirements = {
                length: false,
                uppercase: false,
                lowercase: false,
                number: false,
                special: false
            };
            this.updateRequirements(requirements);
            
            // Reset match indicator
            this.checkPasswordMatch();
        }
    }

    /**
     * Default success handler
     */
    defaultSuccessHandler(message) {
        console.log('✅ Password change success:', message);
        
        // Try to show success message in UI
        const successElement = document.getElementById('successMessage') || 
                             document.querySelector('[data-success-message]');
        
        if (successElement) {
            successElement.textContent = message;
            successElement.style.display = 'block';
            
            // Auto-hide after 5 seconds
            setTimeout(() => {
                successElement.style.display = 'none';
            }, 5000);
        } else {
            alert('✅ ' + message);
        }
    }

    /**
     * Default error handler
     */
    defaultErrorHandler(message) {
        console.error('❌ Password change error:', message);
        
        // Try to show error message in UI
        const errorElement = document.getElementById('errorMessage') || 
                           document.querySelector('[data-error-message]');
        
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        } else {
            alert('❌ ' + message);
        }
    }
}

/**
 * 🔐 Simple Password Validation Utilities
 */
const PasswordUtils = {
    /**
     * Validate password strength
     */
    validateStrength(password) {
        return {
            hasMinLength: password.length >= 6,
            hasUppercase: /[A-Z]/.test(password),
            hasLowercase: /[a-z]/.test(password),
            hasNumber: /\d/.test(password),
            hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password),
            isStrong: password.length >= 8 && 
                     /[A-Z]/.test(password) && 
                     /[a-z]/.test(password) && 
                     /\d/.test(password)
        };
    },

    /**
     * Toggle password visibility
     */
    toggleVisibility(inputId) {
        const input = document.getElementById(inputId);
        const button = input?.nextElementSibling;
        
        if (input && button) {
            if (input.type === 'password') {
                input.type = 'text';
                button.textContent = '🙈';
            } else {
                input.type = 'password';
                button.textContent = '👁️';
            }
        }
    },

    /**
     * Generate secure random password
     */
    generateSecurePassword(length = 12) {
        const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
        let password = '';
        
        // Ensure at least one character from each required type
        password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)];
        password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)];
        password += '0123456789'[Math.floor(Math.random() * 10)];
        password += '!@#$%^&*'[Math.floor(Math.random() * 8)];
        
        // Fill the rest randomly
        for (let i = password.length; i < length; i++) {
            password += charset[Math.floor(Math.random() * charset.length)];
        }
        
        // Shuffle the password
        return password.split('').sort(() => Math.random() - 0.5).join('');
    }
};

// Export for use in modules or make available globally
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PasswordChanger, PasswordUtils };
} else {
    window.PasswordChanger = PasswordChanger;
    window.PasswordUtils = PasswordUtils;
}

// Auto-initialize if DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Auto-initialize if password change form exists
    if (document.getElementById('passwordChangeForm') || 
        document.querySelector('[data-password-change-form]')) {
        
        console.log('🔐 Auto-initializing Password Changer...');
        // Don't auto-initialize, let the user do it manually
        // window.passwordChanger = new PasswordChanger();
    }
});

console.log('🔐 Password Change Module loaded successfully');