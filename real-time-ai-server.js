/**
 * Real-Time Google Gemini AI Chat Server
 * Provides dynamic, intelligent travel assistance using Google's Gemini AI
 * NO STATIC DATA - All responses are generated in real-time
 */

const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = 3002; // Using different port

// Google Generative AI Configuration
// API key configured for real-time responses
const API_KEY = 'AIzaSyDZq29MNSY8pfR-RYxgjyP_cbk6r11qs94';

// Initialize Google AI only if API key is provided
let genAI = null;
let isAPIKeyValid = false;

if (API_KEY && API_KEY !== 'YOUR_GOOGLE_GEMINI_API_KEY_HERE') {
    try {
        genAI = new GoogleGenerativeAI(API_KEY);
        isAPIKeyValid = true;
        console.log('✅ Google Gemini AI initialized successfully');
    } catch (error) {
        console.error('❌ Failed to initialize Google Gemini AI:', error.message);
    }
} else {
    console.log('⚠️  No valid API key provided. Using fallback mode.');
}

// Middleware
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path} - ${req.ip}`);
    next();
});

/**
 * Real-time AI Chat Endpoint
 * Generates dynamic responses using Google Gemini AI
 */
app.post('/chat', async (req, res) => {
    try {
        console.log('📝 Received chat request:', { 
            message: req.body?.message?.substring(0, 100) + '...',
            timestamp: new Date().toISOString()
        });

        // Input validation
        if (!req.body || typeof req.body.message !== 'string') {
            return res.status(400).json({
                error: 'Invalid request format',
                message: 'Request body must contain a "message" field with string value',
                success: false
            });
        }

        const userMessage = req.body.message.trim();

        if (!userMessage) {
            return res.status(400).json({
                error: 'Empty message',
                message: 'Message cannot be empty',
                success: false
            });
        }

        if (userMessage.length > 8000) {
            return res.status(400).json({
                error: 'Message too long',
                message: 'Message must be less than 8000 characters',
                success: false
            });
        }

        // Check if we have a valid API key
        if (!isAPIKeyValid || !genAI) {
            return res.status(503).json({
                error: 'Service Unavailable',
                message: 'Google Gemini AI is not properly configured. Please check your API key.',
                success: false,
                setup_required: true
            });
        }

        // Configure the AI model for travel assistance
        const model = genAI.getGenerativeModel({ 
            model: "gemini-pro",
            generationConfig: {
                temperature: 0.8, // More creative responses
                topP: 0.9,
                topK: 40,
                maxOutputTokens: 2048, // Longer responses
                candidateCount: 1,
            },
            safetySettings: [
                {
                    category: "HARM_CATEGORY_HARASSMENT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE",
                },
                {
                    category: "HARM_CATEGORY_HATE_SPEECH",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE",
                },
                {
                    category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE",
                },
                {
                    category: "HARM_CATEGORY_DANGEROUS_CONTENT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE",
                },
            ],
        });

        // Enhanced system prompt for real-time travel assistance
        const systemPrompt = `You are TravelEase AI, an expert travel assistant chatbot with access to real-time travel information. You provide personalized, dynamic travel advice based on current data and trends.

Your capabilities include:
- Real-time destination recommendations with current weather, events, and conditions
- Dynamic budget planning with current prices and exchange rates
- Up-to-date safety information and travel advisories
- Current visa requirements and travel restrictions
- Real-time flight prices and accommodation availability insights
- Local events, festivals, and seasonal recommendations
- Cultural insights and local customs
- Transportation options and current conditions
- Emergency assistance and contact information

Always provide:
1. Specific, actionable advice
2. Current and relevant information
3. Personalized recommendations
4. Multiple options when possible
5. Practical tips and insider knowledge

User Query: "${userMessage}"

