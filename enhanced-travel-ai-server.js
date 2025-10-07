// Enhanced TravelEase AI Server with Comprehensive Travel Guidance
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = 3003;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Google AI with API key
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

// Enhanced Travel System Prompt
const TRAVEL_SYSTEM_PROMPT = `You are TravelEase AI, India's most comprehensive travel planning assistant. You provide detailed, practical, and culturally-aware travel guidance.

EXPERTISE AREAS:
1. DESTINATION PLANNING: Detailed itineraries, best times to visit, local attractions
2. BUDGET OPTIMIZATION: Realistic cost breakdowns, money-saving strategies
3. SAFETY & SECURITY: Current safety conditions, travel advisories, precautions
4. CULTURAL GUIDANCE: Local customs, etiquette, festivals, food recommendations  
5. PRACTICAL LOGISTICS: Transportation, accommodation, documentation, packing
6. EMERGENCY ASSISTANCE: Problem-solving for travel disruptions

RESPONSE GUIDELINES:
- Always provide actionable, step-by-step advice
- Include specific costs in Indian Rupees when relevant
- Mention current seasonal factors and timing
- Address safety concerns proactively
- Suggest both budget and premium options
- Include local insider tips and cultural context
- Use clear formatting with headers and bullet points
- Always ask follow-up questions to provide more targeted help

For travel problems, provide immediate solutions and preventive advice.
For planning queries, ask about preferences, budget, travel style, and group size.`;

// Comprehensive India Travel Database
const INDIA_TRAVEL_DATA = {
    destinations: {
        kashmir: {
            seasons: {
                winter: "December-February: Snow, skiing, frozen lakes. Temperature: -2°C to 8°C",
                summer: "April-June: Pleasant weather, gardens bloom. Temperature: 15°C to 30°C",
                monsoon: "July-September: Heavy rains, landslides possible"
            },
            safety: "Generally safe with military presence. Check current situation. Avoid isolated areas.",
            budget: { budget: "₹2000-3000/day", mid: "₹4000-6000/day", luxury: "₹8000+/day" },
            highlights: ["Dal Lake houseboats", "Gulmarg skiing", "Pahalgam meadows", "Sonamarg glaciers"]
        },
        goa: {
            seasons: {
                peak: "November-February: Perfect weather, highest prices",
                shoulder: "March-May: Hot but fewer crowds, good deals",
                monsoon: "June-September: Heavy rains, many places closed"
            },
            budget: { budget: "₹1500-2500/day", mid: "₹3000-5000/day", luxury: "₹7000+/day" },
            highlights: ["North Goa beaches", "South Goa tranquility", "Portuguese architecture", "Spice plantations"]
        },
        rajasthan: {
            seasons: {
                winter: "October-March: Perfect weather for sightseeing",
                summer: "April-June: Extremely hot, avoid desert areas"
            },
            budget: { budget: "₹2000-3500/day", mid: "₹4000-7000/day", luxury: "₹10000+/day" },
            highlights: ["Jaipur palaces", "Udaipur lakes", "Jaisalmer desert", "Jodhpur blue city"]
        }
    },
    
    emergencyContacts: {
        national: { police: "100", fire: "101", ambulance: "108", tourist: "1363" },
        women: "181",
        disasters: "104",
        railway: "139"
    },
    
    travelTips: {
        safety: [
            "Always carry copies of important documents",
            "Share your itinerary with family/friends",
            "Use official transportation services",
            "Keep emergency cash in multiple locations",
            "Research local customs and dress codes"
        ],
        budgetSaving: [
            "Book trains/flights in advance",
            "Travel during shoulder seasons",
            "Eat at local dhabas and restaurants",
            "Use public transportation",
            "Stay in hostels or budget hotels",
            "Look for package deals"
        ]
    }
};

