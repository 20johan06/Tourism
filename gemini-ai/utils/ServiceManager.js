/**
 * Gemini Service Manager
 * Utility class for managing Gemini AI service instances and operations
 */

class GeminiServiceManager {
    constructor() {
        this.services = new Map();
        this.defaultServiceId = 'default';
        this.errorHandlers = new Map();
        this.eventListeners = new Map();
    }
    
    /**
     * Initialize a Gemini service instance
     * @param {string} serviceId - Unique identifier for the service
     * @param {Object} config - Service configuration
     * @returns {Object} Service instance
     */
    initService(serviceId = this.defaultServiceId, config = {}) {
        if (typeof window !== 'undefined' && window.GeminiService) {
            // Browser environment
            const service = window.GeminiService;
            if (config.apiKey) {
                service.config.apiKey = config.apiKey;
            }
            this.services.set(serviceId, service);
            return service;
        } else if (typeof require !== 'undefined') {
            // Node.js environment
            try {
                const GeminiService = require('../services/geminiService.js');
                this.services.set(serviceId, GeminiService);
                return GeminiService;
            } catch (error) {
                console.error('Failed to load Gemini service:', error);
                return null;
            }
        } else {
            console.error('Gemini service not available in this environment');
            return null;
        }
    }
    
    /**
     * Get a service instance
     * @param {string} serviceId - Service identifier
     * @returns {Object} Service instance
     */
    getService(serviceId = this.defaultServiceId) {
        return this.services.get(serviceId) || this.initService(serviceId);
    }
    
    /**
     * Create a chat UI instance
     * @param {string} containerId - HTML container ID
     * @param {Object} options - UI options
     * @returns {Object} Chat UI instance
     */
    createChatUI(containerId, options = {}) {
        if (typeof window !== 'undefined' && window.GeminiChatUI) {
            return new window.GeminiChatUI(containerId, options);
        } else {
            console.error('GeminiChatUI not available in this environment');
            return null;
        }
    }
    
    /**
     * Batch text generation
     * @param {Array} prompts - Array of prompts
     * @param {Object} options - Generation options
     * @returns {Promise<Array>} Array of responses
     */
    async batchGenerate(prompts, options = {}) {
        const service = this.getService();
        if (!service) throw new Error('Gemini service not available');
        
        const results = [];
        const batchSize = options.batchSize || 5;
        
        for (let i = 0; i < prompts.length; i += batchSize) {
            const batch = prompts.slice(i, i + batchSize);
            const batchPromises = batch.map(prompt => 
                service.generateText(prompt, options)
            );
            
            const batchResults = await Promise.allSettled(batchPromises);
            results.push(...batchResults.map((result, index) => ({
                prompt: batch[index],
                success: result.status === 'fulfilled',
                result: result.status === 'fulfilled' ? result.value : null,
                error: result.status === 'rejected' ? result.reason : null
            })));
            
            // Add delay between batches to respect rate limits
            if (i + batchSize < prompts.length) {
                await this.delay(options.batchDelay || 1000);
            }
        }
        
        return results;
    }
    
    /**
     * Smart chat with context awareness
     * @param {string} message - User message
     * @param {Object} context - Additional context
     * @param {Object} options - Chat options
     * @returns {Promise<Object>} Enhanced response
     */
    async smartChat(message, context = {}, options = {}) {
        const service = this.getService();
        if (!service) throw new Error('Gemini service not available');
        
        let enhancedMessage = message;
        
        // Add context if provided
        if (context.userProfile) {
            enhancedMessage = `User context: ${JSON.stringify(context.userProfile)}\n\nUser message: ${message}`;
        }
        
        if (context.previousContext) {
            enhancedMessage = `Previous context: ${context.previousContext}\n\n${enhancedMessage}`;
        }
        
        if (context.systemPrompt) {
            enhancedMessage = `${context.systemPrompt}\n\n${enhancedMessage}`;
        }
        
        const response = await service.chat(enhancedMessage, options.conversationId, options);
        
        // Enhance response with additional metadata
        return {
            ...response,
            context: context,
            enhancedMessage: enhancedMessage,
            timestamp: new Date().toISOString()
        };
    }
    
    /**
     * Multi-modal analysis (text + image)
     * @param {string} text - Text prompt
     * @param {string} imageData - Image data
     * @param {Object} options - Analysis options
     * @returns {Promise<Object>} Analysis result
     */
    async multiModalAnalysis(text, imageData, options = {}) {
        const service = this.getService();
        if (!service) throw new Error('Gemini service not available');
        
        const result = await service.analyzeImage(imageData, text, options);
        
        return {
            ...result,
            analysisType: 'multimodal',
            inputText: text,
            timestamp: new Date().toISOString()
        };
    }
    
    /**
     * Code analysis and generation
     * @param {string} prompt - Code prompt
     * @param {string} language - Programming language
     * @param {Object} options - Code options
     * @returns {Promise<Object>} Code response
     */
    async codeAssistant(prompt, language = 'javascript', options = {}) {
        const service = this.getService();
        if (!service) throw new Error('Gemini service not available');
        
        const result = await service.generateCode(prompt, language, options);
        
        // Extract code blocks from response
        const codeBlocks = this.extractCodeBlocks(result.code);
        
        return {
            ...result,
            codeBlocks: codeBlocks,
            hasCode: codeBlocks.length > 0,
            timestamp: new Date().toISOString()
        };
    }
    
