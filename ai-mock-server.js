const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3005;

// Enable CORS for all routes
app.use(cors({
    origin: ['http://localhost:3004', 'http://localhost:3005', 'http://127.0.0.1:3004', 'http://127.0.0.1:3005'],
    credentials: true
}));
app.use(express.json());
app.use(express.static('.'));

// Add logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Mock AI endpoints for testing when Python backend is not available
const mockAIResponses = {
    health: {
        success: true,
        status: 'healthy',
        message: 'TravelEase AI Backend is running (Mock Mode)',
        timestamp: Date.now()
    },
    
    models: {
        success: true,
        data: {
            status: 'active',
            active_models: 3,
            total_models: 4,
            uptime: '5 minutes',
            models: {
                'gpt-4': 'active',
                'gemini-pro': 'active',
                'local-bert': 'active',
                'fallback-system': 'active'
            }
        }
    },
    
    travelPlanner: (input) => ({
        success: true,
        data: {
            itinerary: `🎯 AI-Generated Travel Plan for: "${input}"\n\n✈️ Day 1: Arrival & Local Exploration\n• Check into recommended accommodation\n• Visit main cultural attractions\n• Try authentic local cuisine\n\n🏖️ Day 2: Adventure & Activities\n• Guided tours of popular destinations\n• Adventure activities based on your interests\n• Shopping for local crafts\n\n🌅 Day 3: Relaxation & Departure\n• Leisure activities and beach time\n• Final sightseeing and photo opportunities\n• Departure preparations\n\n💡 This is a sample AI-generated itinerary. For detailed planning with real AI models, ensure the Python backend is running with API keys configured.`,
            model_used: 'TravelEase AI (Demo Mode)'
        }
    }),
    
    chatAssistant: (message) => {
        let response = "I'm your TravelEase AI assistant! ";
        
        if (message.toLowerCase().includes('kerala')) {
            response += "Kerala is absolutely beautiful! 🌴 Best time to visit is October to March. Must-see places include:\n• Backwaters of Alleppey\n• Hill stations like Munnar\n• Beaches in Kovalam\n• Spice plantations in Thekkady\n\nWould you like specific recommendations for activities or accommodations?";
        } else if (message.toLowerCase().includes('rajasthan')) {
            response += "Rajasthan is magical, especially in winter! ✨ November to February is perfect. Don't miss:\n• Jaipur's Pink City palaces\n• Udaipur's romantic lakes\n• Jaisalmer's golden desert\n• Jodhpur's blue city charm\n\nWhat type of experience interests you most - heritage, adventure, or culture?";
        } else if (message.toLowerCase().includes('budget')) {
            response += "I can help you plan a budget-friendly trip! 💰 Here are some tips:\n• Travel during off-season for better deals\n• Use public transport and local buses\n• Stay in homestays or budget accommodations\n• Eat at local restaurants\n• Look for free attractions and walking tours\n\nWhat's your approximate budget and destination?";
        } else {
            response += `That's a great question about travel! Based on "${message}", I'd recommend:\n• Research local customs and weather\n• Book accommodations in advance\n• Try authentic local experiences\n• Keep emergency contacts handy\n• Enjoy every moment of your journey!\n\nWould you like more specific information about any destination?`;
        }
        
        return {
            success: true,
            data: {
                response: response,
                model_used: 'TravelEase AI Assistant (Demo Mode)'
            }
        };
    },
    
    translate: (text, targetLanguage) => {
        const translations = {
            'hello': { 'Hindi': 'नमस्ते', 'Tamil': 'வணக்கம்', 'Bengali': 'নমস্কার', 'Spanish': 'Hola' },
            'thank you': { 'Hindi': 'धन्यवाद', 'Tamil': 'நன்றி', 'Bengali': 'ধন্যবাদ', 'Spanish': 'Gracias' },
            'where is the hospital': { 'Hindi': 'अस्पताल कहाँ है', 'Tamil': 'மருத்துவமனை எங்கே', 'Bengali': 'হাসপাতাল কোথায়', 'Spanish': '¿Dónde está el hospital?' },
            'help me': { 'Hindi': 'मेरी मदद करो', 'Tamil': 'எனக்கு உதவுங்கள்', 'Bengali': 'আমাকে সাহায্য করুন', 'Spanish': 'Ayúdame' }
        };
        
        let translatedText = text;
        for (const [phrase, trans] of Object.entries(translations)) {
            if (text.toLowerCase().includes(phrase) && trans[targetLanguage]) {
                translatedText = trans[targetLanguage];
                break;
            }
        }
        
        return {
            success: true,
            data: {
                translation: translatedText,
                source_language: 'English',
                target_language: targetLanguage,
                model_used: 'TravelEase Translator (Demo Mode)'
            }
        };
    },
    
    recommendations: (location) => {
        let recommendations = `🎯 AI Recommendations for ${location}:\n\n`;
        
        if (location.toLowerCase().includes('kerala')) {
            recommendations += `🌴 Kerala Highlights:\n• Houseboat cruise in Alleppey backwaters\n• Tea plantation tours in Munnar\n• Ayurvedic spa treatments\n• Kathakali dance performances\n• Beach relaxation in Varkala\n• Wildlife safari in Periyar\n• Fort Kochi historical sites\n\n💡 Best visited October-March for pleasant weather!`;
        } else if (location.toLowerCase().includes('goa')) {
            recommendations += `🏖️ Goa Must-Do:\n• Beach hopping (Baga, Calangute, Palolem)\n• Portuguese heritage in Old Goa\n• Water sports and adventure activities\n• Vibrant nightlife and beach shacks\n• Spice plantation tours\n• Dudhsagar waterfall trek\n• Local feni tasting\n\n🌊 Perfect for both relaxation and adventure!`;
        } else {
            recommendations += `✨ General Travel Recommendations:\n• Research local customs and traditions\n• Try authentic regional cuisine\n• Visit during shoulder season for better prices\n• Use public transport for authentic experiences\n• Book popular attractions in advance\n• Learn basic local phrases\n• Respect local environment and communities\n\n🗺️ Every destination has unique gems waiting to be discovered!`;
        }
        
        return {
            success: true,
            data: {
                recommendations: recommendations,
                location: location,
                model_used: 'TravelEase Recommender (Demo Mode)'
            }
        };
    }
};