// Chat endpoint with enhanced AI responses
app.post('/chat', async (req, res) => {
    try {
        const { message } = req.body;
        
        if (!message || message.trim() === '') {
            return res.status(400).json({ 
                error: 'Message is required',
                response: 'Please provide a message to get started with your travel planning!'
            });
        }

        console.log('📥 Received message:', message);

        // Enhanced prompt with travel context and user query
        const enhancedPrompt = `${TRAVEL_SYSTEM_PROMPT}

CURRENT USER QUERY: "${message}"

Please provide a comprehensive, detailed response that addresses the user's specific needs. Include practical information, costs, timing, safety considerations, and ask relevant follow-up questions to provide even better assistance.

RESPONSE:`;

        if (model) {
            try {
                // Generate response using Gemini
                const result = await model.generateContent(enhancedPrompt);
                const response = result.response;
                const text = response.text();
                
                console.log('✅ Generated enhanced AI response');
                
                res.json({ 
                    response: text,
                    status: 'success',
                    source: 'google-gemini',
                    timestamp: new Date().toISOString()
                });
                
            } catch (apiError) {
                console.warn('⚠️ Gemini API error:', apiError.message);
                
                // Enhanced fallback response
                const fallbackResponse = generateEnhancedFallback(message);
                
                res.json({ 
                    response: fallbackResponse,
                    status: 'fallback',
                    source: 'enhanced-intelligent-fallback',
                    timestamp: new Date().toISOString()
                });
            }
        } else {
            // No model available, use enhanced fallback
            const fallbackResponse = generateEnhancedFallback(message);
            
            res.json({ 
                response: fallbackResponse,
                status: 'fallback',
                source: 'enhanced-intelligent-fallback',
                timestamp: new Date().toISOString()
            });
        }

    } catch (error) {
        console.error('❌ Server error:', error);
        
        res.status(500).json({ 
            error: 'Internal server error',
            response: 'I apologize for the technical difficulties. Our travel experts are working to resolve this. Please try again in a moment, or contact our support team if the issue persists.',
            status: 'error',
            timestamp: new Date().toISOString()
        });
    }
});