    /**
     * Content summarization
     * @param {string} content - Content to summarize
     * @param {Object} options - Summarization options
     * @returns {Promise<Object>} Summary
     */
    async summarizeContent(content, options = {}) {
        const service = this.getService();
        if (!service) throw new Error('Gemini service not available');
        
        const maxLength = options.maxLength || 200;
        const style = options.style || 'concise';
        
        const prompt = `Please provide a ${style} summary of the following content in approximately ${maxLength} words:\n\n${content}`;
        
        const result = await service.generateText(prompt, options);
        
        return {
            ...result,
            originalLength: content.length,
            summaryLength: result.text ? result.text.length : 0,
            compressionRatio: content.length / (result.text ? result.text.length : 1),
            timestamp: new Date().toISOString()
        };
    }
    
    /**
     * Language translation
     * @param {string} text - Text to translate
     * @param {string} targetLanguage - Target language
     * @param {string} sourceLanguage - Source language (optional)
     * @returns {Promise<Object>} Translation result
     */
    async translateText(text, targetLanguage, sourceLanguage = 'auto') {
        const service = this.getService();
        if (!service) throw new Error('Gemini service not available');
        
        const prompt = sourceLanguage === 'auto' 
            ? `Translate the following text to ${targetLanguage}:\n\n${text}`
            : `Translate the following text from ${sourceLanguage} to ${targetLanguage}:\n\n${text}`;
        
        const result = await service.generateText(prompt);
        
        return {
            ...result,
            originalText: text,
            targetLanguage: targetLanguage,
            sourceLanguage: sourceLanguage,
            timestamp: new Date().toISOString()
        };
    }
    
    /**
     * Content analysis and insights
     * @param {string} content - Content to analyze
     * @param {Array} analysisTypes - Types of analysis to perform
     * @returns {Promise<Object>} Analysis results
     */
    async analyzeContent(content, analysisTypes = ['sentiment', 'topics', 'summary']) {
        const service = this.getService();
        if (!service) throw new Error('Gemini service not available');
        
        const analyses = {};
        
        for (const type of analysisTypes) {
            let prompt;
            
            switch (type) {
                case 'sentiment':
                    prompt = `Analyze the sentiment of this content (positive, negative, neutral) and provide a confidence score:\n\n${content}`;
                    break;
                case 'topics':
                    prompt = `Extract the main topics and themes from this content:\n\n${content}`;
                    break;
                case 'summary':
                    prompt = `Provide a concise summary of this content:\n\n${content}`;
                    break;
                case 'keywords':
                    prompt = `Extract the most important keywords from this content:\n\n${content}`;
                    break;
                default:
                    prompt = `Perform ${type} analysis on this content:\n\n${content}`;
            }
            
            try {
                const result = await service.generateText(prompt);
                analyses[type] = result;
            } catch (error) {
                analyses[type] = { success: false, error: error.message };
            }
        }
        
        return {
            content: content,
            analyses: analyses,
            timestamp: new Date().toISOString()
        };
    }
    
    /**
     * Register error handler
     * @param {string} serviceId - Service ID
     * @param {Function} handler - Error handler function
     */
    onError(serviceId, handler) {
        if (!this.errorHandlers.has(serviceId)) {
            this.errorHandlers.set(serviceId, []);
        }
        this.errorHandlers.get(serviceId).push(handler);
    }
    
    /**
     * Register event listener
     * @param {string} event - Event name
     * @param {Function} listener - Event listener function
     */
    on(event, listener) {
        if (!this.eventListeners.has(event)) {
            this.eventListeners.set(event, []);
        }
        this.eventListeners.get(event).push(listener);
    }
    
    /**
     * Emit event
     * @param {string} event - Event name
     * @param {*} data - Event data
     */
    emit(event, data) {
        if (this.eventListeners.has(event)) {
            this.eventListeners.get(event).forEach(listener => {
                try {
                    listener(data);
                } catch (error) {
                    console.error(`Error in event listener for ${event}:`, error);
                }
            });
        }
    }
    
    /**
     * Get service health status
     * @param {string} serviceId - Service ID
     * @returns {Promise<Object>} Health status
     */
    async getHealthStatus(serviceId = this.defaultServiceId) {
        const service = this.getService(serviceId);
        if (!service) {
            return {
                status: 'unavailable',
                error: 'Service not initialized'
            };
        }
        
        try {
            return await service.getStatus();
        } catch (error) {
            return {
                status: 'error',
                error: error.message
            };
        }
    }
    
    /**
     * Extract code blocks from text
     * @param {string} text - Text containing code blocks
     * @returns {Array} Array of code blocks
     */
    extractCodeBlocks(text) {
        if (!text) return [];
        
        const codeBlockRegex = /```(\w+)?\n?([\s\S]*?)```/g;
        const blocks = [];
        let match;
        
        while ((match = codeBlockRegex.exec(text)) !== null) {
            blocks.push({
                language: match[1] || 'text',
                code: match[2].trim()
            });
        }
        
        return blocks;
    }
    
    /**
     * Utility delay function
     * @param {number} ms - Milliseconds to delay
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    /**
     * Clean up resources
     */
    cleanup() {
        this.services.clear();
        this.errorHandlers.clear();
        this.eventListeners.clear();
    }
}

// Export singleton instance
const geminiServiceManager = new GeminiServiceManager();

// Export for both Node.js and browser
if (typeof module !== 'undefined' && module.exports) {
    module.exports = geminiServiceManager;
} else {
    window.GeminiServiceManager = geminiServiceManager;
}