// AI Mock Endpoints
app.get('/api/ai/health', (req, res) => {
    console.log('✅ Health check requested');
    res.json(mockAIResponses.health);
});

app.get('/api/ai/models/status', (req, res) => {
    console.log('📊 Models status requested');
    res.json(mockAIResponses.models);
});

app.post('/api/ai/travel-planner', (req, res) => {
    const { input } = req.body;
    console.log('🗺️ Travel planning requested:', input);
    res.json(mockAIResponses.travelPlanner(input || 'Sample destination'));
});

app.post('/api/ai/chat-assistant', (req, res) => {
    const { message } = req.body;
    console.log('💬 Chat message:', message);
    res.json(mockAIResponses.chatAssistant(message || 'Hello'));
});

app.post('/api/ai/language-translate', (req, res) => {
    const { text, target_language } = req.body;
    console.log('🌐 Translation requested:', text, '->', target_language);
    res.json(mockAIResponses.translate(text || 'Hello', target_language || 'Hindi'));
});

app.post('/api/ai/recommendations', (req, res) => {
    const { location } = req.body;
    console.log('⭐ Recommendations requested for:', location);
    res.json(mockAIResponses.recommendations(location || 'India'));
});

// Serve the AI integration test pages
app.get('/ai-test', (req, res) => {
    res.sendFile(path.join(__dirname, 'ai-integration-test-fixed.html'));
});

app.get('/ai-integration-test-fixed.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'ai-integration-test-fixed.html'));
});

// Start the server
app.listen(PORT, () => {
    console.log(`🚀 TravelEase AI Mock Server running on http://localhost:${PORT}`);
    console.log(`📖 AI Integration Test: http://localhost:${PORT}/ai-test`);
    console.log(`🤖 Mock AI endpoints available:`);
    console.log(`   GET  /api/ai/health`);
    console.log(`   GET  /api/ai/models/status`);
    console.log(`   POST /api/ai/travel-planner`);
    console.log(`   POST /api/ai/chat-assistant`);
    console.log(`   POST /api/ai/language-translate`);
    console.log(`   POST /api/ai/recommendations`);
    console.log(`\n✨ This mock server simulates AI responses for testing purposes.`);
    console.log(`   For real AI capabilities, ensure Python backend is running on port 5001.`);
});