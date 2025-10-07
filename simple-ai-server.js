/**
 * Simple AI Chat Server - Debug Version
 * Minimal server to test basic functionality
 */

const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Enable CORS
app.use(cors());

// Parse JSON bodies
app.use(express.json());

// Serve static files
app.use(express.static(__dirname));

// Add request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Health endpoint
app.get('/health', (req, res) => {
    console.log('Health check requested');
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// API status endpoint
app.get('/api/status', (req, res) => {
    console.log('API status requested');
    res.json({
        status: 'operational',
        api_connected: true,
        model: 'mock-ai',
        timestamp: new Date().toISOString()
    });
});

// Chat endpoint
app.post('/chat', (req, res) => {
    console.log('Chat request received:', req.body);
    
    try {
        const { message } = req.body;
        
        if (!message) {
            return res.status(400).json({
                success: false,
                error: 'Message is required'
            });
        }
        
        // Simple response logic
        let response = "Hello! I'm your AI travel assistant. I can help you with travel planning, destination recommendations, budget advice, safety tips, and more. What would you like to know about your trip?";
        
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('paris')) {
            response = "Paris is absolutely magical! 🗼 Must-see attractions include the Eiffel Tower, Louvre Museum, and Notre-Dame Cathedral. The best time to visit is April-June or September-October. Try authentic French pastries and wine tasting in Montmartre!";
        } else if (lowerMessage.includes('japan')) {
            response = "Japan is incredible! 🏯 Visit Tokyo's Shibuya Crossing and Senso-ji Temple, explore Kyoto's traditional temples and bamboo groves. Don't miss sushi, ramen, and sake tasting. Cherry blossom season (March-May) is beautiful!";
        } else if (lowerMessage.includes('budget')) {
            response = "Here are budget-friendly travel tips: 💰 Stay in hostels or homestays, eat local street food, use public transportation, and look for free walking tours. Travel during off-season for better deals!";
        } else if (lowerMessage.includes('safety')) {
            response = "Essential travel safety tips: 🆔 Keep copies of important documents, get travel insurance, use cards instead of cash, share your itinerary with family, and know local emergency numbers.";
        }
        
        res.json({
            success: true,
            message: response,
            timestamp: new Date().toISOString()
        });
        
    } catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        error: 'Something went wrong'
    });
});

// Start server
const server = app.listen(PORT, () => {
    console.log('🚀 Simple AI Chat Server Started');
    console.log(`📡 Server: http://localhost:${PORT}`);
    console.log(`🗣️ Chat: http://localhost:${PORT}/chat`);
    console.log(`💚 Health: http://localhost:${PORT}/health`);
    console.log('Press Ctrl+C to stop');
});

// Handle server shutdown gracefully
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down...');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});

process.on('SIGTERM', () => {
    console.log('\n🛑 Shutting down...');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});