// Enhanced intelligent fallback with comprehensive travel guidance
function generateEnhancedFallback(message) {
    const msg = message.toLowerCase();
    
    // Kashmir-specific queries
    if (msg.includes('kashmir')) {
        if (msg.includes('winter') || msg.includes('snow')) {
            return `🏔️ **Kashmir Winter Travel Guide (December-February)**

**❄️ WEATHER CONDITIONS:**
• Temperature: -2°C to 8°C (can drop to -15°C at night)
• Heavy snowfall expected, especially in Gulmarg
• Frozen Dal Lake and snow-covered landscapes
• Limited daylight hours (7 AM to 6 PM)

**🎿 WINTER ACTIVITIES:**
• **Gulmarg:** World-class skiing, gondola rides (₹740-1950)
• **Srinagar:** Shikara rides on frozen Dal Lake
• **Pahalgam:** Snow trekking, sledging
• **Sonamarg:** Frozen waterfalls, ice climbing

**🎒 ESSENTIAL PACKING LIST:**
• Heavy winter jacket (-15°C rated)
• Thermal underwear (2-3 sets)
• Waterproof boots with good grip
• Wool socks, gloves, warm caps
• Sunglasses (snow glare)
• Power bank (cold drains batteries)
• Hand/foot warmers

**🛡️ SAFETY & PRECAUTIONS:**
• Check military situation updates
• Travel with registered tour operators
• Carry oxygen tablets for high altitude
• Keep emergency contacts handy
• Inform hotel of daily plans

**💰 BUDGET ESTIMATE (Per Person/Day):**
• Budget: ₹3,000-4,500 (includes warm stay)
• Mid-range: ₹5,000-8,000
• Luxury: ₹10,000-15,000

**📞 EMERGENCY CONTACTS:**
• Kashmir Police: 0194-2452208
• Tourist Helpline: 1363
• Medical Emergency: 108

**❓ FOLLOW-UP QUESTIONS:**
• How many days are you planning?
• What's your budget range?
• Are you interested in skiing or general sightseeing?
• Do you have any medical conditions I should consider?`;
        }

        return `🏔️ **Kashmir Travel Planning**

**🌟 BEST TIMES TO VISIT:**
• **Spring (March-May):** Blooming gardens, pleasant weather
• **Summer (June-August):** Peak season, perfect temperatures
• **Autumn (September-November):** Golden landscapes, clear skies
• **Winter (December-February):** Snow activities, frozen beauty

**📍 MUST-VISIT PLACES:**
• **Srinagar:** Dal Lake, Mughal Gardens
• **Gulmarg:** Skiing, Gondola rides
• **Pahalgam:** Betaab Valley, river rafting
• **Sonamarg:** Thajiwas Glacier, trekking

**🛡️ CURRENT SAFETY STATUS:**
• Generally safe with heavy security presence
• Check latest travel advisories
• Travel with registered tour operators
• Avoid isolated areas and evening travel

Which season are you planning to visit? I can provide detailed seasonal guidance.`;
    }
    
    // Flight cancellation/delays
    if (msg.includes('flight') && (msg.includes('cancel') || msg.includes('delay'))) {
        return `✈️ **FLIGHT CANCELLATION/DELAY - IMMEDIATE ACTION PLAN**

**🚨 STEP 1: IMMEDIATE ACTIONS (First 30 minutes)**
1. **Document Everything:** Screenshot cancellation notice, take photos
2. **Contact Airline:** Call customer service immediately (save wait time)
3. **Know Your Rights:** Check airline's compensation policy
4. **Stay Calm:** Agents respond better to polite, firm customers

**💰 COMPENSATION RIGHTS IN INDIA:**
• **Domestic Flights:**
  - Delay 2-4 hours: ₹5,000 compensation
  - Delay 4+ hours: ₹10,000 compensation
  - Cancellation: Full refund + ₹5,000-10,000
• **International Flights:**
  - EU destinations: €250-600 for 3+ hour delays
  - US flights: Meal vouchers, accommodation

**🔄 REBOOKING STRATEGIES:**
1. **Ask for Partner Airlines:** Get booked on competitor flights
2. **Alternative Airports:** Check nearby airports
3. **Flexible Dates:** ±1-2 days for better options
4. **Route Changes:** Consider connecting flights
5. **Class Upgrades:** Ask for free upgrades as compensation

**🏨 ACCOMMODATION & MEALS:**
• Delay 4+ hours: Airline must provide meals
• Overnight delay: Hotel accommodation required
• Keep ALL receipts for reimbursement
• Reasonable expenses covered (meals, transport, communication)

**📞 USEFUL CONTACTS:**
• **Air India:** 1860-233-1407
• **IndiGo:** 0124-617-8888  
• **SpiceJet:** 0987-180-3333
• **DGCA Complaints:** https://www.dgca.gov.in

**📝 CLAIM PROCESS:**
1. File complaint within 30 days
2. Submit all documentation
3. Follow up weekly
4. Use social media for urgent issues

**❓ NEED SPECIFIC HELP?**
• Which airline and route?
• Domestic or international flight?
• How many passengers affected?
• What compensation have they offered so far?`;
    }
    
    // Budget planning queries
    if (msg.includes('budget') || msg.includes('cost') || msg.includes('money') || msg.includes('cheap')) {
        return `💰 **COMPREHENSIVE INDIA BUDGET TRAVEL GUIDE**

**🏆 TOP BUDGET DESTINATIONS:**

**🏔️ HIMACHAL PRADESH**
• Daily Budget: ₹1,500-2,500
• Highlights: Manali, Kasol, Dharamshala
• Best Time: March-June, Sept-Nov
• Pro Tip: Stay in Kasol for ₹500-800/night

**🏖️ GOA (OFF-SEASON)**
• Daily Budget: ₹2,000-3,000 (Apr-Sept)
• Peak Season: ₹4,000-6,000 (Nov-Feb)
• Highlights: South Goa beaches, spice tours
• Pro Tip: Book monsoon packages for 50% savings

**🏰 RAJASTHAN**
• Daily Budget: ₹2,500-4,000
• Highlights: Jaipur, Udaipur, Pushkar
• Best Time: Oct-March
• Pro Tip: Use RSRTC buses for cheap transport

**⛰️ UTTARAKHAND**
• Daily Budget: ₹1,800-2,800
• Highlights: Rishikesh, Nainital, Mussoorie
• Best Time: Apr-June, Sept-Nov
• Pro Tip: Book Dharamshala packages

**💡 MONEY-SAVING STRATEGIES:**

**🚌 TRANSPORTATION (30-40% of budget):**
• Train: Book Sleeper class 2-3 months ahead
• Bus: Use state transport (₹1-2 per km)
• Flight: Tuesday departures, book 2 months ahead
• Local: Auto/Uber over taxis

**🏨 ACCOMMODATION (30-40% of budget):**
• Hostels: ₹500-1,200/night
• Budget Hotels: ₹800-2,000/night
• Homestays: ₹1,000-2,500/night
• Dorms: ₹300-800/night

**🍛 FOOD (15-25% of budget):**
• Local Dhabas: ₹80-150/meal
• Street Food: ₹20-50/snack
• Mid-range Restaurants: ₹200-400/meal
• Cook Yourself: Save 60% costs

**🎯 ACTIVITIES (10-20% of budget):**
• Government museums: ₹20-50
• Private attractions: ₹200-500
• Adventure sports: ₹500-2,000
• Free activities: Temples, markets, nature walks

**📊 DAILY BUDGET BREAKDOWN:**
• **Backpacker:** ₹1,500-2,500
  - Stay: ₹500-800
  - Food: ₹300-500
  - Transport: ₹200-400
  - Activities: ₹200-400

• **Mid-Budget:** ₹3,000-5,000
  - Stay: ₹1,200-2,000
  - Food: ₹600-1,000  
  - Transport: ₹400-800
  - Activities: ₹500-1,000

**🔥 PRO MONEY-SAVING TIPS:**
• Travel during shoulder seasons (save 30-50%)
• Book accommodations directly (no commission)
• Use local SIM cards for data
• Negotiate at markets (start at 30% of quoted price)
• Join travel groups to split costs
• Use IRCTC for train bookings
• Download offline maps to save data costs

**❓ GET PERSONALIZED BUDGET:**
• Where do you want to go?
• How many days?
• Solo, couple, or group travel?
• What's your comfort level preference?`;
    }
    
    // Safety concerns
    if (msg.includes('safe') || msg.includes('safety') || msg.includes('danger') || msg.includes('secure')) {
        if (msg.includes('woman') || msg.includes('female') || msg.includes('girl') || msg.includes('solo female')) {
            return `👩‍🦱 **COMPREHENSIVE SOLO FEMALE TRAVEL SAFETY GUIDE FOR INDIA**

**🛡️ PRE-TRAVEL PREPARATION:**
• Share detailed itinerary with family/friends
• Research local customs and dress codes
• Get comprehensive travel insurance
• Download offline maps and translation apps
• Keep emergency contacts in local language

**📱 ESSENTIAL APPS:**
• **Safety:** Himmat Plus, bSafe, Shake2Safety
• **Transport:** Ola/Uber, IRCTC Connect
• **Emergency:** SOS, What3Words
• **Communication:** Google Translate, WhatsApp

**🏨 ACCOMMODATION SAFETY:**
• Choose women-only hostels or well-reviewed hotels
• Stay in central, well-lit areas
• Check door locks and window security
• Don't share room details with strangers
• Trust your instincts about places and people

**🚌 TRANSPORTATION SAFETY:**
• **Trains:** Book ladies compartments (available in most trains)
• **Flights:** Safest option for long distances
• **Buses:** Choose reputable operators, sit near driver
• **Taxis:** Use app-based cabs, share trip details
• **Auto-rickshaws:** Negotiate fare beforehand, avoid late hours

**👗 CULTURAL CONSIDERATIONS:**
• **North India:** Conservative dress, cover shoulders/knees
• **South India:** Generally more conservative
• **Goa/Western areas:** More relaxed, but respect local customs
• **Religious sites:** Cover head, remove shoes
• **Beaches:** Bikinis ok at tourist beaches, one-piece safer elsewhere

**🏆 SAFEST DESTINATIONS FOR SOLO FEMALES:**
• **Kerala:** "God's Own Country" - very female-friendly
• **Himachal Pradesh:** Mountain culture, respectful locals
• **Rajasthan:** Tourist-friendly, good infrastructure
• **Goa:** International crowd, safer for Western clothing
• **Karnataka:** Bangalore, Mysore - educated, cosmopolitan

**⚠️ AREAS REQUIRING EXTRA CAUTION:**
• Delhi (especially Old Delhi areas)
• Some parts of Uttar Pradesh
• Remote areas without tourist infrastructure
• Isolated beaches or trekking routes

**🚨 EMERGENCY CONTACTS:**
• **Women's Helpline:** 181 (24/7, multilingual)
• **Police:** 100
• **Tourist Helpline:** 1363
• **Railway Helpline:** 139

**💡 STREET SMART TIPS:**
• Trust your gut feelings always
• Avoid showing expensive items
• Don't accept food/drinks from strangers
• Stay connected - regular check-ins
• Learn basic Hindi phrases for help
• Carry a whistle or personal alarm

**🤝 CONNECT WITH OTHER TRAVELERS:**
• Join Facebook groups: "Solo Female Travelers India"
• Use apps like Tourlina to meet other female travelers
• Stay in social hostels to meet like-minded people

**❓ SPECIFIC CONCERNS?**
• Which destination are you considering?
• What type of travel (city, mountains, beaches)?
• What's your experience level with solo travel?
• Any specific safety concerns I can address?`;
        }

        return `🛡️ **COMPREHENSIVE INDIA TRAVEL SAFETY GUIDE**

**📋 PRE-TRAVEL SAFETY CHECKLIST:**
• Get comprehensive travel insurance
• Register with embassy if long-term travel
• Research current political/social situation
• Check weather and natural disaster risks
• Vaccination requirements (hepatitis, typhoid, etc.)

**📱 ESSENTIAL SAFETY APPS:**
• **Emergency:** 112 India (universal emergency)
• **Safety:** Himmat Plus, bSafe
• **Navigation:** Google Maps offline, What3Words
• **Translation:** Google Translate with camera
• **Weather:** IMD Weather, Skymet

**🏥 HEALTH & MEDICAL SAFETY:**
• Drink only bottled/filtered water
• Eat at busy, clean restaurants
• Carry basic first aid kit
• Know nearest hospitals
• Have health insurance with India coverage

**🚌 TRANSPORTATION SAFETY:**
• Use official prepaid taxis at airports
• Prefer app-based cabs (Ola/Uber)
• Check vehicle condition before riding
• Share trip details with someone
• Keep emergency cash separate

**💰 MONEY & VALUABLES:**
• Use hotel safes for passports/extra cash
• Carry multiple payment methods
• Keep emergency money hidden
• Avoid displaying expensive items
• Use ATMs inside banks/malls

**🏨 ACCOMMODATION SAFETY:**
• Read recent reviews carefully
• Check door locks and windows
• Know fire exit routes
• Don't let strangers into room
• Keep copies of important documents

**📞 EMERGENCY CONTACTS:**
• **Universal Emergency:** 112
• **Police:** 100
• **Fire:** 101
• **Medical:** 108
• **Tourist Helpline:** 1363
• **Women's Helpline:** 181

**🌍 REGION-SPECIFIC SAFETY:**
• **North India:** Be cautious in Delhi, avoid isolated areas
• **Kashmir:** Check security situation, travel with guides
• **Northeast:** Some areas require permits
• **Coastal Areas:** Check weather during monsoon season

**❓ NEED SPECIFIC SAFETY INFO?**
• Which destinations are you considering?
• Solo travel or with companions?
• First time in India or experienced?
• Any specific safety concerns?`;
    }
    
    // Destination recommendations
    if (msg.includes('destination') || msg.includes('place') || msg.includes('where') || msg.includes('visit')) {
        return `🗺️ **ULTIMATE INDIA DESTINATION GUIDE**

**🏖️ BEACH DESTINATIONS:**
• **Goa:** International vibe, nightlife, water sports
  - Best Time: Nov-Feb | Budget: ₹2,500-6,000/day
• **Kerala Backwaters:** Houseboats, coconut groves, serene
  - Best Time: Oct-Mar | Budget: ₹3,000-7,000/day
• **Andaman Islands:** Crystal clear waters, diving, pristine
  - Best Time: Oct-May | Budget: ₹4,000-8,000/day

**🏔️ MOUNTAIN ESCAPES:**
• **Kashmir:** "Paradise on Earth," Dal Lake, skiing
  - Best Time: Apr-Oct | Budget: ₹3,500-8,000/day
• **Himachal Pradesh:** Hill stations, adventure sports
  - Best Time: Mar-Jun, Sep-Nov | Budget: ₹2,000-5,000/day
• **Uttarakhand:** Spiritual sites, trekking, yoga retreats
  - Best Time: Apr-Jun, Sep-Nov | Budget: ₹2,500-6,000/day

**🏰 CULTURAL HERITAGE:**
• **Rajasthan:** Palaces, forts, desert culture, camel safaris
  - Best Time: Oct-Mar | Budget: ₹3,000-7,000/day
• **Delhi:** History, monuments, street food, museums
  - Best Time: Oct-Mar | Budget: ₹2,500-6,000/day
• **Hampi:** Ancient ruins, boulder landscapes, UNESCO site
  - Best Time: Oct-Mar | Budget: ₹1,500-3,500/day

**🎯 ADVENTURE DESTINATIONS:**
• **Ladakh:** High-altitude desert, monasteries, road trips
  - Best Time: Jun-Sep | Budget: ₹4,000-9,000/day
• **Rishikesh:** River rafting, bungee jumping, yoga capital
  - Best Time: Sep-Apr | Budget: ₹1,800-4,000/day
• **Manali:** Skiing, paragliding, mountain biking
  - Best Time: May-Jun, Sep-Nov | Budget: ₹2,500-6,000/day

**🌿 OFFBEAT DESTINATIONS:**
• **Meghalaya:** Living root bridges, cleanest state
  - Best Time: Oct-Apr | Budget: ₹2,000-4,000/day
• **Spiti Valley:** Cold desert, ancient monasteries
  - Best Time: May-Oct | Budget: ₹3,000-6,000/day
• **Coorg:** Coffee plantations, waterfalls, hill station
  - Best Time: Oct-Mar | Budget: ₹2,500-5,000/day

**🎨 BY EXPERIENCE TYPE:**

**🍛 FOOD LOVERS:**
• **Delhi:** Street food capital
• **Mumbai:** Vada pav, pav bhaji culture
• **Lucknow:** Mughlai cuisine, kebabs
• **Chennai:** South Indian delicacies

**📸 PHOTOGRAPHY ENTHUSIASTS:**
• **Jaisalmer:** Golden city, desert photography
• **Varanasi:** Spiritual photography, ghats
• **Darjeeling:** Tea gardens, mountain views
• **Rann of Kutch:** White salt desert

**💑 ROMANTIC GETAWAYS:**
• **Udaipur:** City of Lakes, palace hotels
• **Munnar:** Tea plantations, misty hills
• **Alleppey:** Houseboat romance
• **Goa:** Beach sunsets, luxury resorts

**❓ PERSONALIZED RECOMMENDATIONS:**
To give you the PERFECT destination recommendation, tell me:
• What time of year are you traveling?
• What's your budget range?
• Beach, mountains, culture, or adventure?
• Solo, couple, family, or friends?
• First time in India or repeat visitor?`;
    }
    
    // Greetings and general help
    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey') || msg.includes('help')) {
        return `🙏 **Namaste! Welcome to TravelEase AI - Your Complete India Travel Companion**

I'm your AI travel expert with comprehensive knowledge of India's destinations, culture, and practical travel advice.

**🎯 HOW I CAN HELP YOU:**

**🗺️ TRIP PLANNING & DESTINATIONS**
• Detailed itineraries for any duration (1-30+ days)
• Best times to visit specific places
• Hidden gems and offbeat destinations
• Cultural insights and local experiences

**💰 BUDGET OPTIMIZATION**
• Realistic cost breakdowns for any destination
• Money-saving strategies and tips
• Budget vs mid-range vs luxury options
• Seasonal pricing variations

**🛡️ SAFETY & SECURITY**
• Current safety conditions by region
• Solo female travel guidance
• Emergency contacts and procedures
• Health and medical advice

**🚌 PRACTICAL LOGISTICS**
• Transportation options and booking tips
• Accommodation recommendations
• Visa and documentation requirements
• Packing lists for different seasons/regions

**🚨 EMERGENCY ASSISTANCE**
• Flight cancellations and delays
• Booking problems and solutions
• Travel insurance claims
• Lost document procedures

**📱 INSTANT EXPERT HELP - Try These:**
• "Plan a 7-day Rajasthan trip for ₹50,000"
• "Is Kashmir safe for families in December?"
• "Best budget destinations for backpackers"
• "My flight to Mumbai got cancelled, help!"
• "Solo female travel safety in Kerala"
• "Cheapest way to travel from Delhi to Goa"

**🌟 POPULAR QUERIES RIGHT NOW:**
• Winter destinations (Dec-Feb planning)
• Budget backpacking routes
• Solo female safety guidance
• Kashmir winter travel
• Goa off-season deals

**❓ What would you like to explore today?**
Just tell me your travel situation, questions, or dreams - I'll provide detailed, practical guidance to make your India journey amazing!`;
    }
    
    // Default comprehensive response
    return `🤖 **TravelEase AI - Let me help you with: "${message}"**

I specialize in comprehensive India travel guidance:

**🎯 IMMEDIATE ASSISTANCE AVAILABLE:**

**🗺️ TRIP PLANNING:**
• "Plan a 5-day Kerala backwater tour"
• "Best Rajasthan route for 10 days"
• "Offbeat destinations in Himachal Pradesh"

**💰 BUDGET GUIDANCE:**
• "Cost of 2-week India trip for couple"
• "Cheapest way to see Golden Triangle"
• "Budget breakdown for Kashmir in winter"

**🛡️ SAFETY & SECURITY:**
• "Is it safe to travel to Northeast India?"
• "Solo female travel tips for Rajasthan"
• "Current situation in Kashmir for tourists"

**🚨 PROBLEM SOLVING:**
• "My train booking got cancelled"
• "Hotel overbooked, need alternatives"
• "Lost passport in India, what to do?"

**📍 DESTINATION SPECIFIC:**
• "Best time to visit Ladakh"
• "Things to do in Goa beyond beaches"
• "Cultural etiquette for temple visits"

**🚌 PRACTICAL LOGISTICS:**
• "Train vs flight for Delhi to Mumbai"
• "Visa requirements for India travel"
• "What to pack for monsoon season"

**💡 GET DETAILED HELP:**
Be specific with your questions like:
• Your destination and travel dates
• Budget range and travel style
• Group size and ages
• Specific concerns or interests

**❓ What specific aspect of India travel can I help you with right now?**`;
}

