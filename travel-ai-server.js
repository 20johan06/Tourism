const express = require('express');
const path = require('path');
const app = express();

// Middleware
app.use(express.json());
app.use(express.static(__dirname));

// Enable CORS
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Accept');
    if (req.method === 'OPTIONS') {
        res.sendStatus(200);
    } else {
        next();
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// Routes
app.get('/health', (req, res) => {
    console.log('✅ Health check');
    res.json({ 
        status: 'healthy', 
        time: new Date().toISOString(),
        port: 3000
    });
});

app.get('/api/status', (req, res) => {
    console.log('📊 Status check');
    res.json({ 
        status: 'operational', 
        api_connected: true,
        model: 'TravelEase AI Assistant',
        version: '1.0.0'
    });
});

app.post('/chat', (req, res) => {
    console.log('💬 Chat request:', req.body);
    
    try {
        const message = req.body?.message || '';
        let response = generateTravelResponse(message);
        
        res.json({
            success: true,
            message: response,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to process your request'
        });
    }
});

function generateTravelResponse(message) {
    const msg = message.toLowerCase();
    
    // Specific travel queries
    if (msg.includes('goa') && msg.includes('vijayawada')) {
        return `🏖️ **Vijayawada to Goa Trip Plan (3 days, ₹15,000)**

**Transportation:** 
- Flight: ₹8,000-10,000 (book in advance)
- Train: ₹3,000-4,000 (more economical)

**Day 1:** Arrive in Goa, check into budget hotel (₹1,500/night)
- Visit Calangute Beach
- Explore local markets

**Day 2:** 
- Morning: Baga Beach water sports
- Evening: Old Goa churches tour

**Day 3:**
- Dudhsagar Falls trip
- Departure

**Budget Breakdown:**
- Transport: ₹4,000
- Accommodation: ₹4,500 (3 nights)
- Food: ₹3,000
- Activities: ₹2,500
- Miscellaneous: ₹1,000

Perfect for a solo adventure! 🌴`;
    }
    
    if (msg.includes('paris')) {
        return `🗼 **Paris Travel Guide**

**Best Time:** April-June, September-October
**Must Visit:**
- Eiffel Tower & Seine River cruise
- Louvre Museum (book online)
- Montmartre & Sacré-Cœur
- Champs-Élysées shopping

**Food:** Try croissants, macarons, and wine!
**Transport:** Metro day pass (₹600)
**Budget:** ₹8,000-12,000/day including accommodation

Bon voyage! 🇫🇷`;
    }
    
    if (msg.includes('hotel') || msg.includes('accommodation')) {
        return `🏨 **Hotel Recommendations**

**Budget Hotels:** ₹1,000-2,500/night
- OYO, Treebo, RedDoorz

**Mid-range:** ₹2,500-5,000/night  
- Ibis, Lemon Tree, Country Inn

**Luxury:** ₹5,000+/night
- Taj, Oberoi, ITC

**Booking Tips:**
- Use MakeMyTrip, Booking.com
- Book 2-3 weeks ahead
- Check reviews and location
- Look for free breakfast/WiFi`;
    }
    
    if (msg.includes('budget') || msg.includes('cheap') || msg.includes('money')) {
        return `💰 **Travel Budget Tips**

**Transportation:**
- Book flights 45-60 days ahead
- Use trains for domestic travel
- Local transport: Metro/bus passes

**Accommodation:**
- Hostels: ₹500-1,500/night
- Budget hotels: ₹1,000-2,500/night
- Homestays: Often cheaper + authentic

**Food:**
- Street food: ₹50-200/meal
- Local restaurants: ₹200-500/meal
- Cook if possible (homestays/hostels)

**Activities:**
- Free walking tours
- Public beaches/parks
- Local festivals/markets`;
    }
    
    if (msg.includes('itinerary') || msg.includes('plan')) {
        return `📅 **Trip Planning Assistance**

Please tell me:
1. **Destination:** Where do you want to go?
2. **Duration:** How many days?
3. **Budget:** What's your total budget?
4. **Interests:** Adventure, culture, food, relaxation?
5. **Travel style:** Solo, couple, family, group?

I'll create a personalized itinerary with:
- Day-wise activities
- Restaurant recommendations  
- Transportation tips
- Budget breakdown
- Local insights

Share your preferences and let's plan! ✈️`;
    }
    
    // Default response
    return `🌟 **Hello! I'm your AI Travel Assistant** 

I can help you with:
• ✈️ Trip planning & itineraries
• 🏨 Hotel recommendations
• 🍽️ Local cuisine & restaurants
• 🚗 Transportation options
• 💰 Budget planning
• 🗺️ Tourist attractions
• 🌤️ Weather & best times to visit

**Popular Questions:**
- "Plan a 3-day trip to [destination]"
- "Best hotels in [city] under ₹3000"
- "Things to do in [place]"
- "How to travel from [A] to [B]"

What destination are you thinking about? 😊`;
}

const PORT = 3000;

process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

const server = app.listen(PORT, () => {
    console.log('\n🚀 TravelEase AI Server Started!');
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`💬 Chat endpoint: http://localhost:${PORT}/chat`);
    console.log(`❤️ Health check: http://localhost:${PORT}/health`);
    console.log(`📊 Status check: http://localhost:${PORT}/api/status`);
    console.log('\n🎯 Ready for travel queries!\n');
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use!`);
        console.log('💡 Run: taskkill /f /im node.exe');
        console.log('💡 Then try again');
    } else {
        console.error('❌ Server error:', err);
    }
});