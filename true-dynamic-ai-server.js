// TRUE DYNAMIC AI SERVER - Real Gemini API Integration
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = 3004; // Using different port to avoid conflicts

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Google Gemini AI
const API_KEY = 'AIzaSyCxFBXfOuaSDr0HaiQ-x07vxMThwlymITU';
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-pro" });

// Enhanced Travel Expert System Prompt
const TRAVEL_EXPERT_PROMPT = `You are TravelEase AI, an expert Indian travel assistant with access to real-time information. You are knowledgeable about:

- All Indian destinations, cultures, and local customs
- Current travel conditions, weather, and seasonal information  
- Budget planning with actual cost estimates
- Safety guidelines and emergency procedures
- Transportation options and booking assistance
- Local food, accommodation, and activity recommendations
- Real-time problem solving for travel issues

IMPORTANT INSTRUCTIONS:
1. Always provide CURRENT, ACTIONABLE advice
2. Include specific cost estimates in Indian Rupees (₹)
3. Give detailed, practical recommendations
4. Be conversational and helpful
5. Include current weather considerations when relevant
6. Provide safety tips appropriate to the destination/situation
7. If asked about flight cancellations or travel problems, give immediate actionable steps

Current date: ${new Date().toLocaleDateString('en-IN')}
Current time: ${new Date().toLocaleTimeString('en-IN')}

Respond as a knowledgeable, friendly travel expert who provides real, current information.`;

// Health Check Endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        service: 'Dynamic AI Travel Assistant',
        gemini_ai: 'active',
        real_time: true,
        timestamp: new Date().toISOString(),
        port: PORT
    });
});

// Main Chat Endpoint - Uses REAL Gemini AI
app.post('/chat', async (req, res) => {
    try {
        const { message } = req.body;
        
        if (!message || message.trim() === '') {
            return res.status(400).json({ 
                error: 'Message is required',
                success: false
            });
        }

        console.log('📥 USER QUERY:', message);
        console.log('🤖 Calling Google Gemini AI for REAL response...');

        // Create the full prompt with context
        const fullPrompt = `${TRAVEL_EXPERT_PROMPT}

USER QUESTION: ${message}

Please provide a helpful, detailed response with current information:`;

        // Call Google Gemini AI for REAL dynamic response
        const result = await model.generateContent(fullPrompt);
        const response = await result.response;
        const aiText = response.text();

        console.log('✅ RECEIVED REAL AI RESPONSE from Gemini');
        console.log('📊 Response length:', aiText.length, 'characters');

        // Return the REAL AI response
        res.json({
            message: aiText,
            success: true,
            model: 'gemini-pro',
            source: 'google-gemini-ai',
            response_type: 'dynamic-ai-generated',
            real_time: true,
            static_data: false,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('❌ Gemini AI Error:', error.message);
        
        // Check if it's an API key or service issue
        if (error.message.includes('API key') || error.message.includes('403')) {
            return res.status(503).json({
                error: 'Google Gemini API service issue',
                message: 'The AI service is temporarily unavailable. This could be due to API key limits or service restrictions.',
                success: false,
                static_data: false,
                suggestion: 'Please try again in a few minutes.'
            });
        }

        // Generic error response
        res.status(500).json({
            error: 'AI service error',
            message: 'Unable to generate response at the moment.',
            success: false,
            static_data: false
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log('\n🚀 TRUE DYNAMIC AI SERVER STARTING...');
    console.log('=====================================');
    console.log(`🌐 Server: http://localhost:${PORT}`);
    console.log(`💬 Chat API: http://localhost:${PORT}/chat`);
    console.log(`🏥 Health: http://localhost:${PORT}/health`);
    console.log('=====================================');
    console.log('🤖 Google Gemini AI: ACTIVE');
    console.log('🔥 Mode: REAL Dynamic Responses');
    console.log('❌ Static Data: DISABLED');
    console.log('✅ AI-Generated: ENABLED');
    console.log('=====================================');
    console.log('💡 This server provides REAL AI responses');
    console.log('🚫 NO static or pre-programmed responses!');
    console.log('\n🎯 Ready to serve DYNAMIC AI responses!');
});

// Error handling
process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught Exception:', error.message);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection:', reason);
});