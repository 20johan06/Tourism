/**
 * Gemini AI Configuration
 * Secure configuration management for Gemini API services
 */

class GeminiConfig {
    constructor() {
        // Load API key from environment or use provided fallback
        this.apiKey = process.env.GEMINI_API_KEY || 'AIzaSyBsR3L65rO8YdwaTGHt3Q4E2wTpWGFchXg';
        
        // Validate API key format
        if (!this.apiKey || !this.apiKey.startsWith('AIza')) {
            console.warn('⚠️ Invalid or missing Gemini API key format');
        }
        
        // API Configuration
        this.config = {
            // Base API URL
            baseURL: 'https://generativelanguage.googleapis.com/v1beta',
            
            // Model configurations
            models: {
                chat: 'gemini-1.5-flash',
                textGeneration: 'gemini-1.5-flash',
                embedding: 'text-embedding-004',
                vision: 'gemini-1.5-flash',
                code: 'gemini-1.5-flash'
            },
            
            // Generation parameters
            generationConfig: {
                temperature: 0.7,
                topP: 0.8,
                topK: 40,
                maxOutputTokens: 2048,
                stopSequences: []
            },
            
            // Safety settings
            safetySettings: [
                {
                    category: 'HARM_CATEGORY_HARASSMENT',
                    threshold: 'BLOCK_MEDIUM_AND_ABOVE'
                },
                {
                    category: 'HARM_CATEGORY_HATE_SPEECH',
                    threshold: 'BLOCK_MEDIUM_AND_ABOVE'
                },
                {
                    category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
                    threshold: 'BLOCK_MEDIUM_AND_ABOVE'
                },
                {
                    category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
                    threshold: 'BLOCK_MEDIUM_AND_ABOVE'
                }
            ],
            
            // Request configuration
            timeout: 30000,
            retryAttempts: 3,
            retryDelay: 1000,
            
            // Streaming configuration
            streaming: {
                enabled: true,
                chunkSize: 1024
            },
            
            // Rate limiting
            rateLimits: {
                requestsPerMinute: 60,
                tokensPerMinute: 32000
            }
        };
    }
    
    /**
     * Get API key securely
     * @returns {string} The API key
     */
    getApiKey() {
        if (!this.apiKey) {
            throw new Error('Gemini API key not configured. Please set GEMINI_API_KEY environment variable.');
        }
        return this.apiKey;
    }
    
    /**
     * Get model configuration
     * @param {string} service - The service type (chat, textGeneration, etc.)
     * @returns {string} Model name
     */
    getModel(service) {
        return this.config.models[service] || this.config.models.chat;
    }
    
    /**
     * Get generation configuration
     * @param {Object} overrides - Configuration overrides
     * @returns {Object} Generation configuration
     */
    getGenerationConfig(overrides = {}) {
        return {
            ...this.config.generationConfig,
            ...overrides
        };
    }
    
    /**
     * Get safety settings
     * @returns {Array} Safety settings
     */
    getSafetySettings() {
        return this.config.safetySettings;
    }
    
    /**
     * Get full API URL for a service
     * @param {string} endpoint - API endpoint
     * @returns {string} Complete URL
     */
    getApiUrl(endpoint) {
        return `${this.config.baseURL}/${endpoint}?key=${this.getApiKey()}`;
    }
    
    /**
     * Update configuration
     * @param {Object} newConfig - New configuration values
     */
    updateConfig(newConfig) {
        this.config = {
            ...this.config,
            ...newConfig
        };
    }
    
    /**
     * Validate configuration
     * @returns {Object} Validation result
     */
    validateConfig() {
        const issues = [];
        
        if (!this.apiKey) {
            issues.push('API key is missing');
        }
        
        if (!this.apiKey.startsWith('AIza')) {
            issues.push('API key format appears invalid');
        }
        
        return {
            isValid: issues.length === 0,
            issues: issues
        };
    }
}

// Export singleton instance
const geminiConfig = new GeminiConfig();

module.exports = geminiConfig;

// For ES6 modules compatibility
if (typeof window !== 'undefined') {
    window.GeminiConfig = geminiConfig;
}