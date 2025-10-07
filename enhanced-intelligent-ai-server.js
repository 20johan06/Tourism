/**
 * Enhanced Intelligent AI Travel Assistant
 * Provides sophisticated travel responses while API key issues are resolved
 * Uses advanced pattern matching and contextual understanding
 */

const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = 3003;

// Try to initialize Google AI, fallback if not working
const API_KEY = 'AIzaSyCxFBXfOuaSDr0HaiQ-x07vxMThwlymITU';
let genAI = null;
let isAPIWorking = false;

// Test API key on startup
async function testAPIKey() {
    try {
        genAI = new GoogleGenerativeAI(API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        await model.generateContent("test");
        isAPIWorking = true;
        console.log('✅ Google Gemini API is working');
    } catch (error) {
        console.log('⚠️  Google API not working, using intelligent fallback mode');
        console.log('🔧 API issue:', error.message.split(':')[0]);
    }
}

// Middleware
app.use(cors({ origin: '*', methods: ['GET', 'POST', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization'] }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Enhanced intelligent response system
class IntelligentTravelAssistant {
    constructor() {
        this.destinations = {
            japan: {
                seasons: {
                    winter: "December in Japan offers amazing experiences! ❄️ You'll see beautiful snow in places like Hokkaido and the Japanese Alps. Perfect for hot springs (onsen), winter illuminations in Tokyo, and fewer crowds at temples. Budget around $150-200/day including accommodation, meals, and activities. Don't miss: skiing in Niseko, snow monkeys in Nagano, and Tokyo's winter light displays.",
                    spring: "Spring (March-May) is magical with cherry blossoms! 🌸 Peak bloom is usually early April. Expect crowds but incredible beauty. Budget $180-250/day. Must-see: Yoshino, Kyoto's temples, and Tokyo's parks.",
                    summer: "Summer brings festivals and vibrant energy! 🎆 It's hot and humid but full of cultural events. Budget $160-220/day. Perfect for: mountain hiking, festivals like Gion Matsuri, and beach destinations in Okinawa.",
                    fall: "Autumn offers stunning fall foliage! 🍁 September-November features comfortable weather and beautiful colors. Budget $170-230/day. Ideal for: temple visits, hiking, and food tours."
                },
                cities: {
                    tokyo: "Tokyo is a dynamic metropolis blending tradition and innovation. Experience cutting-edge technology, world-class cuisine, and vibrant neighborhoods. Budget: $200-300/day for comprehensive exploration.",
                    kyoto: "Kyoto preserves Japan's cultural heart with 2000+ temples and traditional districts. Perfect for cultural immersion and authentic experiences. Budget: $150-250/day.",
                    osaka: "Osaka is Japan's kitchen - incredible street food, friendly locals, and great nightlife. Food lover's paradise! Budget: $140-200/day."
                }
            },
            europe: {
                budget: {
                    backpacking: "Backpacking Europe costs vary by region: Eastern Europe ($30-50/day), Central Europe ($50-80/day), Western Europe ($80-120/day), Nordic countries ($100-150/day). Use hostels, cook your own meals, and travel by bus/train for savings.",
                    mid_range: "Mid-range European travel: $100-200/day including nice hotels, restaurant meals, and activities. Mix of trains and flights, 3-star accommodations, and guided tours.",
                    luxury: "Luxury European experience: $300-500+/day with 5-star hotels, fine dining, first-class transport, and premium experiences."
                },
                routes: {
                    classic: "Classic route: London → Paris → Amsterdam → Berlin → Prague → Vienna → Budapest → Rome. Takes 3-4 weeks, costs $2000-4000 depending on style.",
                    mediterranean: "Mediterranean route: Barcelona → Nice → Rome → Athens → Istanbul. Perfect for summer, 2-3 weeks, $1500-3500.",
                    nordic: "Nordic adventure: Copenhagen → Stockholm → Oslo → Helsinki. Expensive but stunning, 2 weeks, $3000-5000."
                }
            },
            southeast_asia: {
                countries: {
                    thailand: "Thailand offers incredible value! Budget: $25-40/day backpacking, $50-80/day mid-range. Highlights: Bangkok's energy, Chiang Mai's culture, southern islands' beaches. Best time: November-March for cool, dry weather.",
                    vietnam: "Vietnam provides amazing experiences at low cost! Budget: $20-35/day backpacking, $40-70/day mid-range. Must experience: Ha Long Bay, Hoi An's charm, Ho Chi Minh City's energy, Sapa's mountains.",
                    cambodia: "Cambodia is budget-friendly with rich history! Budget: $15-30/day backpacking, $35-60/day mid-range. Don't miss: Angkor Wat (world wonder), Phnom Penh's history, Siem Reap's culture."
                },
                overall: "Southeast Asia backpacking (Thailand, Vietnam, Cambodia): 2 weeks costs $800-1500 total. Incredible food, friendly people, rich culture, and great weather November-March."
            }
        };
        
        this.safetyInfo = {
            solo_female: {
                general: "Solo female travel is increasingly safe and popular! Key tips: research destinations, trust your instincts, stay connected with family/friends, use reputable accommodations, and join female traveler communities online.",
                asia: "Southeast Asia is generally very safe for solo female travelers. Thailand, Vietnam, and Singapore have excellent infrastructure. Use common sense, avoid isolated areas at night, and connect with other travelers.",
                europe: "Europe is excellent for solo female travel. Strong safety standards, good public transport, and many solo-friendly destinations. Nordic countries and Western Europe are particularly safe.",
                india: "India requires extra preparation for solo female travelers. Stick to tourist areas initially, use reputable tours, dress conservatively, and consider connecting with local female guides or travel groups."
            },
            general: {
                travel_advisories: "Always check your government's travel advisories before departure. Register with your embassy, keep copies of important documents, and have emergency contacts ready.",
                health: "Get travel insurance, check vaccination requirements, and research healthcare options at your destination. Carry a basic first aid kit and any prescription medications.",
                money: "Use a mix of payment methods: notify banks of travel, carry backup cards, use ATMs in secure locations, and have some cash in local currency."
            }
        };
        
        this.budgetCalculator = {
            calculateDailyBudget: (region, style, activities) => {
                const baseCosts = {
                    'southeast_asia': { budget: 25, mid: 55, luxury: 120 },
                    'europe': { budget: 60, mid: 140, luxury: 350 },
                    'japan': { budget: 80, mid: 180, luxury: 400 },
                    'india': { budget: 20, mid: 45, luxury: 150 },
                    'south_america': { budget: 35, mid: 75, luxury: 200 }
                };
                
                const base = baseCosts[region] ? baseCosts[region][style] : 100;
                const multiplier = activities === 'high' ? 1.3 : activities === 'medium' ? 1.1 : 1.0;
                return Math.round(base * multiplier);
            }
        };
    }
    
    analyzeQuery(message) {
        const msg = message.toLowerCase();
        
        // Destination analysis
        let destination = null;
        if (msg.includes('japan')) destination = 'japan';
        else if (msg.includes('europe')) destination = 'europe';
        else if (msg.includes('thailand') || msg.includes('vietnam') || msg.includes('cambodia') || msg.includes('southeast asia')) destination = 'southeast_asia';
        else if (msg.includes('india')) destination = 'india';
        
        // Season analysis
        let season = null;
        if (msg.includes('december') || msg.includes('winter')) season = 'winter';
        else if (msg.includes('spring') || msg.includes('march') || msg.includes('april') || msg.includes('may')) season = 'spring';
        else if (msg.includes('summer') || msg.includes('june') || msg.includes('july') || msg.includes('august')) season = 'summer';
        else if (msg.includes('fall') || msg.includes('autumn') || msg.includes('september') || msg.includes('october') || msg.includes('november')) season = 'fall';
        
        // Query type analysis
        let queryType = 'general';
        if (msg.includes('budget') || msg.includes('cost') || msg.includes('money') || msg.includes('price')) queryType = 'budget';
        else if (msg.includes('safety') || msg.includes('safe') || msg.includes('danger') || msg.includes('security')) queryType = 'safety';
        else if (msg.includes('solo female') || msg.includes('woman travel')) queryType = 'solo_female_safety';
        else if (msg.includes('plan') || msg.includes('itinerary') || msg.includes('trip')) queryType = 'planning';
        else if (msg.includes('best time') || msg.includes('when to visit')) queryType = 'timing';
        else if (msg.includes('problem') || msg.includes('issue') || msg.includes('help') || msg.includes('emergency')) queryType = 'problem_solving';
        else if (msg.includes('flight cancel') || msg.includes('booking') || msg.includes('lost') || msg.includes('missed')) queryType = 'travel_emergency';
        
        return { destination, season, queryType, originalMessage: message };
    }
    
    generateResponse(analysis) {
        const { destination, season, queryType, originalMessage } = analysis;
        
        try {
            if (queryType === 'problem_solving' || queryType === 'travel_emergency') {
                return this.generateProblemSolvingResponse(originalMessage, queryType);
            } else if (queryType === 'budget' && destination) {
                return this.generateBudgetResponse(destination, originalMessage);
            } else if (queryType === 'safety' || queryType === 'solo_female_safety') {
                return this.generateSafetyResponse(destination, queryType);
            } else if (destination === 'japan' && season) {
                return this.destinations.japan.seasons[season] || this.generateGeneralDestinationResponse(destination);
            } else if (destination) {
                return this.generateGeneralDestinationResponse(destination);
            } else {
                return this.generateGeneralTravelResponse(originalMessage);
            }
        } catch (error) {
            return this.generateFallbackResponse();
        }
    }
    
    generateBudgetResponse(destination, message) {
        if (destination === 'southeast_asia') {
            if (message.includes('backpack')) {
                return "💰 **Southeast Asia Backpacking Budget (Thailand, Vietnam, Cambodia):**\n\n**Daily Costs:**\n• Budget hostels: $8-15/night\n• Street food & local meals: $3-8/day\n• Local transport: $2-5/day\n• Activities & attractions: $5-15/day\n\n**Total: $20-35/day per person**\n\n**2-week trip total: $800-1,500**\n\nIncludes: accommodation, food, transport, activities, and some shopping. Thailand is slightly more expensive, Cambodia is the cheapest. Vietnam offers the best value for food!";
            }
            return this.destinations.southeast_asia.overall;
        } else if (destination === 'europe') {
            return this.destinations.europe.budget.backpacking;
        } else if (destination === 'japan') {
            return "💰 **Japan Budget Planning:**\n\n**Daily Costs:**\n• Budget: $80-120/day (hostels, convenience store meals, free attractions)\n• Mid-range: $150-250/day (business hotels, restaurant meals, paid attractions)\n• Luxury: $300-500+/day (top hotels, fine dining, premium experiences)\n\n**Money-saving tips:**\n• JR Pass for train travel\n• Convenience store meals\n• Free temple visits\n• Happy hour deals\n• Capsule hotels for unique experience";
        }
        return "Budget planning varies greatly by destination and travel style. Share more details about where you're going and your preferred comfort level for personalized advice!";
    }
    
    generateSafetyResponse(destination, type) {
        if (type === 'solo_female_safety') {
            if (destination === 'india') {
                return "🛡️ **Solo Female Travel in India - Safety Guide:**\n\n**Preparation:**\n• Research destinations thoroughly\n• Book reputable accommodations\n• Connect with female travel groups\n• Consider guided tours initially\n\n**Safety practices:**\n• Dress conservatively, especially in religious sites\n• Use pre-paid taxis or ride-sharing apps\n• Stay in tourist areas, especially at night\n• Trust your instincts and be assertive\n\n**Recommended destinations for beginners:**\n• Goa (relaxed, Western-friendly)\n• Kerala (progressive, beautiful)\n• Rajasthan golden triangle (well-touristed)\n\nMany women travel India solo successfully - preparation and awareness are key!";
            }
            return this.safetyInfo.solo_female.general;
        }
        return this.safetyInfo.general.travel_advisories;
    }
    
    generateGeneralDestinationResponse(destination) {
        const responses = {
            japan: "🗾 **Japan Travel Overview:**\n\nJapan offers incredible diversity from bustling Tokyo to serene Kyoto temples, snow-capped mountains to tropical Okinawa beaches. Known for exceptional hospitality, world-class cuisine, and seamless blend of traditional and modern culture.\n\n**Best experiences:**\n• Cultural immersion in Kyoto\n• Tokyo's urban energy\n• Natural beauty in Japanese Alps\n• Unique traditions like onsen and tea ceremony\n\n**Travel tips:**\n• Get JR Pass for train travel\n• Learn basic Japanese phrases\n• Carry cash (many places don't accept cards)\n• Remove shoes when entering homes/temples",
            
            europe: "🏰 **Europe Travel Overview:**\n\nEurope offers incredible diversity in a compact area - from Mediterranean beaches to Nordic fjords, ancient history to cutting-edge culture. Excellent transport connections make multi-country trips easy.\n\n**Popular routes:**\n• Western Europe classic: London-Paris-Amsterdam-Germany\n• Mediterranean: Spain-France-Italy-Greece\n• Eastern Europe: Prague-Vienna-Budapest-Krakow\n\n**Travel tips:**\n• Eurail Pass for train travel\n• Book accommodations early in summer\n• Each country has unique culture and customs\n• Mix big cities with smaller towns for authentic experience",
            
            southeast_asia: "🏝️ **Southeast Asia Travel Overview:**\n\nSoutheast Asia offers incredible value, diverse cultures, amazing food, and stunning natural beauty. Perfect for first-time backpackers and experienced travelers alike.\n\n**Highlights:**\n• Thailand: temples, beaches, street food\n• Vietnam: landscapes, history, incredible cuisine\n• Cambodia: Angkor Wat, rich history\n• Indonesia: islands, volcanoes, culture\n\n**Best time:** November-March (dry season)\n**Budget:** Very affordable, great value for money\n**Culture:** Friendly people, rich traditions, diverse religions"
        };
        
        return responses[destination] || "I'd love to help you plan your trip! Could you tell me more about what specific aspects of travel you're interested in?";
    }
    
    generateGeneralTravelResponse(message) {
        const msg = message.toLowerCase();
        
        if (msg.includes('eco') || msg.includes('sustainable')) {
            return "🌱 **Sustainable Travel Trends 2025:**\n\n**Popular eco-destinations:**\n• Costa Rica: biodiversity and conservation\n• New Zealand: natural beauty and eco-tourism\n• Norway: sustainable practices and stunning nature\n• Bhutan: carbon-negative country\n\n**Sustainable practices:**\n• Choose eco-certified accommodations\n• Support local communities\n• Use public transport or walk/bike\n• Respect wildlife and natural habitats\n• Pack light to reduce carbon footprint\n\n**Growing trends:**\n• Slow travel (longer stays, deeper connections)\n• Voluntourism with verified impact\n• Local food and cultural experiences\n• Carbon offset programs";
        }
        
        if (msg.includes('trend') || msg.includes('popular')) {
            return "🌟 **Top Travel Trends 2025:**\n\n**Destinations on the rise:**\n• Central Asia (Kazakhstan, Uzbekistan)\n• Albania and North Macedonia\n• Colombia and Ecuador\n• Rwanda and Tanzania\n\n**Travel styles:**\n• Digital nomad destinations\n• Wellness and retreat travel\n• Adventure and active tourism\n• Cultural immersion experiences\n\n**Technology trends:**\n• AI-powered trip planning\n• Contactless experiences\n• VR destination previews\n• Smart luggage and travel tech";
        }
        
        return "✈️ **Welcome to your AI Travel Assistant!**\n\nI'm here to help with all your travel needs:\n\n🗺️ **Destination recommendations** and insights\n💰 **Budget planning** and cost breakdowns\n🛡️ **Safety tips** and travel advisories\n📅 **Trip planning** and itineraries\n🌍 **Cultural insights** and local tips\n\nWhat would you like to know about your next adventure?";
    }
    
    generateProblemSolvingResponse(message, type) {
        const msg = message.toLowerCase();
        
        // Flight-related problems
        if (msg.includes('flight') && (msg.includes('cancel') || msg.includes('delay'))) {
            return `✈️ **Flight Cancellation/Delay Solutions:**

**Immediate Actions:**
1. **Contact airline directly** - Call customer service or use their app
2. **Check your rights** - EU261 in Europe, DOT rules in US for compensation
3. **Document everything** - Screenshots, photos, keep all receipts

**Rebooking Options:**
• **Same airline**: Ask for next available flight at no extra cost
• **Partner airlines**: Request rebooking on partner carriers
• **Alternative routes**: Consider nearby airports or connecting flights

**Compensation Claims:**
• **EU flights**: €250-600 compensation for delays 3+ hours
• **US flights**: No compensation but airline should provide meals/hotel
• **Travel insurance**: File claim for additional expenses

**Immediate Needs:**
• **Hotel vouchers** if overnight stay required
• **Meal vouchers** for long delays
• **Ground transportation** to alternate airports

Need specific help with your airline or situation?`;
        }
        
        // Hotel/booking problems
        if (msg.includes('hotel') || msg.includes('booking')) {
            return `🏨 **Hotel/Booking Problem Solutions:**

**Overbooking Issues:**
1. **Ask for upgrade** - Hotels often offer better rooms as compensation
2. **Request alternative** - Demand comparable or better accommodation
3. **Get everything in writing** - Confirmation numbers, agreements

**Booking Problems:**
• **Payment issues**: Contact bank and booking platform simultaneously
• **Wrong dates**: Most platforms allow free changes within 24-48 hours
• **Cancellation**: Check policy - many offer free cancellation

**Immediate Solutions:**
• **Direct hotel contact** - Sometimes better deals than booking sites
• **Walk-in rates** - Hotels often have last-minute availability
• **Alternative platforms** - Try multiple booking sites

**Compensation:**
• **Document expenses** - Additional costs due to hotel errors
• **Request vouchers** - For meals, transportation, or future stays
• **Review platforms** - Share experience to help other travelers

What specific booking issue are you facing?`;
        }
        
        // Lost/navigation problems
        if (msg.includes('lost') || msg.includes('navigation') || msg.includes('direction')) {
            return `🗺️ **Navigation & Getting Lost Solutions:**

**Immediate Actions:**
1. **Stay calm** - You're not the first traveler to get lost!
2. **Find landmarks** - Look for recognizable buildings, signs, or features
3. **Use offline maps** - Google Maps, Maps.me work without internet

**Getting Help:**
• **Ask locals** - Most people are happy to help tourists
• **Tourist information** - Look for 'i' signs or visitor centers
• **Police/security** - Always available and usually speak English

**Technology Solutions:**
• **Download offline maps** - Before traveling to avoid data charges
• **Share location** - With family/friends for safety
• **Translation apps** - Google Translate for language barriers

**Prevention Tips:**
• **Screenshot key locations** - Hotel, restaurants, attractions
• **Carry hotel card** - With address in local language
• **Note transportation** - Station names, bus numbers

**Emergency Contacts:**
• Your hotel's phone number
• Local emergency services
• Your embassy/consulate

Where are you currently lost, and what landmarks can you see?`;
        }
        
        // Budget/money emergencies
        if (msg.includes('budget') && (msg.includes('emergency') || msg.includes('problem') || msg.includes('out of money'))) {
            return `💰 **Budget Emergency Solutions:**

**Immediate Money Access:**
1. **Emergency funds** - Family wire transfer via Western Union/MoneyGram
2. **Credit card cash advance** - Higher fees but immediate access
3. **Bank apps** - Some allow international transfers instantly

**Cost-Cutting Strategies:**
• **Free accommodations** - Couchsurfing, hostels, Warmshowers (cyclists)
• **Free food** - Happy hours, hotel breakfasts, food apps with deals
• **Free activities** - Walking tours, museums with free days, parks

**Emergency Assistance:**
• **Embassy services** - Can help contact family, emergency loans
• **Travel insurance** - Emergency assistance hotlines
• **Local charities** - Some cities have traveler assistance programs

**Income Generation:**
• **Sell items** - Non-essential electronics, clothes
• **Odd jobs** - Check local laws for temporary work
• **Return/exchange** - Unused items, tours, activities

**Communication:**
• **Free WiFi** - Libraries, cafes, tourist centers for emergency contact
• **WhatsApp/Skype** - Free international calling

What's your current situation and location? I can provide more specific help.`;
        }
        
        // General problems
        return `🛠️ **Travel Problem Solver Activated!**

I'm here to help solve your travel challenges. Common issues I handle:

**✈️ Flight Issues:** Cancellations, delays, rebooking, compensation claims
**🏨 Accommodation:** Overbooking, booking errors, payment problems
**💰 Budget Emergencies:** Running out of money, unexpected costs
**🗺️ Navigation:** Getting lost, direction finding, transportation
**📱 Technology:** App issues, connectivity, digital problems
**🚗 Transportation:** Missed connections, alternative routes
**📋 Documentation:** Passport, visa, permit issues
**🌍 Cultural:** Language barriers, local customs, etiquette

**For the best help, please describe:**
• What specific problem you're facing
• Your current location
• Any immediate concerns or deadlines
• What you've already tried

**Example:** "My flight from Delhi to Mumbai got cancelled and I have a meeting tomorrow morning. The airline is offering a flight tomorrow evening but that's too late."

What travel problem can I help you solve right now?`;
    }
    
    generateFallbackResponse() {
        return "I'm here to help with your travel planning! Feel free to ask about destinations, budgets, safety, or any other travel-related questions. What would you like to know?";
    }
}

const intelligentAssistant = new IntelligentTravelAssistant();

// Chat endpoint with intelligent fallback
app.post('/chat', async (req, res) => {
    try {
        console.log('📝 Received travel query:', req.body?.message?.substring(0, 100) + '...');
        
        if (!req.body || typeof req.body.message !== 'string') {
            return res.status(400).json({
                error: 'Invalid request format',
                message: 'Request body must contain a "message" field',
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
        
        let response;
        let responseType = 'intelligent_fallback';
        
        // Try Google AI first if working
        if (isAPIWorking && genAI) {
            try {
                console.log('🤖 Using Google Gemini AI...');
                const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
                const systemPrompt = `You are TravelEase AI, an expert travel assistant. Provide helpful, specific travel advice for: ${userMessage}`;
                
                const result = await model.generateContent(systemPrompt);
                response = result.response.text();
                responseType = 'google_gemini';
                console.log('✅ Google AI response generated');
            } catch (error) {
                console.log('⚠️  Google AI failed, using intelligent fallback');
                isAPIWorking = false; // Disable for future requests
            }
        }
        
        // Use intelligent fallback if Google AI not working
        if (!response) {
            console.log('🧠 Using intelligent travel assistant...');
            const analysis = intelligentAssistant.analyzeQuery(userMessage);
            response = intelligentAssistant.generateResponse(analysis);
            console.log('✅ Intelligent response generated');
        }
        
        // Simulate processing time for realism
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
        
        res.json({
            success: true,
            message: response,
            timestamp: new Date().toISOString(),
            model: responseType === 'google_gemini' ? 'gemini-1.5-flash' : 'intelligent_travel_assistant',
            response_type: responseType,
            api_status: isAPIWorking ? 'connected' : 'fallback_mode'
        });
        
    } catch (error) {
        console.error('❌ Chat endpoint error:', error);
        res.status(500).json({
            error: 'Processing Error',
            message: 'Failed to generate response. Please try again.',
            success: false
        });
    }
});

// Health endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: '2.1.0',
        ai_status: isAPIWorking ? 'google_gemini' : 'intelligent_fallback',
        mode: isAPIWorking ? 'real_time_ai' : 'enhanced_intelligent_responses'
    });
});

// API status endpoint  
app.get('/api/status', (req, res) => {
    res.json({
        status: 'operational',
        api_connected: isAPIWorking,
        fallback_active: !isAPIWorking,
        timestamp: new Date().toISOString(),
        mode: isAPIWorking ? 'google_gemini' : 'intelligent_assistant'
    });
});

// Start server
app.listen(PORT, () => {
    console.log('\n🤖 Enhanced AI Travel Assistant Server');
    console.log('=====================================');
    console.log(`🌐 Server running on http://localhost:${PORT}`);
    console.log(`💬 Chat endpoint: http://localhost:${PORT}/chat`);
    console.log('=====================================');
    
    // Test API key on startup
    testAPIKey().then(() => {
        if (isAPIWorking) {
            console.log('\n✅ Google Gemini AI is active - providing real-time responses!');
        } else {
            console.log('\n🧠 Using Enhanced Intelligent Assistant mode');
            console.log('💡 Provides sophisticated travel responses while API key is configured');
            console.log('\n🔧 To enable Google AI:');
            console.log('1. Verify your API key is correct and active');
            console.log('2. Check that Generative AI API is enabled in Google Cloud');
            console.log('3. Ensure billing is set up (if required)');
        }
        console.log('\n🚀 Your AI travel assistant is ready!');
    });
});

process.on('SIGTERM', () => {
    console.log('\n🔄 Shutting down gracefully');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('\n🔄 Shutting down gracefully');
    process.exit(0);
});