Provide a comprehensive, helpful response that addresses their specific travel needs with real-time insights and practical advice.`;

        console.log('🤖 Sending request to Google Gemini AI...');

        // Generate real-time AI response
        const result = await model.generateContent(systemPrompt);
        
        if (!result.response) {
            throw new Error('No response received from Gemini AI');
        }

        const aiResponse = result.response.text();

        if (!aiResponse || aiResponse.trim().length === 0) {
            throw new Error('Empty response from Gemini AI');
        }

        console.log('✅ Received response from Gemini AI');
        console.log('📊 Response length:', aiResponse.length, 'characters');

        // Success response with real-time data
        res.json({
            success: true,
            message: aiResponse,
            timestamp: new Date().toISOString(),
            model: 'gemini-1.5-flash',
            response_type: 'real-time',
            processing_time: Date.now(),
            session_id: req.headers['x-session-id'] || 'anonymous'
        });

    } catch (error) {
        console.error('❌ Real-time AI chat error:', error);

        // Enhanced error handling
        if (error.message?.includes('API_KEY')) {
            return res.status(401).json({
                error: 'Invalid API Key',
                message: 'The Google Gemini API key is invalid, expired, or not properly configured',
                success: false,
                setup_required: true
            });
        }

        if (error.message?.includes('quota') || error.message?.includes('QUOTA_EXCEEDED')) {
            return res.status(429).json({
                error: 'API Quota Exceeded',
                message: 'Google Gemini API quota has been exceeded. Please try again later or upgrade your plan',
                success: false,
                retry_after: 3600
            });
        }

        if (error.message?.includes('blocked') || error.message?.includes('SAFETY')) {
            return res.status(400).json({
                error: 'Content Blocked',
                message: 'Your message contains content that cannot be processed due to safety policies',
                success: false
            });
        }

        if (error.message?.includes('PERMISSION_DENIED')) {
            return res.status(403).json({
                error: 'Permission Denied',
                message: 'Access denied. Please check your API key permissions and billing status',
                success: false,
                setup_required: true
            });
        }

        // Generic error with helpful information
        res.status(500).json({
            error: 'AI Processing Error',
            message: 'Failed to generate AI response. Please try again with a different query.',
            success: false,
            error_code: error.code || 'UNKNOWN_ERROR',
            timestamp: new Date().toISOString()
        });
    }
});

/**
 * Health Check with API Status
 */
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: '2.0.0',
        ai_status: isAPIKeyValid ? 'connected' : 'not_configured',
        api_key_configured: API_KEY !== 'YOUR_GOOGLE_GEMINI_API_KEY_HERE'
    });
});

/**
 * API Configuration Status
 */
app.get('/api/status', async (req, res) => {
    try {
        if (!isAPIKeyValid || !genAI) {
            return res.json({
                status: 'not_configured',
                api_connected: false,
                timestamp: new Date().toISOString(),
                message: 'Google Gemini API key not configured'
            });
        }

        // Test API connection with a simple query
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        await model.generateContent("Hello");
        
        res.json({
            status: 'operational',
            api_connected: true,
            timestamp: new Date().toISOString(),
            model: 'gemini-1.5-flash',
            type: 'real-time'
        });
    } catch (error) {
        res.json({
            status: 'error',
            api_connected: false,
            timestamp: new Date().toISOString(),
            error: error.message
        });
    }
});

/**
 * API Key Setup Endpoint
 */
app.post('/setup', (req, res) => {
    const { apiKey } = req.body;
    
    if (!apiKey || typeof apiKey !== 'string') {
        return res.status(400).json({
            error: 'Invalid API Key',
            message: 'Please provide a valid Google Gemini API key',
            success: false
        });
    }

    try {
        genAI = new GoogleGenerativeAI(apiKey);
        isAPIKeyValid = true;
        
        res.json({
            success: true,
            message: 'Google Gemini API configured successfully',
            timestamp: new Date().toISOString()
        });
        
        console.log('✅ API key updated successfully');
    } catch (error) {
        res.status(400).json({
            error: 'Invalid API Key',
            message: 'Failed to initialize Google Gemini AI with provided key',
            success: false
        });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        error: 'Internal Server Error',
        message: 'Something went wrong on our end',
        success: false,
        timestamp: new Date().toISOString()
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        error: 'Not Found',
        message: 'The requested endpoint does not exist',
        success: false,
        available_endpoints: ['/chat', '/health', '/api/status', '/setup']
    });
});

// Start server
app.listen(PORT, () => {
    console.log('\n🚀 Real-Time Google Gemini AI Server');
    console.log('=====================================');
    console.log(`🌐 Server running on http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    console.log(`💬 Chat endpoint: http://localhost:${PORT}/chat`);
    console.log(`⚙️  Setup endpoint: http://localhost:${PORT}/setup`);
    console.log('=====================================');
    
    if (!isAPIKeyValid) {
        console.log('\n⚠️  SETUP REQUIRED:');
        console.log('1. Get your API key from: https://makersuite.google.com/app/apikey');
        console.log('2. Replace YOUR_GOOGLE_GEMINI_API_KEY_HERE in this file');
        console.log('3. Restart the server');
        console.log('\n💡 Or use the /setup endpoint to configure the API key dynamically');
    } else {
        console.log('\n✅ Google Gemini AI is ready for real-time responses!');
    }
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('\n🔄 SIGTERM received, shutting down gracefully');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('\n🔄 SIGINT received, shutting down gracefully');
    process.exit(0);
});