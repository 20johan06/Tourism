/**
 * Gemini Chat UI Component
 * Reusable chatbot interface with conversation history and streaming support
 */

class GeminiChatUI {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.options = {
            title: 'Gemini AI Assistant',
            placeholder: 'Type your message here...',
            height: '500px',
            showHistory: true,
            enableStreaming: true,
            enableImageUpload: true,
            enableCodeMode: true,
            conversationId: 'default',
            ...options
        };
        
        this.conversationId = this.options.conversationId;
        this.isStreaming = false;
        this.messageHistory = [];
        
        this.init();
    }
    
    /**
     * Initialize the chat UI
     */
    init() {
        if (!this.container) {
            console.error('Chat container not found');
            return;
        }
        
        this.createChatInterface();
        this.attachEventListeners();
        this.loadHistory();
    }
    
    /**
     * Create the chat interface HTML
     */
    createChatInterface() {
        this.container.innerHTML = `
            <div class="gemini-chat-container" style="
                border: 1px solid #e0e0e0;
                border-radius: 12px;
                height: ${this.options.height};
                display: flex;
                flex-direction: column;
                background: white;
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            ">
                <!-- Chat Header -->
                <div class="chat-header" style="
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 16px 20px;
                    border-radius: 12px 12px 0 0;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                ">
                    <div style="display: flex; align-items: center;">
                        <div style="
                            width: 8px;
                            height: 8px;
                            background: #4CAF50;
                            border-radius: 50%;
                            margin-right: 10px;
                            animation: pulse 2s infinite;
                        "></div>
                        <h3 style="margin: 0; font-size: 18px;">${this.options.title}</h3>
                    </div>
                    <div class="chat-controls" style="display: flex; gap: 10px;">
                        ${this.options.enableImageUpload ? `
                            <button id="image-upload-btn" title="Upload Image" style="
                                background: rgba(255,255,255,0.2);
                                border: none;
                                color: white;
                                padding: 6px 10px;
                                border-radius: 6px;
                                cursor: pointer;
                            ">📷</button>
                        ` : ''}
                        ${this.options.enableCodeMode ? `
                            <button id="code-mode-btn" title="Code Mode" style="
                                background: rgba(255,255,255,0.2);
                                border: none;
                                color: white;
                                padding: 6px 10px;
                                border-radius: 6px;
                                cursor: pointer;
                            ">💻</button>
                        ` : ''}
                        <button id="clear-chat-btn" title="Clear Chat" style="
                            background: rgba(255,255,255,0.2);
                            border: none;
                            color: white;
                            padding: 6px 10px;
                            border-radius: 6px;
                            cursor: pointer;
                        ">🗑️</button>
                    </div>
                </div>
                
                <!-- Messages Container -->
                <div class="messages-container" id="messages-container" style="
                    flex: 1;
                    overflow-y: auto;
                    padding: 20px;
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                    background: #f8f9fa;
                "></div>
                
                <!-- Input Container -->
                <div class="input-container" style="
                    padding: 20px;
                    border-top: 1px solid #e0e0e0;
                    background: white;
                    border-radius: 0 0 12px 12px;
                ">
                    <div style="display: flex; gap: 12px; align-items: end;">
                        <div style="flex: 1; position: relative;">
                            <textarea 
                                id="chat-input" 
                                placeholder="${this.options.placeholder}"
                                style="
                                    width: 100%;
                                    min-height: 44px;
                                    max-height: 120px;
                                    padding: 12px 16px;
                                    border: 2px solid #e0e0e0;
                                    border-radius: 22px;
                                    font-size: 14px;
                                    line-height: 1.4;
                                    resize: none;
                                    box-sizing: border-box;
                                    font-family: inherit;
                                "
                            ></textarea>
                            <input type="file" id="image-input" accept="image/*" style="display: none;">
                        </div>
                        <button 
                            id="send-btn" 
                            style="
                                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                                color: white;
                                border: none;
                                padding: 12px 20px;
                                border-radius: 22px;
                                cursor: pointer;
                                font-size: 14px;
                                font-weight: 600;
                                min-width: 80px;
                                transition: all 0.3s ease;
                            "
                        >Send</button>
                    </div>
                    <div id="typing-indicator" style="
                        margin-top: 8px;
                        color: #666;
                        font-size: 12px;
                        display: none;
                        align-items: center;
                        gap: 8px;
                    ">
                        <div class="typing-dots" style="display: flex; gap: 4px;">
                            <div style="width: 4px; height: 4px; background: #666; border-radius: 50%; animation: typing 1.4s infinite; animation-delay: 0ms;"></div>
                            <div style="width: 4px; height: 4px; background: #666; border-radius: 50%; animation: typing 1.4s infinite; animation-delay: 200ms;"></div>
                            <div style="width: 4px; height: 4px; background: #666; border-radius: 50%; animation: typing 1.4s infinite; animation-delay: 400ms;"></div>
                        </div>
                        <span>AI is thinking...</span>
                    </div>
                </div>
            </div>
            
            <style>
                @keyframes pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.5; }
                }
                
                @keyframes typing {
                    0%, 60%, 100% { transform: translateY(0); }
                    30% { transform: translateY(-10px); }
                }
                
                .gemini-chat-container *::-webkit-scrollbar {
                    width: 6px;
                }
                
                .gemini-chat-container *::-webkit-scrollbar-track {
                    background: #f1f1f1;
                    border-radius: 3px;
                }
                
                .gemini-chat-container *::-webkit-scrollbar-thumb {
                    background: #c1c1c1;
                    border-radius: 3px;
                }
                
                .gemini-chat-container *::-webkit-scrollbar-thumb:hover {
                    background: #a8a8a8;
                }
                
                .message-bubble {
                    max-width: 80%;
                    padding: 12px 16px;
                    border-radius: 18px;
                    word-wrap: break-word;
                    animation: fadeIn 0.3s ease;
                }
                
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                
                .user-message {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    align-self: flex-end;
                    border-bottom-right-radius: 6px;
                }
                
                .ai-message {
                    background: white;
                    color: #333;
                    align-self: flex-start;
                    border: 1px solid #e0e0e0;
                    border-bottom-left-radius: 6px;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                }
                
                .message-content pre {
                    background: #f4f4f4;
                    padding: 12px;
                    border-radius: 8px;
                    overflow-x: auto;
                    margin: 8px 0;
                }
                
                .message-content code {
                    background: #f4f4f4;
                    padding: 2px 6px;
                    border-radius: 4px;
                    font-family: 'Courier New', monospace;
                }
                
                .image-preview {
                    max-width: 200px;
                    max-height: 200px;
                    border-radius: 8px;
                    margin-top: 8px;
                }
            </style>
        `;
    }
    
    /**
     * Attach event listeners
     */
    attachEventListeners() {
        const input = this.container.querySelector('#chat-input');
        const sendBtn = this.container.querySelector('#send-btn');
        const clearBtn = this.container.querySelector('#clear-chat-btn');
        const imageUploadBtn = this.container.querySelector('#image-upload-btn');
        const imageInput = this.container.querySelector('#image-input');
        const codeModeBtn = this.container.querySelector('#code-mode-btn');
        
        // Send message
        sendBtn.addEventListener('click', () => this.sendMessage());
        
        // Enter key to send (Shift+Enter for new line)
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        // Auto-resize textarea
        input.addEventListener('input', () => {
            input.style.height = 'auto';
            input.style.height = Math.min(input.scrollHeight, 120) + 'px';
        });
        
        // Clear chat
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearChat());
        }
        
        // Image upload
        if (imageUploadBtn && imageInput) {
            imageUploadBtn.addEventListener('click', () => imageInput.click());
            imageInput.addEventListener('change', (e) => this.handleImageUpload(e));
        }
        
        // Code mode toggle
        if (codeModeBtn) {
            codeModeBtn.addEventListener('click', () => this.toggleCodeMode());
        }
    }
    
    /**
     * Send a message
     */
    async sendMessage() {
        const input = this.container.querySelector('#chat-input');
        const message = input.value.trim();
        
        if (!message && !this.selectedImage) return;
        
        // Disable input while processing
        this.setInputState(false);
        
        // Add user message to UI
        this.addMessage(message, 'user', { image: this.selectedImage });
        
        // Clear input
        input.value = '';
        input.style.height = 'auto';
        this.selectedImage = null;
        
        try {
            if (this.selectedImage) {
                // Handle image analysis
                await this.handleImageMessage(message);
            } else if (this.options.enableStreaming) {
                // Handle streaming response
                await this.handleStreamingMessage(message);
            } else {
                // Handle regular chat
                await this.handleRegularMessage(message);
            }
        } catch (error) {
            this.addMessage(`Sorry, I encountered an error: ${error.message}`, 'ai');
        } finally {
            this.setInputState(true);
        }
    }
    
    /**
     * Handle regular chat message
     */
    async handleRegularMessage(message) {
        this.showTypingIndicator(true);
        
        if (typeof window.GeminiService !== 'undefined') {
            const response = await window.GeminiService.chat(message, this.conversationId);
            this.addMessage(response.response, 'ai');
        } else {
            this.addMessage('Gemini service not available. Please ensure the service is loaded.', 'ai');
        }
        
        this.showTypingIndicator(false);
    }
    
    /**
     * Handle streaming message
     */
    async handleStreamingMessage(message) {
        this.showTypingIndicator(true);
        
        if (typeof window.GeminiService !== 'undefined') {
            let messageElement = this.addMessage('', 'ai', { streaming: true });
            
            await window.GeminiService.streamChat(
                message,
                this.conversationId,
                (chunk, fullResponse) => {
                    this.updateStreamingMessage(messageElement, fullResponse);
                }
            );
        } else {
            this.addMessage('Gemini service not available. Please ensure the service is loaded.', 'ai');
        }
        
        this.showTypingIndicator(false);
    }
    
    /**
     * Handle image message
     */
    async handleImageMessage(message) {
        this.showTypingIndicator(true);
        
        if (typeof window.GeminiService !== 'undefined') {
            const response = await window.GeminiService.analyzeImage(
                this.selectedImage,
                message || "Please analyze this image"
            );
            this.addMessage(response.analysis || response.error, 'ai');
        } else {
            this.addMessage('Gemini service not available. Please ensure the service is loaded.', 'ai');
        }
        
        this.showTypingIndicator(false);
    }
    
    /**
     * Add message to chat
     */
    addMessage(content, sender, options = {}) {
        const messagesContainer = this.container.querySelector('#messages-container');
        const messageDiv = document.createElement('div');
        
        messageDiv.className = `message-bubble ${sender}-message`;
        
        let messageContent = '';
        
        if (options.image && sender === 'user') {
            messageContent += `<img src="${options.image}" class="image-preview" alt="Uploaded image"><br>`;
        }
        
        messageContent += this.formatMessage(content);
        
        messageDiv.innerHTML = `<div class="message-content">${messageContent}</div>`;
        
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        // Store in history
        this.messageHistory.push({
            content: content,
            sender: sender,
            timestamp: new Date(),
            options: options
        });
        
        return messageDiv;
    }
    
    /**
     * Update streaming message
     */
    updateStreamingMessage(messageElement, content) {
        const contentDiv = messageElement.querySelector('.message-content');
        contentDiv.innerHTML = this.formatMessage(content);
        
        const messagesContainer = this.container.querySelector('#messages-container');
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
    
    /**
     * Format message content (handle code blocks, etc.)
     */
    formatMessage(content) {
        if (!content) return '';
        
        // Handle code blocks
        content = content.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
            return `<pre><code class="language-${lang || 'text'}">${this.escapeHtml(code.trim())}</code></pre>`;
        });
        
        // Handle inline code
        content = content.replace(/`([^`]+)`/g, '<code>$1</code>');
        
        // Handle line breaks
        content = content.replace(/\n/g, '<br>');
        
        return content;
    }
    
    /**
     * Escape HTML
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    /**
     * Handle image upload
     */
    handleImageUpload(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            this.selectedImage = e.target.result;
            this.showImagePreview(this.selectedImage);
        };
        reader.readAsDataURL(file);
    }
    
    /**
     * Show image preview
     */
    showImagePreview(imageData) {
        const inputContainer = this.container.querySelector('.input-container');
        let preview = inputContainer.querySelector('.image-preview-container');
        
        if (!preview) {
            preview = document.createElement('div');
            preview.className = 'image-preview-container';
            preview.style.cssText = `
                margin-bottom: 12px;
                padding: 12px;
                background: #f8f9fa;
                border-radius: 8px;
                display: flex;
                align-items: center;
                gap: 12px;
            `;
            inputContainer.insertBefore(preview, inputContainer.firstChild);
        }
        
        preview.innerHTML = `
            <img src="${imageData}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 6px;">
            <div style="flex: 1;">
                <div style="font-size: 12px; color: #666;">Image selected</div>
                <div style="font-size: 10px; color: #999;">This image will be analyzed with your message</div>
            </div>
            <button onclick="this.parentElement.remove(); this.selectedImage = null;" style="
                background: none;
                border: none;
                color: #999;
                cursor: pointer;
                font-size: 16px;
            ">×</button>
        `;
    }
    
    /**
     * Toggle code mode
     */
    toggleCodeMode() {
        const input = this.container.querySelector('#chat-input');
        const isCodeMode = input.classList.contains('code-mode');
        
        if (isCodeMode) {
            input.classList.remove('code-mode');
            input.placeholder = this.options.placeholder;
            input.style.fontFamily = 'inherit';
        } else {
            input.classList.add('code-mode');
            input.placeholder = 'Enter code or ask coding questions...';
            input.style.fontFamily = 'Monaco, Consolas, "Courier New", monospace';
        }
    }
    
    /**
     * Show/hide typing indicator
     */
    showTypingIndicator(show) {
        const indicator = this.container.querySelector('#typing-indicator');
        indicator.style.display = show ? 'flex' : 'none';
    }
    
    /**
     * Set input state (enabled/disabled)
     */
    setInputState(enabled) {
        const input = this.container.querySelector('#chat-input');
        const sendBtn = this.container.querySelector('#send-btn');
        
        input.disabled = !enabled;
        sendBtn.disabled = !enabled;
        sendBtn.textContent = enabled ? 'Send' : 'Sending...';
    }
    
    /**
     * Clear chat
     */
    clearChat() {
        const messagesContainer = this.container.querySelector('#messages-container');
        messagesContainer.innerHTML = '';
        this.messageHistory = [];
        
        if (typeof window.GeminiService !== 'undefined') {
            window.GeminiService.clearHistory(this.conversationId);
        }
    }
    
    /**
     * Load conversation history
     */
    loadHistory() {
        if (this.options.showHistory && typeof window.GeminiService !== 'undefined') {
            const history = window.GeminiService.getConversationHistory(this.conversationId);
            
            history.forEach(item => {
                if (item.role === 'user') {
                    this.addMessage(item.parts[0].text, 'user');
                } else if (item.role === 'model') {
                    this.addMessage(item.parts[0].text, 'ai');
                }
            });
        }
    }
    
    /**
     * Get message history
     */
    getHistory() {
        return this.messageHistory;
    }
    
    /**
     * Set conversation ID
     */
    setConversationId(id) {
        this.conversationId = id;
        this.clearChat();
        this.loadHistory();
    }
}

// Export for both Node.js and browser
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GeminiChatUI;
} else {
    window.GeminiChatUI = GeminiChatUI;
}