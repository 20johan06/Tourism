/**
 * Mock AI Chat Assistant Backend Server
 * Fallback system when Google AI API is not available
 * Production-ready with comprehensive error handling
 */

const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Mock travel responses database
const travelResponses = {
    greetings: [
        "Hello! I'm your AI travel assistant. I'd be happy to help you plan your next adventure! What destination are you thinking about?",
        "Hi there! Welcome to TravelEase AI. I can help you with travel planning, recommendations, and any travel questions you might have. Where would you like to go?",
        "Greetings, fellow traveler! I'm here to make your travel planning easier. What kind of trip are you planning?"
    ],
    
    destinations: {
        'paris': "Paris is absolutely magical! Here's what I recommend:\n\n🗼 Must-see: Eiffel Tower, Louvre Museum, Notre-Dame Cathedral\n🍷 Food: Try authentic French pastries, wine tasting in Montmartre\n🚇 Getting around: Metro system is excellent and affordable\n📅 Best time: April-June or September-October for pleasant weather\n💰 Budget tip: Many museums are free on first Sunday mornings!",
        
        'japan': "Japan is an incredible destination! Here's your guide:\n\n🏯 Tokyo highlights: Shibuya Crossing, Senso-ji Temple, Tokyo Skytree\n🗾 Kyoto: Traditional temples, bamboo groves, geisha districts\n🍜 Food: Don't miss sushi, ramen, tempura, and sake tasting\n🚄 Transportation: JR Pass for unlimited bullet train travel\n🌸 Best time: Cherry blossom season (March-May) or autumn (September-November)",
        
        'india': "India offers incredible diversity! Here are some highlights:\n\n🕌 Golden Triangle: Delhi, Agra (Taj Mahal), Jaipur\n🏖️ Kerala: Backwaters, spice plantations, beautiful beaches\n🏔️ Himalayas: Dharamshala, Manali for mountain adventures\n🍛 Cuisine: Regional specialties vary greatly - try local street food!\n🎭 Culture: Rich festivals, diverse languages, warm hospitality\n💡 Tip: Plan for 2-3 weeks minimum to see multiple regions",
        
        'goa': "Goa is perfect for a relaxing beach vacation!\n\n🏖️ North Goa: Baga, Calangute beaches for nightlife and water sports\n🌅 South Goa: Palolem, Agonda for peaceful, scenic beaches\n🏛️ Culture: Portuguese colonial architecture in Old Goa\n🍤 Food: Fresh seafood, feni (local spirit), Portuguese-Indian fusion\n🏄 Activities: Water sports, spice plantation tours, river cruises\n📅 Best time: November to March for pleasant weather"
    },
    
    budget: {
        'low': "Here are some budget-friendly travel tips:\n\n💰 Accommodation: Hostels, homestays, budget hotels\n🍜 Food: Local street food, cooking your own meals\n🚌 Transport: Public transportation, bus travel over flights\n🎯 Activities: Free walking tours, public beaches, hiking\n📱 Apps: Use travel deal apps and comparison sites\n💡 Tip: Travel during off-season for better deals!",
        
        'mid': "For a comfortable mid-range trip:\n\n🏨 Stay: 3-star hotels, boutique guesthouses, Airbnb\n🍽️ Dining: Mix of local restaurants and hotel dining\n✈️ Transport: Domestic flights for longer distances, private tours\n🎪 Activities: Paid attractions, guided tours, cultural experiences\n💳 Budget: Plan for $50-150 per day depending on destination",
        
        'high': "For a luxury travel experience:\n\n🏰 Accommodation: 5-star hotels, luxury resorts, premium locations\n🍾 Dining: Fine dining restaurants, exclusive experiences\n🚁 Transport: Private transfers, helicopter tours, first-class flights\n💎 Activities: VIP tours, exclusive access, spa treatments\n🛍️ Extras: Shopping, luxury amenities, personalized services"
    },
    
    safety: [
        "Here are essential travel safety tips:\n\n🆔 Documents: Keep copies of passport, visa, insurance\n💊 Health: Get required vaccinations, travel insurance\n💰 Money: Use cards, avoid carrying large cash amounts\n📱 Communication: Share your itinerary with family/friends\n🏨 Accommodation: Book verified places, read reviews\n🚨 Emergency: Know local emergency numbers and embassy contacts",
        
        "Stay safe while traveling:\n\n👥 Crowds: Be aware in tourist areas, watch for pickpockets\n🌙 Night safety: Avoid isolated areas, use reputable transport\n💧 Food/water: Drink bottled water, eat at clean establishments\n📍 Location: Share your location with trusted contacts\n🎒 Belongings: Don't leave valuables unattended\n📞 Local help: Know how to contact local police and medical services"
    ],
    
    culture: [
        "Understanding local culture enhances your travel:\n\n🙏 Respect: Learn basic greetings and customs\n👗 Dress code: Research appropriate clothing for religious sites\n🍽️ Dining: Understand local eating etiquette\n💰 Tipping: Know local tipping customs\n📸 Photography: Ask permission before taking photos of people\n🎁 Gifts: Learn about appropriate gifts and gestures",
        
        "Cultural tips for respectful travel:\n\n🗣️ Language: Learn basic phrases in local language\n⏰ Time: Understand local concepts of time and punctuality\n🤝 Greetings: Know appropriate ways to greet people\n🏛️ Religion: Respect religious practices and sites\n📱 Technology: Be mindful of where phone use is appropriate\n💡 Observation: Watch and learn from locals' behavior"
    ]
};

