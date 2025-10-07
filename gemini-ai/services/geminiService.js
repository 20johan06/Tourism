/**
 * Comprehensive Gemini AI Service
 * Handles all Gemini API interactions including chat, text generation, 
 * embeddings, multimodal input, and code generation
 */

const geminiConfig = require('../config/gemini-config.js');

class GeminiService {
    constructor() {
        this.config = geminiConfig;
        this.conversationHistory = new Map();
        this.requestQueue = [];
        this.isProcessingQueue = false;
        
        // Initialize rate limiting
        this.rateLimiter = {
            requests: [],
            tokens: []
        };
    }
    
    /**
     * Generic API request handler with error handling and retries
     * @param {string} endpoint - API endpoint
     * @param {Object} payload - Request payload
     * @param {Object} options - Request options
     * @returns {Promise<Object>} API response
     */
    async makeRequest(endpoint, payload, options = {}) {
        const { retryAttempts, timeout } = this.config.config;
        let lastError;
        
        for (let attempt = 1; attempt <= retryAttempts; attempt++) {
            try {
                // Check rate limits
                await this.checkRateLimit();
                
                const response = await fetch(this.config.getApiUrl(endpoint), {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...options.headers
                    },
                    body: JSON.stringify(payload),
                    signal: AbortSignal.timeout(timeout)
                });
                
                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    throw new Error(`API Error ${response.status}: ${errorData.error?.message || response.statusText}`);
                }
                
                // Update rate limiter
                this.updateRateLimit();
                
                return await response.json();
            } catch (error) {
                lastError = error;
                console.warn(`Attempt ${attempt} failed:`, error.message);
                
                if (attempt < retryAttempts) {
                    await this.delay(this.config.config.retryDelay * attempt);
                }
            }
        }
        
        throw new Error(`Request failed after ${retryAttempts} attempts: ${lastError.message}`);
    }
    
    /**
     * Chat with Gemini - supports conversation history
     * @param {string} message - User message
     * @param {string} conversationId - Conversation ID for history
     * @param {Object} options - Chat options
     * @returns {Promise<Object>} Chat response
     */
    async chat(message, conversationId = 'default', options = {}) {
        try {
            // Get or create conversation history
            let history = this.conversationHistory.get(conversationId) || [];
            
            // Add user message to history
            history.push({
                role: 'user',
                parts: [{ text: message }]
            });
            
            const payload = {
                contents: history,
                generationConfig: this.config.getGenerationConfig(options.generationConfig),
                safetySettings: this.config.getSafetySettings()
            };
            
            const response = await this.makeRequest(
                `models/${this.config.getModel('chat')}:generateContent`,
                payload
            );
            
            // Extract response text
            const responseText = response.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated';
            
            // Add assistant response to history
            history.push({
                role: 'model',
                parts: [{ text: responseText }]
            });
            
            // Update conversation history
            this.conversationHistory.set(conversationId, history);
            
            return {
                success: true,
                response: responseText,
                conversationId: conversationId,
                usage: response.usageMetadata || {},
                finishReason: response.candidates?.[0]?.finishReason || 'STOP'
            };
        } catch (error) {
            console.error('Chat error:', error);
            return {
                success: false,
                error: error.message,
                response: 'Sorry, I encountered an error processing your request.'
            };
        }
    }
    
    /**
     * Streaming chat with real-time responses
     * @param {string} message - User message
     * @param {string} conversationId - Conversation ID
     * @param {Function} onChunk - Callback for each chunk
     * @param {Object} options - Streaming options
     * @returns {Promise<Object>} Final response
     */
    async streamChat(message, conversationId = 'default', onChunk, options = {}) {
        try {
            let history = this.conversationHistory.get(conversationId) || [];
            
            history.push({
                role: 'user',
                parts: [{ text: message }]
            });
            
            const payload = {
                contents: history,
                generationConfig: this.config.getGenerationConfig(options.generationConfig),
                safetySettings: this.config.getSafetySettings()
            };
            
            const response = await fetch(
                this.config.getApiUrl(`models/${this.config.getModel('chat')}:streamGenerateContent`),
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                }
            );
            
            if (!response.ok) {
                throw new Error(`Streaming failed: ${response.statusText}`);
            }
            
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let fullResponse = '';
            
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                
                const chunk = decoder.decode(value);
                const lines = chunk.split('\n').filter(line => line.trim());
                
                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        try {
                            const data = JSON.parse(line.slice(6));
                            const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
                            if (text) {
                                fullResponse += text;
                                onChunk(text, fullResponse);
                            }
                        } catch (e) {
                            console.warn('Failed to parse streaming chunk:', e);
                        }
                    }
                }
            }
            
            // Update conversation history
            history.push({
                role: 'model',
                parts: [{ text: fullResponse }]
            });
            this.conversationHistory.set(conversationId, history);
            
            return {
                success: true,
                response: fullResponse,
                conversationId: conversationId
            };
        } catch (error) {
            console.error('Streaming chat error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
    
    /**
     * Generate text with specific parameters
     * @param {string} prompt - Text prompt
     * @param {Object} options - Generation options
     * @returns {Promise<Object>} Generated text
     */
    async generateText(prompt, options = {}) {
        try {
            const payload = {
                contents: [{
                    parts: [{ text: prompt }]
                }],
                generationConfig: this.config.getGenerationConfig(options.generationConfig),
                safetySettings: this.config.getSafetySettings()
            };
            
            const response = await this.makeRequest(
                `models/${this.config.getModel('textGeneration')}:generateContent`,
                payload
            );
            
            const generatedText = response.candidates?.[0]?.content?.parts?.[0]?.text || '';
            
            return {
                success: true,
                text: generatedText,
                usage: response.usageMetadata || {},
                finishReason: response.candidates?.[0]?.finishReason || 'STOP'
            };
        } catch (error) {
            console.error('Text generation error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
    
    /**
     * Generate embeddings for text
     * @param {string|Array} texts - Text(s) to embed
     * @param {Object} options - Embedding options
     * @returns {Promise<Object>} Embeddings
     */
    async generateEmbeddings(texts, options = {}) {
        try {
            const textArray = Array.isArray(texts) ? texts : [texts];
            const embeddings = [];
            
            for (const text of textArray) {
                const payload = {
                    model: `models/${this.config.getModel('embedding')}`,
                    content: {
                        parts: [{ text: text }]
                    }
                };
                
                const response = await this.makeRequest('models/text-embedding-004:embedContent', payload);
                embeddings.push({
                    text: text,
                    embedding: response.embedding?.values || [],
                    dimension: response.embedding?.values?.length || 0
                });
            }
            
            return {
                success: true,
                embeddings: embeddings,
                count: embeddings.length
            };
        } catch (error) {
            console.error('Embeddings error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
    
    /**
     * Analyze image with text (multimodal)
     * @param {string} imageData - Base64 image data or URL
     * @param {string} prompt - Text prompt for image analysis
     * @param {Object} options - Analysis options
     * @returns {Promise<Object>} Analysis result
     */
    async analyzeImage(imageData, prompt = "Describe this image in detail", options = {}) {
        try {
            let imagePart;
            
            if (imageData.startsWith('data:image/')) {
                // Base64 image
                const [mimeType, data] = imageData.split(',');
                imagePart = {
                    inlineData: {
                        mimeType: mimeType.split(':')[1].split(';')[0],
                        data: data
                    }
                };
            } else if (imageData.startsWith('http')) {
                // URL image - fetch and convert to base64
                const response = await fetch(imageData);
                const arrayBuffer = await response.arrayBuffer();
                const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
                imagePart = {
                    inlineData: {
                        mimeType: response.headers.get('content-type') || 'image/jpeg',
                        data: base64
                    }
                };
            } else {
                throw new Error('Invalid image data format. Use base64 data URL or HTTP URL.');
            }
            
            const payload = {
                contents: [{
                    parts: [
                        { text: prompt },
                        imagePart
                    ]
                }],
                generationConfig: this.config.getGenerationConfig(options.generationConfig)
            };
            
            const response = await this.makeRequest(
                `models/${this.config.getModel('vision')}:generateContent`,
                payload
            );
            
            const analysis = response.candidates?.[0]?.content?.parts?.[0]?.text || '';
            
            return {
                success: true,
                analysis: analysis,
                prompt: prompt,
                usage: response.usageMetadata || {}
            };
        } catch (error) {
            console.error('Image analysis error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
    
    /**
     * Generate or analyze code
     * @param {string} prompt - Code-related prompt
     * @param {string} language - Programming language
     * @param {Object} options - Code generation options
     * @returns {Promise<Object>} Code response
     */
    async generateCode(prompt, language = 'javascript', options = {}) {
        try {
            const enhancedPrompt = `${prompt}\n\nPlease provide clean, well-commented ${language} code with explanations.`;
            
            const payload = {
                contents: [{
                    parts: [{ text: enhancedPrompt }]
                }],
                generationConfig: this.config.getGenerationConfig({
                    temperature: 0.3, // Lower temperature for more precise code
                    ...options.generationConfig
                })
            };
            
            const response = await this.makeRequest(
                `models/${this.config.getModel('code')}:generateContent`,
                payload
            );
            
            const codeResponse = response.candidates?.[0]?.content?.parts?.[0]?.text || '';
            
            return {
                success: true,
                code: codeResponse,
                language: language,
                prompt: prompt,
                usage: response.usageMetadata || {}
            };
        } catch (error) {
            console.error('Code generation error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
    
    /**
     * Get conversation history
     * @param {string} conversationId - Conversation ID
     * @returns {Array} Conversation history
     */
    getConversationHistory(conversationId) {
        return this.conversationHistory.get(conversationId) || [];
    }
    
    /**
     * Clear conversation history
     * @param {string} conversationId - Conversation ID (optional)
     */
    clearHistory(conversationId = null) {
        if (conversationId) {
            this.conversationHistory.delete(conversationId);
        } else {
            this.conversationHistory.clear();
        }
    }
    
    /**
     * Rate limiting check
     */
    async checkRateLimit() {
        const now = Date.now();
        const minute = 60 * 1000;
        
        // Clean old requests
        this.rateLimiter.requests = this.rateLimiter.requests.filter(time => now - time < minute);
        
        if (this.rateLimiter.requests.length >= this.config.config.rateLimits.requestsPerMinute) {
            const waitTime = minute - (now - this.rateLimiter.requests[0]);
            await this.delay(waitTime);
        }
    }
    
    /**
     * Update rate limiter
     */
    updateRateLimit() {
        this.rateLimiter.requests.push(Date.now());
    }
    
    /**
     * Utility delay function
     * @param {number} ms - Milliseconds to delay
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    /**
     * Get service status and health
     * @returns {Object} Service status
     */
    async getStatus() {
        try {
            const testResponse = await this.generateText('Hello', {
                generationConfig: { maxOutputTokens: 10 }
            });
            
            return {
                status: 'healthy',
                apiKeyValid: true,
                conversationsActive: this.conversationHistory.size,
                lastCheck: new Date().toISOString(),
                testResponse: testResponse.success
            };
        } catch (error) {
            return {
                status: 'error',
                apiKeyValid: false,
                error: error.message,
                lastCheck: new Date().toISOString()
            };
        }
    }
}

// Export singleton instance
const geminiService = new GeminiService();

module.exports = geminiService;

// For browser compatibility
if (typeof window !== 'undefined') {
    window.GeminiService = geminiService;
}