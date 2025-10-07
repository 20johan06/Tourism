// Stable AI Server with Google Gemini API
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = 3003;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Google AI with new API key
const API_KEY = 'AIzaSyCxFBXfOuaSDr0HaiQ-x07vxMThwlymITU';
const genAI = new GoogleGenerativeAI(API_KEY);

// Get the generative model
let model;
try {
    model = genAI.getGenerativeModel({ model: "gemini-pro" });
    console.log('✅ Google Gemini model initialized successfully');
} catch (error) {
    console.error('❌ Failed to initialize Gemini model:', error);
}

// Travel-specific prompt template
const TRAVEL_SYSTEM_PROMPT = `You are TravelEase AI Assistant, a helpful travel planning expert. You specialize in:

1. Trip Planning: Destinations, itineraries, recommendations
2. Budget Help: Cost estimates, budget planning, money-saving tips
3. Safety Tips: Travel safety, health advice, security guidance
4. Local Insights: Culture, food, attractions, customs
5. Problem Solving: Flight issues, hotel problems, emergencies

Always provide practical, actionable advice. Be friendly, professional, and helpful. Use emojis sparingly and format responses clearly with bullet points when listing information.

For travel problems, provide step-by-step solutions. For trip planning, ask clarifying questions about preferences, budget, and travel style.`;

// Chat endpoint
app.post('/chat', async (req, res) => {
    try {
        const { message } = req.body;
        
        if (!message || message.trim() === '') {
            return res.status(400).json({ 
                error: 'Message is required',
                response: 'Please provide a message to get started!'
            });
        }

        console.log('📥 Received message:', message);

        // Prepare the prompt with travel context
        const prompt = `${TRAVEL_SYSTEM_PROMPT}\n\nUser: ${message}\n\nAssistant:`;

        if (model) {
            try {
                // Generate response using Gemini
                const result = await model.generateContent(prompt);
                const response = result.response;
                const text = response.text();
                
                console.log('✅ Generated AI response');
                
                res.json({ 
                    response: text,
                    status: 'success',
                    source: 'google-gemini'
                });
                
            } catch (apiError) {
                console.warn('⚠️ Gemini API error:', apiError.message);
                
                // Fallback to intelligent response
                const fallbackResponse = generateIntelligentFallback(message);
                
                res.json({ 
                    response: fallbackResponse,
                    status: 'fallback',
                    source: 'intelligent-fallback'
                });
            }
        } else {
            // No model available, use fallback
            const fallbackResponse = generateIntelligentFallback(message);
            
            res.json({ 
                response: fallbackResponse,
                status: 'fallback',
                source: 'intelligent-fallback'
            });
        }

    } catch (error) {
        console.error('❌ Server error:', error);
        
        res.status(500).json({ 
            error: 'Internal server error',
            response: 'I apologize, but I\'m experiencing technical difficulties. Please try again in a moment.',
            status: 'error'
        });
    }
});