// Middleware Configuration
app.use(cors({
    origin: '*',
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
 * Mock AI Chat Endpoint
 * Handles user messages and returns intelligent responses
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

        const userMessage = req.body.message.trim().toLowerCase();

        if (!userMessage) {
            return res.status(400).json({
                error: 'Empty message',
                message: 'Message cannot be empty',
                success: false
            });
        }

        // Simulate AI processing delay
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

        let response = generateTravelResponse(userMessage);

        // Success response
        res.json({
            success: true,
            message: response,
            timestamp: new Date().toISOString(),
            model: 'TravelEase-AI-Mock'
        });

    } catch (error) {
        console.error('Chat endpoint error:', error);
        
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to process your request. Please try again later',
            success: false
        });
    }
});

/**
 * Generate intelligent travel responses based on user input
 */
function generateTravelResponse(message) {
    // Greeting patterns
    if (message.match(/^(hi|hello|hey|good morning|good afternoon|good evening)/)) {
        return getRandomResponse(travelResponses.greetings);
    }
    
    // Destination-specific responses
    for (const [destination, response] of Object.entries(travelResponses.destinations)) {
        if (message.includes(destination)) {
            return response;
        }
    }
    
    // Budget-related queries
    if (message.includes('budget') || message.includes('cheap') || message.includes('affordable')) {
        if (message.includes('luxury') || message.includes('expensive')) {
            return travelResponses.budget.high;
        } else if (message.includes('mid') || message.includes('moderate')) {
            return travelResponses.budget.mid;
        } else {
            return travelResponses.budget.low;
        }
    }
    
    // Safety-related queries
    if (message.includes('safe') || message.includes('security') || message.includes('danger')) {
        return getRandomResponse(travelResponses.safety);
    }
    
    // Culture-related queries
    if (message.includes('culture') || message.includes('custom') || message.includes('tradition')) {
        return getRandomResponse(travelResponses.culture);
    }
    
    // Weather queries
    if (message.includes('weather') || message.includes('climate') || message.includes('temperature')) {
        return "For accurate weather information, I recommend checking current forecasts closer to your travel date. Generally:\n\n🌞 Tropical destinations: Warm year-round, watch for monsoon seasons\n❄️ Temperate regions: Spring and fall often ideal\n🏔️ Mountain areas: Weather can change quickly, pack layers\n🏖️ Beach destinations: Check hurricane/typhoon seasons\n\n💡 Tip: Use weather apps like Weather.com or AccuWeather for detailed forecasts!";
    }
    
    // Food queries
    if (message.includes('food') || message.includes('restaurant') || message.includes('eat')) {
        return "Food is one of the best parts of traveling! Here are some tips:\n\n🍜 Local cuisine: Try regional specialties and street food\n🏪 Where to eat: Ask locals for recommendations\n🥤 Drinks: Be cautious with tap water in some countries\n🌶️ Spice levels: Start mild if you're not used to spicy food\n🍽️ Dining etiquette: Research local customs\n📱 Apps: Use Zomato, TripAdvisor, or Google Reviews to find good places\n\nWhat specific destination's food are you curious about?";
    }
    
    // Transportation queries
    if (message.includes('transport') || message.includes('flight') || message.includes('train') || message.includes('bus')) {
        return "Transportation options vary by destination:\n\n✈️ Flights: Book in advance for better deals, use comparison sites\n🚂 Trains: Often scenic and comfortable for medium distances\n🚌 Buses: Budget-friendly option, good for backpackers\n🚗 Car rental: Freedom to explore at your own pace\n🚕 Local transport: Taxis, ride-shares, public transport\n🛴 Alternative: Bikes, scooters for short distances\n\n💡 Tip: Research local transport passes and tourist cards for savings!";
    }
    
    // Planning queries
    if (message.includes('plan') || message.includes('itinerary') || message.includes('trip')) {
        return "I'd love to help you plan your trip! Here's my approach:\n\n📅 Duration: How many days do you have?\n💰 Budget: What's your approximate budget range?\n🎯 Interests: What do you enjoy? (culture, adventure, relaxation, food)\n🏨 Accommodation: Prefer hotels, hostels, or vacation rentals?\n🚶 Travel style: Independent exploration or guided tours?\n\nOnce I know more about your preferences, I can provide more personalized recommendations! What destination are you considering?";
    }
    
    // Default response for unmatched queries
    return "That's a great question! I'm here to help you with all aspects of travel planning. I can assist with:\n\n🗺️ Destination recommendations and highlights\n💰 Budget planning and money-saving tips\n🏨 Accommodation suggestions\n🍽️ Local food and restaurant recommendations\n🚗 Transportation options\n🛡️ Safety and health advice\n🎭 Cultural insights and customs\n📅 Best times to visit different places\n\nWhat specific aspect of travel would you like to know more about? Feel free to ask about any destination or travel topic!";
}

function getRandomResponse(responses) {
    return responses[Math.floor(Math.random() * responses.length)];
}

/**
 * Health Check Endpoint
 */
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: '1.0.0-mock'
    });
});

/**
 * API Status Endpoint
 */
app.get('/api/status', (req, res) => {
    res.json({
        status: 'operational',
        api_connected: true,
        model: 'mock-ai',
        note: 'Using mock AI responses. Replace with real Google AI when API key is available.',
        timestamp: new Date().toISOString()
    });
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
    console.log('🤖 TravelEase Mock AI Chat Server Started');
    console.log('='.repeat(50));
    console.log(`📡 Server running on: http://localhost:${PORT}`);
    console.log(`🗣️ AI Chat endpoint: http://localhost:${PORT}/chat`);
    console.log(`💚 Health check: http://localhost:${PORT}/health`);
    console.log(`📊 API status: http://localhost:${PORT}/api/status`);
    console.log('='.repeat(50));
    console.log('⚠️  NOTICE: Using mock AI responses');
    console.log('   To use real Google AI, update API key in ai-chat-server.js');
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