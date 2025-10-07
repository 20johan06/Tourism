/**
 * AI Chat Assistant Backend Server
 * Integrates with Google Generative AI (Gemini) API
 * Production-ready with comprehensive error handling
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 3000;

// Google Generative AI Configuration
const API_KEY = 'AIzaSyDqBIINw4l1WHzhCHFmNMblZ9Ie0u4HC0Q';
const genAI = new GoogleGenerativeAI(API_KEY);

// Middleware Configuration
app.use(cors({
    origin: '*', // Configure this to your domain in production
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname)));

// Logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

/**
 * AI Chat Endpoint
 * Handles user messages and returns AI responses
 */
app.post('/chat', async (req, res) => {
    try {
        console.log('Received chat request:', req.body);

        // Input validation
        if (!req.body || typeof req.body.message !== 'string') {
            return res.status(400).json({
                error: 'Invalid request format',
                message: 'Request body must contain a "message" field with string value',
                success: false
            });
        }

        const userMessage = req.body.message.trim();

        // Check for empty message
        if (!userMessage) {
            return res.status(400).json({
                error: 'Empty message',
                message: 'Message cannot be empty',
                success: false
            });
        }

        // Message length validation
        if (userMessage.length > 5000) {
            return res.status(400).json({
                error: 'Message too long',
                message: 'Message must be less than 5000 characters',
                success: false
            });
        }

        // Initialize the Gemini model
        const model = genAI.getGenerativeModel({ 
            model: "gemini-1.5-flash",
            generationConfig: {
                temperature: 0.7,
                topP: 0.8,
                topK: 40,
                maxOutputTokens: 1000,
            }
        });

        // Create context for travel assistance
        const systemPrompt = `You are TravelEase AI, a helpful travel assistant chatbot. You help users with:
- Travel planning and recommendations
- Destination information
- Budget planning
- Safety tips
- Local customs and culture
- Transportation options
- Accommodation suggestions
- Emergency assistance guidance

Keep responses helpful, concise, and travel-focused. If asked about non-travel topics, politely redirect to travel-related assistance.

User message: ${userMessage}`;

        console.log('Sending request to Gemini API...');

        // Generate AI response
        const result = await model.generateContent(systemPrompt);
        const aiResponse = result.response.text();

        console.log('Received response from Gemini API');

        // Success response
        res.json({
            success: true,
            message: aiResponse,
            timestamp: new Date().toISOString(),
            model: 'gemini-1.5-flash'
        });

    } catch (error) {
        console.error('Chat endpoint error:', error);

        // Handle specific API errors
        if (error.message && error.message.includes('API_KEY')) {
            return res.status(401).json({
                error: 'Invalid API Key',
                message: 'The provided Google Generative AI API key is invalid or expired',
                success: false
            });
        }

        if (error.message && error.message.includes('quota')) {
            return res.status(429).json({
                error: 'API Quota Exceeded',
                message: 'API quota has been exceeded. Please try again later',
                success: false
            });
        }

        if (error.message && error.message.includes('blocked')) {
            return res.status(400).json({
                error: 'Content Blocked',
                message: 'Your message contains content that cannot be processed',
                success: false
            });
        }

        // Generic error response
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to process your request. Please try again later',
            success: false,
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

/**
 * Health Check Endpoint
 */
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: '1.0.0'
    });
});

/**
 * API Status Endpoint
 */
app.get('/api/status', async (req, res) => {
    try {
        // Test API connection
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        await model.generateContent("Hello");
        
        res.json({
            status: 'operational',
            api_connected: true,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(503).json({
            status: 'degraded',
            api_connected: false,
            error: 'API connection failed',
            timestamp: new Date().toISOString()
        });
    }
});

/**
 * Root endpoint - serve main page
 */
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html.html'));
});

/**
 * 404 Handler
 */
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Endpoint not found',
        message: `The endpoint ${req.method} ${req.path} does not exist`,
        success: false
    });
});

/**
 * Global Error Handler
 */
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        error: 'Internal Server Error',
        message: 'An unexpected error occurred',
        success: false
    });
});

/**
 * Server Startup
 */
app.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log('🚀 TravelEase AI Chat Server Started');
    console.log('='.repeat(50));
    console.log(`📡 Server running on: http://localhost:${PORT}`);
    console.log(`🤖 AI Chat endpoint: http://localhost:${PORT}/chat`);
    console.log(`💚 Health check: http://localhost:${PORT}/health`);
    console.log(`📊 API status: http://localhost:${PORT}/api/status`);
    console.log('='.repeat(50));
    console.log('Press Ctrl+C to stop the server');
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Server is shutting down gracefully...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n🛑 Server is shutting down gracefully...');
    process.exit(0);
});

module.exports = app;