// Intelligent fallback responses
function generateIntelligentFallback(message) {
    const msg = message.toLowerCase();
    
    // Flight issues
    if (msg.includes('flight') && (msg.includes('cancel') || msg.includes('delay'))) {
        return `✈️ **Flight Cancellation/Delay Solutions**

**Immediate Actions:**
1. Contact airline customer service immediately
2. Check your passenger rights for compensation
3. Document everything - screenshots, photos, receipts
4. Ask for meal vouchers and accommodation if overnight delay

**Rebooking Options:**
• Request next available flight at no extra cost
• Ask for rebooking on partner airlines
• Consider alternative routes or nearby airports

**Compensation Rights:**
• EU flights: €250-600 for delays 3+ hours
• US flights: Airline should provide meals/hotel for significant delays
• Keep all receipts for reimbursement claims

**Need More Help?**
Tell me your specific airline and situation for targeted assistance.`;
    }
    
    // Hotel/booking issues
    if (msg.includes('hotel') || msg.includes('booking')) {
        return `🏨 **Hotel & Booking Problem Solutions**

**Common Issues & Solutions:**

**Overbooking:**
• Demand comparable or better accommodation
• Ask for upgrades as compensation
• Request meal vouchers and transportation

**Payment Problems:**
• Contact both your bank and booking platform
• Screenshot all payment confirmations
• Use booking platform's customer service

**Booking Errors:**
• Most platforms allow 24-48 hour free changes
• Contact hotel directly - they may offer better rates
• Check cancellation policies before rebooking

**Last-Minute Cancellations:**
• Document all additional costs caused by the cancellation
• Request full refunds plus compensation for inconvenience
• Leave detailed reviews to help other travelers

What specific booking issue are you facing?`;
    }
    
    // Budget planning
    if (msg.includes('budget') || msg.includes('cost') || msg.includes('money')) {
        return `💰 **Budget Travel Planning**

**Top Budget Destinations in India:**
🏔️ **Himachal Pradesh:** Manali, Kasol (₹1,500-2,500/day)
🏖️ **Goa:** Off-season travel (₹2,000-3,000/day)
🏰 **Rajasthan:** Jaipur, Udaipur (₹2,500-4,000/day)
⛰️ **Uttarakhand:** Rishikesh, Nainital (₹1,800-2,800/day)

**Money-Saving Tips:**
• Book transportation in advance
• Stay in hostels or budget accommodations
• Eat at local restaurants and dhabas
• Travel during shoulder seasons
• Use public transport and shared rides
• Look for package deals and group discounts

**Budget Breakdown:**
• Accommodation: 40-50% of budget
• Food: 20-25% of budget
• Transportation: 20-25% of budget
• Activities: 10-15% of budget

What's your destination and approximate budget range?`;
    }
    
    // Destination recommendations
    if (msg.includes('destination') || msg.includes('where') || msg.includes('place')) {
        return `🗺️ **Popular Travel Destinations**

**India's Top Destinations:**

**Beach Lovers:**
🏖️ Goa - Beaches, nightlife, Portuguese culture
🏝️ Andaman & Nicobar - Pristine beaches, water sports
🌴 Kerala Backwaters - Houseboats, coconut groves

**Mountain Escapes:**
🏔️ Kashmir - "Paradise on Earth"
⛰️ Himachal Pradesh - Hill stations, adventure sports
🗻 Uttarakhand - Spiritual sites, trekking

**Cultural Heritage:**
🏰 Rajasthan - Palaces, forts, desert culture
🕌 Delhi - History, food, monuments
🏛️ Hampi - Ancient ruins, boulder landscapes

**Adventure Seekers:**
🏂 Manali - Skiing, paragliding, river rafting
🚵 Rishikesh - River rafting, bungee jumping
🥾 Ladakh - High-altitude trekking, monasteries

What type of experience are you looking for? Beach, mountains, culture, or adventure?`;
    }
    
    // Safety concerns
    if (msg.includes('safe') || msg.includes('safety') || msg.includes('danger')) {
        return `🛡️ **Travel Safety Guidelines**

**Before You Travel:**
• Research your destination thoroughly
• Check government travel advisories
• Get comprehensive travel insurance
• Share your itinerary with family/friends
• Keep digital copies of important documents

**While Traveling:**
• Trust your instincts about people and situations
• Keep emergency contacts easily accessible
• Avoid displaying expensive items
• Use official transportation services
• Stay in well-reviewed accommodations

**For Solo Travelers (especially women):**
• Dress according to local customs
• Avoid sharing accommodation details with strangers
• Stay connected - regular check-ins with home
• Join travel groups or guided tours in unfamiliar areas

**Emergency Contacts (India):**
• Police: 100
• Fire: 101
• Medical Emergency: 108
• Tourist Helpline: 1363
• Women's Helpline: 181

Which destination are you concerned about? I can provide specific safety tips.`;
    }
    
    // Greetings
    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
        return `👋 **Hello! Welcome to TravelEase AI Assistant**

I'm here to help you with all your travel needs:

🗺️ **Trip Planning** - Destinations, itineraries, recommendations
💰 **Budget Advice** - Cost estimates, money-saving tips
🛡️ **Safety Tips** - Travel safety, health guidance
📍 **Local Insights** - Culture, food, attractions
🚨 **Problem Solving** - Flight issues, booking problems, emergencies

**Popular Questions:**
• "Plan a 5-day trip to Kerala"
• "Budget for backpacking in Himachal Pradesh"
• "My flight got cancelled, what should I do?"
• "Safe destinations for solo female travelers"
• "Best time to visit Rajasthan"

What can I help you with today?`;
    }
    
    // Default helpful response
    return `🤖 **TravelEase AI Assistant**

Thanks for your question: "${message}"

I'm here to help with:

🗺️ **Trip Planning:** Destinations, itineraries, recommendations
💰 **Budget Help:** Cost estimates, budget planning
🛡️ **Safety Tips:** Travel safety, health advice
📍 **Local Insights:** Culture, food, attractions
🚨 **Problem Solving:** Flight issues, hotel problems, emergencies

**To get the best help, try asking:**
• Specific destination questions: "What to see in Goa?"
• Budget queries: "Cost of 3-day Delhi trip"
• Problem-solving: "My hotel booking was cancelled"
• Safety concerns: "Is it safe to travel to Kashmir?"

What specific travel information do you need?`;
}

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        model: model ? 'gemini-pro' : 'fallback-mode'
    });
});

// Status endpoint
app.get('/api/status', (req, res) => {
    res.json({
        server: 'TravelEase AI Server',
        status: 'running',
        model: model ? 'google-gemini' : 'intelligent-fallback',
        port: PORT,
        endpoints: {
            chat: '/chat',
            health: '/health',
            status: '/api/status'
        }
    });
});

// Start server
app.listen(PORT, () => {
    console.log('\n🤖 TravelEase AI Server Started');
    console.log('=====================================');
    console.log(`🌐 Server running on http://localhost:${PORT}`);
    console.log(`💬 Chat endpoint: http://localhost:${PORT}/chat`);
    console.log('=====================================');
    
    if (model) {
        console.log('✅ Google Gemini AI: Ready');
    } else {
        console.log('⚠️  Using intelligent fallback mode');
    }
    
    console.log('🚀 Your AI travel assistant is ready!');
    console.log('');
});