// Enhanced status endpoints
app.get('/health', (req, res) => {
    res.json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        model: model ? 'gemini-pro' : 'enhanced-fallback-mode',
        uptime: process.uptime(),
        version: '2.0.0'
    });
});

app.get('/api/status', (req, res) => {
    res.json({
        server: 'TravelEase AI Server Enhanced',
        status: 'running',
        model: model ? 'google-gemini-pro' : 'enhanced-intelligent-fallback',
        apiKey: API_KEY ? 'configured' : 'missing',
        port: PORT,
        version: '2.0.0',
        features: [
            'Comprehensive India travel database',
            'Emergency assistance protocols',
            'Cultural guidance system',
            'Budget optimization engine',
            'Safety advisory system'
        ],
        endpoints: {
            chat: '/chat',
            health: '/health',
            status: '/api/status'
        }
    });
});

// Start enhanced server
app.listen(PORT, () => {
    console.log('\n🇮🇳 TravelEase AI Server Enhanced v2.0');
    console.log('==========================================');
    console.log(`🌐 Server running on http://localhost:${PORT}`);
    console.log(`💬 Chat endpoint: http://localhost:${PORT}/chat`);
    console.log('==========================================');
    console.log('🎯 Enhanced Features:');
    console.log('   ✅ Comprehensive India travel database');
    console.log('   ✅ Advanced emergency assistance');
    console.log('   ✅ Cultural guidance system');
    console.log('   ✅ Budget optimization engine');
    console.log('   ✅ Enhanced safety protocols');
    console.log('==========================================');
    
    if (model) {
        console.log('✅ Google Gemini AI: Active & Enhanced');
    } else {
        console.log('⚠️  Enhanced intelligent fallback mode active');
    }
    
    console.log('🚀 Your comprehensive AI travel assistant is ready!');
    console.log('💡 Try: "Plan a Kashmir winter trip" or "My flight got cancelled"');
    console.log('');
});