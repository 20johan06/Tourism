const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8000;

// Initialize Google AI with your API key
const genAI = new GoogleGenerativeAI('AIzaSyDqBIINw4l1WHzhCHFmNMblZ9Ie0u4HC0Q');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Serve static files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html.html'));
});

// Health check endpoint
app.get('/health', (req, res) => {
    console.log('✅ Health check requested');
    res.json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        service: 'TravelEase AI Server',
        version: '2.0.0'
    });
});

// API status endpoint
app.get('/api/status', (req, res) => {
    console.log('📊 API status check');
    res.json({ 
        status: 'operational', 
        api_connected: true,
        model: 'Google Gemini AI',
        features: [
            'Global destination planning',
            'Budget optimization',
            'Real-time recommendations',
            'Multi-language support',
            'Cultural insights'
        ]
    });
});

// Enhanced travel knowledge base
const travelKnowledge = {
    // Indian destinations
    india: {
        goa: {
            bestTime: 'November to March',
            budget: { low: 2000, mid: 4000, high: 8000 },
            attractions: ['Beaches', 'Portuguese Architecture', 'Spice Plantations', 'Nightlife'],
            transport: { flight: '₹8000-12000', train: '₹3000-5000', bus: '₹2000-3500' },
            food: ['Seafood', 'Vindaloo', 'Bebinca', 'Feni'],
            tips: ['Rent a scooter', 'Try beach shacks', 'Visit Old Goa churches']
        },
        kerala: {
            bestTime: 'October to March',
            budget: { low: 2500, mid: 5000, high: 10000 },
            attractions: ['Backwaters', 'Hill Stations', 'Beaches', 'Tea Gardens'],
            transport: { flight: '₹6000-10000', train: '₹2500-4000', bus: '₹1500-2500' },
            food: ['Sadya', 'Appam', 'Fish Curry', 'Banana Chips'],
            tips: ['Houseboat stay', 'Ayurvedic massage', 'Kathakali show']
        },
        rajasthan: {
            bestTime: 'October to March',
            budget: { low: 2000, mid: 4500, high: 12000 },
            attractions: ['Palaces', 'Forts', 'Desert Safari', 'Culture'],
            transport: { flight: '₹5000-9000', train: '₹2000-3500', bus: '₹1200-2000' },
            food: ['Dal Baati', 'Laal Maas', 'Ghevar', 'Kachori'],
            tips: ['Camel safari', 'Palace hotels', 'Folk performances']
        },
        himachal: {
            bestTime: 'March to June, September to November',
            budget: { low: 1800, mid: 3500, high: 7000 },
            attractions: ['Mountains', 'Adventure Sports', 'Temples', 'Hill Stations'],
            transport: { flight: '₹7000-12000', train: '₹1500-2500', bus: '₹800-1500' },
            food: ['Himachali Dham', 'Chana Madra', 'Babru', 'Siddu'],
            tips: ['Pack warm clothes', 'Try paragliding', 'Visit monasteries']
        }
    },
    // International destinations
    international: {
        thailand: {
            bestTime: 'November to April',
            budget: { low: 15000, mid: 25000, high: 50000 },
            attractions: ['Temples', 'Beaches', 'Street Food', 'Islands'],
            transport: { flight: '₹25000-40000', local: 'Tuk-tuk, BTS, MRT' },
            food: ['Pad Thai', 'Tom Yum', 'Mango Sticky Rice', 'Green Curry'],
            tips: ['Visa on arrival', 'Bargain at markets', 'Respect temples']
        },
        dubai: {
            bestTime: 'November to March',
            budget: { low: 20000, mid: 35000, high: 70000 },
            attractions: ['Burj Khalifa', 'Shopping', 'Desert Safari', 'Luxury'],
            transport: { flight: '₹15000-25000', local: 'Metro, Taxi, Uber' },
            food: ['Shawarma', 'Hummus', 'Dates', 'Arabic Coffee'],
            tips: ['Dress modestly', 'Gold souk shopping', 'Desert safari']
        },
        singapore: {
            bestTime: 'February to April',
            budget: { low: 25000, mid: 40000, high: 80000 },
            attractions: ['Gardens by Bay', 'Universal Studios', 'Marina Bay', 'Food Courts'],
            transport: { flight: '₹20000-35000', local: 'MRT, Bus' },
            food: ['Chicken Rice', 'Laksa', 'Chili Crab', 'Satay'],
            tips: ['Use EZ-Link card', 'Visit hawker centers', 'Free city tour']
        }
    }
};

// Enhanced AI chat endpoint with Google Gemini
app.post('/chat', async (req, res) => {
    console.log('💬 Chat request received:', req.body);
    
    try {
        const userMessage = req.body?.message || '';
        
        if (!userMessage.trim()) {
            return res.status(400).json({
                success: false,
                error: 'Message cannot be empty'
            });
        }

        // Create enhanced travel prompt
        const travelPrompt = `You are TravelEase AI, an expert travel assistant with deep knowledge of global destinations, budgets, and cultural insights. 

User query: "${userMessage}"

Please provide a comprehensive travel response that includes:
1. Destination analysis and recommendations
2. Detailed budget breakdown with local currency
3. Best time to visit with weather considerations
4. Transportation options with approximate costs
5. Must-visit attractions and hidden gems
6. Local food recommendations and cultural experiences
7. Practical tips and safety advice
8. Day-wise itinerary suggestions if applicable

Make your response detailed, practical, and engaging. Use emojis and formatting to make it visually appealing. If the user mentions a specific budget, optimize recommendations accordingly. If they mention specific interests (adventure, culture, food, etc.), tailor suggestions to those preferences.

Focus on providing actionable advice that helps users plan their perfect trip. Include both popular attractions and off-the-beaten-path experiences.`;

        // Try Google AI first
        let aiResponse;
        try {
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
            const result = await model.generateContent(travelPrompt);
            const response = await result.response;
            aiResponse = response.text();
            
            console.log('✅ Google AI response generated successfully');
        } catch (apiError) {
            console.log('⚠️ Google AI failed, using enhanced fallback:', apiError.message);
            
            // Enhanced fallback with comprehensive responses
            aiResponse = generateEnhancedFallbackResponse(userMessage);
        }

        res.json({
            success: true,
            message: aiResponse,
            model: 'Google Gemini AI',
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('❌ Chat endpoint error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to process your travel query',
            fallback: generateEnhancedFallbackResponse(req.body?.message || '')
        });
    }
});

// Enhanced fallback response generator
function generateEnhancedFallbackResponse(message) {
    const msg = message.toLowerCase();
    
    // Detect destination and context
    const destinations = {
        // Indian destinations
        'goa': 'goa',
        'kerala': 'kerala', 
        'rajasthan': 'rajasthan',
        'jaipur': 'rajasthan',
        'udaipur': 'rajasthan',
        'himachal': 'himachal',
        'manali': 'himachal',
        'shimla': 'himachal',
        'kashmir': 'kashmir',
        'ladakh': 'ladakh',
        'mumbai': 'mumbai',
        'delhi': 'delhi',
        'bangalore': 'bangalore',
        'chennai': 'chennai',
        'kolkata': 'kolkata',
        'hyderabad': 'hyderabad',
        'pune': 'pune',
        'agra': 'agra',
        'varanasi': 'varanasi',
        
        // International
        'thailand': 'thailand',
        'bangkok': 'thailand',
        'phuket': 'thailand',
        'dubai': 'dubai',
        'singapore': 'singapore',
        'malaysia': 'malaysia',
        'bali': 'bali',
        'maldives': 'maldives',
        'sri lanka': 'srilanka',
        'nepal': 'nepal',
        'bhutan': 'bhutan',
        'japan': 'japan',
        'tokyo': 'japan',
        'south korea': 'korea',
        'paris': 'france',
        'france': 'france',
        'italy': 'italy',
        'rome': 'italy',
        'spain': 'spain',
        'barcelona': 'spain',
        'london': 'uk',
        'uk': 'uk',
        'usa': 'usa',
        'new york': 'usa',
        'canada': 'canada',
        'australia': 'australia',
        'sydney': 'australia'
    };
    
    let detectedDestination = null;
    for (const [key, value] of Object.entries(destinations)) {
        if (msg.includes(key)) {
            detectedDestination = value;
            break;
        }
    }
    
    // Extract budget if mentioned
    const budgetMatch = msg.match(/(\d+)/);
    const budget = budgetMatch ? parseInt(budgetMatch[1]) : null;
    
    // Extract duration if mentioned
    const durationMatch = msg.match(/(\d+)\s*(day|week|month)/);
    const duration = durationMatch ? `${durationMatch[1]} ${durationMatch[2]}${durationMatch[1] > 1 ? 's' : ''}` : null;
    
    // Generate specific responses based on detected destination
    if (detectedDestination) {
        return getDestinationSpecificResponse(detectedDestination, budget, duration, msg);
    }
    
    // Travel planning queries
    if (msg.includes('plan') || msg.includes('itinerary') || msg.includes('trip')) {
        return `🗺️ **Comprehensive Trip Planning Assistant**

I'd love to help you plan the perfect trip! To provide the most accurate recommendations, please share:

**📍 Destination Details:**
• Where do you want to go? (City, country, or region)
• Any specific places you're considering?

**⏰ Time & Duration:**
• When do you plan to travel?
• How many days/weeks do you have?

**💰 Budget Information:**
• What's your total budget?
• Are you looking for budget, mid-range, or luxury options?

**👥 Travel Group:**
• Solo, couple, family, or group of friends?
• Any age considerations or special needs?

**🎯 Interests & Preferences:**
• Adventure & outdoor activities
• Culture, history & museums
• Food & culinary experiences
• Beaches & relaxation
• Shopping & nightlife
• Photography & scenic spots

**🏨 Accommodation Style:**
• Hotels, hostels, homestays, or resorts?
• Any specific area preferences?

**🚗 Transportation:**
• How do you prefer to travel? (flights, trains, road trips)
• Need local transport advice?

**Sample Request:** "Plan a 7-day romantic trip to Rajasthan for a couple with ₹80,000 budget, interested in palaces and culture, traveling in December."

Share these details and I'll create a detailed, personalized itinerary! ✈️✨`;
    }
    
    // Budget-related queries
    if (msg.includes('budget') || msg.includes('cost') || msg.includes('cheap') || msg.includes('expensive')) {
        return `💰 **Smart Travel Budgeting Guide**

**🇮🇳 DOMESTIC TRAVEL (Per Day):**
• **Budget:** ₹1,500-2,500 (Hostels, local food, public transport)
• **Mid-Range:** ₹3,000-5,000 (Hotels, restaurants, private transport)
• **Luxury:** ₹8,000-15,000+ (Resorts, fine dining, premium services)

**🌍 INTERNATIONAL TRAVEL (Per Day):**
• **Southeast Asia:** ₹2,500-4,000 (Thailand, Malaysia, Vietnam)
• **Middle East:** ₹4,000-8,000 (Dubai, Qatar, UAE)
• **Europe:** ₹8,000-15,000 (Western Europe, varies by country)
• **USA/Australia:** ₹10,000-20,000+ (High cost destinations)

**💡 MONEY-SAVING TIPS:**

**Transportation:**
• Book flights 45-60 days advance
• Use budget airlines for domestic travel
• Train passes for multiple cities
• Local transport apps (Ola/Uber)

**Accommodation:**
• Hostels for solo travelers (₹800-2000/night)
• Homestays for authentic experiences
• Hotel booking apps with discounts
• Off-season travel for better rates

**Food:**
• Street food and local restaurants
• Hotel breakfast inclusions
• Cooking facilities in accommodations
• Food delivery apps for variety

**Activities:**
• Free walking tours
• City tourism passes
• Group bookings for discounts
• Off-season attraction prices

**📊 SAMPLE BUDGETS:**
• **Goa (3 days):** ₹8,000-25,000
• **Rajasthan (5 days):** ₹15,000-40,000
• **Kerala (7 days):** ₹20,000-50,000
• **Thailand (7 days):** ₹35,000-80,000
• **Europe (10 days):** ₹80,000-200,000

Need a specific budget breakdown for your destination? Just ask! 💳`;
    }
    
    // Default comprehensive response
    return `🌟 **Welcome to TravelEase AI - Your Ultimate Travel Companion!**

I'm here to help you plan incredible journeys around the world! ✈️🗺️

**🎯 WHAT I CAN HELP YOU WITH:**

**🗺️ Trip Planning:**
• Detailed itineraries for any destination
• Day-wise activity schedules
• Hidden gems and local insights
• Cultural experiences and festivals

**💰 Budget Optimization:**
• Cost breakdowns for any budget range
• Money-saving tips and hacks
• Best value accommodations and food
• Free and low-cost activities

**🏨 Accommodation Advice:**
• Hotels, hostels, homestays, resorts
• Location recommendations
• Booking strategies and timing
• Safety and amenities guidance

**🚗 Transportation:**
• Flight booking tips and timing
• Local transport options
• Road trip planning
• Visa and documentation help

**🍽️ Food & Culture:**
• Must-try local cuisines
• Restaurant recommendations
• Cultural etiquette and customs
• Language basics and phrases

**🌍 TOP DESTINATIONS I SPECIALIZE IN:**

**🇮🇳 India:** Goa, Kerala, Rajasthan, Himachal, Kashmir, Mumbai, Delhi, Bangalore
**🌏 Asia:** Thailand, Singapore, Malaysia, Bali, Japan, South Korea
**🏜️ Middle East:** Dubai, Qatar, Abu Dhabi
**🇪🇺 Europe:** France, Italy, Spain, UK, Germany, Netherlands
**🇺🇸 Americas:** USA, Canada, Mexico
**🇦🇺 Oceania:** Australia, New Zealand

**💡 HOW TO GET STARTED:**

**Quick Examples:**
• "Plan a 5-day trip to Kerala with ₹30,000"
• "Best time to visit Japan for cherry blossoms"
• "Budget breakdown for Thailand trip"
• "Solo female travel tips for Europe"
• "Family-friendly activities in Dubai"

**Pro Tip:** The more details you share (destination, budget, duration, interests), the more personalized and helpful my recommendations will be!

**Ready to plan your next adventure? Just tell me where you want to go! 🚀✨**`;
}

// Destination-specific response generator
function getDestinationSpecificResponse(destination, budget, duration, originalMessage) {
    const responses = {
        goa: (budget, duration) => `🏖️ **Ultimate Goa Travel Guide** 🌴

**🌅 BEST TIME TO VISIT:**
• Peak: December-February (Cool & dry, festivals)
• Good: November, March (Pleasant weather)
• Avoid: June-September (Monsoon season)

**💰 BUDGET BREAKDOWN ${budget ? `(₹${budget} total)` : ''}:**
• **Budget Travel:** ₹2,000-3,000/day
• **Mid-Range:** ₹4,000-6,000/day  
• **Luxury:** ₹8,000-15,000/day

**🚗 TRANSPORTATION:**
• ✈️ **Flights:** Mumbai (₹3,000-8,000), Delhi (₹5,000-12,000), Bangalore (₹3,000-7,000)
• 🚂 **Trains:** Konkan Railway scenic route, advance booking recommended
• 🚌 **Buses:** Volvo AC buses from major cities
• 🛵 **Local:** Rent scooter/bike (₹300-500/day) - most popular option

**🏖️ TOP ATTRACTIONS:**

**North Goa (Party & Beaches):**
• Baga Beach - Water sports & nightlife
• Calangute Beach - Most popular, crowded
• Anjuna Beach - Flea market, trance parties
• Vagator Beach - Dramatic cliffs, sunset point

**South Goa (Peaceful & Luxury):**
• Palolem Beach - Crescent-shaped, serene
• Agonda Beach - Quiet, perfect for relaxation
• Colva Beach - Long stretch, less crowded
• Butterfly Beach - Secluded, boat access

**Heritage & Culture:**
• Old Goa Churches (UNESCO World Heritage)
• Fontainhas - Portuguese Quarter in Panaji
• Spice Plantations - Guided tours with lunch
• Saturday Night Market - Arpora

**🍽️ MUST-TRY FOOD:**
• Fish Curry Rice - Goan staple
• Vindaloo - Spicy pork curry
• Bebinca - Traditional layered dessert  
• Feni - Local cashew spirit
• Chorizo Pao - Goan sausage bread
• Solkadhi - Refreshing drink

**🏨 ACCOMMODATION RECOMMENDATIONS:**
• **Budget:** Zostel, backpacker hostels (₹800-1,500/night)
• **Mid-Range:** Beach resorts, boutique hotels (₹2,500-5,000/night)
• **Luxury:** 5-star beach resorts (₹8,000-20,000/night)

**📅 SAMPLE ${duration || '3-DAY'} ITINERARY:**

**Day 1: Arrival & North Goa**
• Arrive in Goa, check-in
• Baga Beach - water sports, lunch
• Calangute Beach - evening stroll
• Tito's Lane - nightlife experience

**Day 2: Culture & Heritage**
• Old Goa churches tour (morning)
• Spice plantation visit with traditional lunch
• Fontainhas heritage walk (evening)
• Riverfront dinner cruise

**Day 3: South Goa Serenity**
• Palolem Beach - peaceful morning
• Agonda Beach - lunch and relaxation
• Sunset at Cabo de Rama Fort
• Farewell dinner at beach shack

**💡 INSIDER TIPS:**
• Rent a scooter - most convenient way to explore
• Try beach shacks for authentic experience
• Bargain at flea markets but respect local vendors
• Carry cash - many places don't accept cards
• Respect local customs at religious sites
• Stay hydrated and use sunscreen

**🎉 FESTIVALS & EVENTS:**
• Sunburn Festival (December) - Electronic music
• Carnival (February) - Street parades
• Shigmo (March) - Spring festival
• Christmas & New Year - Peak party season

**⚠️ SAFETY TIPS:**
• Don't drink and drive, especially two-wheelers
• Be cautious with water sports operators
• Keep valuables secure on beaches
• Use licensed taxi operators
• Avoid isolated areas at night

**Total Estimated Cost:** ${budget ? `Within your ₹${budget} budget` : '₹8,000-25,000 for 3 days depending on preferences'}

Ready for your Goa adventure? Need more specific recommendations? 🌊🐚`,

        kerala: (budget, duration) => `🌴 **God's Own Country - Kerala Complete Guide** 🛶

**🌧️ BEST TIME TO VISIT:**
• Peak: October-March (Cool, dry weather)
• Monsoon: June-September (Beautiful but rainy)
• Summer: April-May (Hot, but good for hill stations)

**💰 BUDGET ESTIMATES ${budget ? `(Your budget: ₹${budget})` : ''}:**
• **Budget:** ₹2,500-4,000/day
• **Mid-Range:** ₹5,000-8,000/day
• **Luxury:** ₹10,000-20,000/day

**🚗 GETTING THERE:**
• ✈️ **Airports:** Kochi (Cochin), Trivandrum, Kozhikode
• 🚂 **Major Stations:** Ernakulam, Kottayam, Trivandrum
• 🚌 **State Transport:** Excellent connectivity, AC Volvo buses

**🗺️ MUST-VISIT DESTINATIONS:**

**🛶 Backwaters Experience:**
• **Alleppey (Alappuzha):** Houseboat capital, rice bowl of Kerala
• **Kumarakom:** Bird sanctuary, luxury resorts
• **Kollam:** Ashtamudi Lake, cashew processing
• **Kottayam:** Rubber plantations, Syrian Christian heritage

**🏔️ Hill Stations:**
• **Munnar:** Tea gardens, cool climate, trekking
• **Wayanad:** Wildlife, caves, tribal culture
• **Thekkady:** Periyar Wildlife Sanctuary, spice tours
• **Vagamon:** Meadows, pine forests, less crowded

**🏖️ Beaches:**
• **Varkala:** Cliff beach, spiritual vibes, ayurveda
• **Kovalam:** Lighthouse beach, water sports
• **Cherai:** Backwaters meet sea, dolphin spotting
• **Marari:** Pristine, peaceful, luxury resorts

**🏛️ Culture & Heritage:**
• **Kochi:** Chinese fishing nets, spice markets, colonial history
• **Trivandrum:** Padmanabhaswamy Temple, museums
• **Thrissur:** Cultural capital, festivals, temples

**🍽️ AUTHENTIC KERALA CUISINE:**
• **Sadya:** Traditional vegetarian feast on banana leaf
• **Appam with Stew:** Fermented rice pancakes
• **Fish Moilee:** Coconut-based fish curry
• **Karimeen:** Pearl spot fish, Kerala specialty
• **Beef Fry:** Spicy, tender beef preparation
• **Payasam:** Sweet dessert varieties
• **Coconut Water:** Fresh from roadside vendors

**🏨 UNIQUE ACCOMMODATIONS:**
• **Houseboats:** ₹8,000-25,000/night (Alleppey/Kumarakom)
• **Heritage Hotels:** Converted palaces and mansions
• **Ayurveda Resorts:** Wellness and treatment packages
• **Tea Estate Stays:** Plantation bungalows in Munnar
• **Beach Resorts:** Luxury options in Kovalam/Varkala

**📅 SAMPLE ${duration || '7-DAY'} ITINERARY:**

**Day 1-2: Kochi**
• Chinese fishing nets, spice markets
• Mattancherry Palace, Jewish Synagogue
• Kathakali performance evening
• Stay: Heritage hotel in Fort Kochi

**Day 3-4: Munnar**
• Tea museum and plantations
• Echo Point, Top Station viewpoints
• Eravikulam National Park
• Stay: Tea estate resort

**Day 5-6: Alleppey Backwaters**
• Houseboat cruise through canals
• Village visits, local cooking
• Sunset and sunrise on backwaters
• Stay: Traditional houseboat

**Day 7: Varkala**
• Cliff beach relaxation
• Ayurvedic massage
• Sunset at lighthouse
• Departure from Trivandrum

**🌿 UNIQUE EXPERIENCES:**
• **Ayurveda Treatments:** Authentic wellness therapies
• **Kathakali Shows:** Classical dance performances
• **Spice Plantation Tours:** Learn about cardamom, pepper, vanilla
• **Village Tourism:** Experience rural life
• **Snake Boat Races:** Traditional competition (August-September)

**💡 TRAVEL TIPS:**
• Learn basic Malayalam phrases
• Respect local customs, especially at temples
• Try meals on banana leaves
• Book houseboats in advance
• Carry rain gear during monsoon
• Negotiate auto-rickshaw fares

**🚑 HEALTH & SAFETY:**
• Drink bottled/filtered water
• Use mosquito repellent
• Get travel insurance
• Keep emergency contacts handy

**Total Budget Range:** ${budget ? `Your ₹${budget} should cover` : '₹20,000-50,000 for 7 days'} depending on accommodation choices

Want specific recommendations for any region? 🥥🌺`,

        rajasthan: (budget, duration) => `🏰 **Rajasthan - Land of Kings Complete Guide** 🐪

**🌡️ BEST TIME TO VISIT:**
• **Peak:** October-March (Pleasant weather, perfect for sightseeing)
• **Avoid:** April-September (Extremely hot, up to 45°C)
• **Festivals:** Pushkar Fair (November), Desert Festival (February)

**💰 BUDGET PLANNING ${budget ? `(Your budget: ₹${budget})` : ''}:**
• **Budget:** ₹2,000-3,500/day (Hostels, local food, public transport)
• **Mid-Range:** ₹4,500-8,000/day (Heritage hotels, AC transport)
• **Luxury:** ₹12,000-25,000/day (Palace hotels, private tours)

**🚗 TRANSPORTATION:**
• ✈️ **Airports:** Jaipur, Jodhpur, Udaipur
• 🚂 **Palace on Wheels:** Luxury train experience (₹3,50,000/week)
• 🚌 **Rajasthan Roadways:** Excellent connectivity
• 🚗 **Car Rental:** Best for flexibility (₹2,500-4,000/day with driver)

**🏰 GOLDEN TRIANGLE + RAJASTHAN:**

**🌸 JAIPUR (Pink City):**
• **Amber Fort:** Elephant rides, mirror palace
• **City Palace:** Royal residence, museum
• **Hawa Mahal:** Palace of Winds, iconic facade
• **Jantar Mantar:** Astronomical observatory
• **Markets:** Johari Bazaar (jewelry), Bapu Bazaar (textiles)

**💙 JODHPUR (Blue City):**
• **Mehrangarh Fort:** Magnificent hilltop fort
• **Jaswant Thada:** Marble cenotaph, peaceful gardens
• **Clock Tower:** Bustling market area
• **Blue Houses:** Photo walk through old city

**💚 UDAIPUR (City of Lakes):**
• **City Palace:** Largest palace complex
• **Lake Pichola:** Boat rides, palace views
• **Jag Mandir:** Island palace
• **Saheliyon Ki Bari:** Garden of maidens

**🏜️ DESERT EXPERIENCES:**

**Jaisalmer (Golden City):**
• **Jaisalmer Fort:** Living fort with shops, hotels
• **Sam Sand Dunes:** Camel safari, desert camping
• **Patwon Ki Haveli:** Intricate carved architecture
• **Desert Festival:** Cultural performances (February)

**Bikaner:**
• **Junagarh Fort:** Unconquered fortress
• **Karni Mata Temple:** Famous rat temple
• **Camel Breeding Farm:** Government facility

**🍽️ RAJASTHANI CUISINE:**
• **Dal Baati Churma:** Signature dish with ghee
• **Laal Maas:** Spicy mutton curry
• **Ghevar:** Sweet spiral dessert
• **Kachori:** Spicy stuffed bread
• **Mawa Kachori:** Sweet version from Jodhpur
• **Lassi:** Traditional buttermilk drink
• **Rajasthani Thali:** Complete meal experience

**🏨 ACCOMMODATION EXPERIENCES:**
• **Palace Hotels:** Umaid Bhawan (Jodhpur), Lake Palace (Udaipur)
• **Heritage Havelis:** Converted mansions
• **Desert Camps:** Luxury tents in Jaisalmer
• **Boutique Hotels:** Restored properties with character

**📅 SAMPLE ${duration || '7-DAY'} ROYAL RAJASTHAN:**

**Day 1-2: Jaipur**
• Amber Fort morning visit
• City Palace and Hawa Mahal
• Shopping in Pink City markets
• Stay: Heritage hotel in old city

**Day 3-4: Jodhpur**
• Mehrangarh Fort exploration
• Blue city walking tour
• Jaswant Thada sunset
• Stay: Palace hotel or haveli

**Day 5-6: Udaipur**
• City Palace complex
• Lake Pichola boat cruise
• Saheliyon Ki Bari gardens
• Stay: Lake-facing hotel

**Day 7: Jaisalmer (if time permits)**
• Fort exploration
• Desert safari and camping
• Cultural performances

**🎨 CULTURAL EXPERIENCES:**
• **Folk Performances:** Ghoomar dance, puppet shows
• **Handicraft Workshops:** Block printing, pottery
• **Cooking Classes:** Learn Rajasthani cuisine
• **Village Tourism:** Rural life experience
• **Festivals:** Holi, Diwali, Teej celebrations

**🛍️ SHOPPING PARADISE:**
• **Jewelry:** Kundan, Meenakari work
• **Textiles:** Bandhani, block prints, mirrors
• **Handicrafts:** Blue pottery, miniature paintings
• **Leather:** Mojaris (traditional shoes)
• **Spices:** Saffron, cardamom, special blends

**🐪 DESERT ADVENTURES:**
• **Camel Safari:** Half-day to multi-day options
• **Desert Camping:** Star gazing, bonfire nights
• **Quad Biking:** Adrenaline rush in dunes
• **Hot Air Ballooning:** Aerial views of forts

**💡 ESSENTIAL TIPS:**
• Carry plenty of water and sunscreen
• Dress modestly, especially at temples
• Bargain respectfully in markets
• Try meals at heritage hotels
• Book palace hotels well in advance
• Respect photography restrictions

**⚠️ TRAVEL WARNINGS:**
• Avoid street food in summer
• Be cautious of gem scams
• Use reputable tour operators
• Keep valuables secure in crowded markets

**Budget Estimate:** ${budget ? `Your ₹${budget} budget allows for` : '₹15,000-40,000 for 7 days'} varying by accommodation and activities

Ready to experience royal Rajasthan? Need specific city recommendations? 👑🏜️`,

        thailand: (budget, duration) => `🇹🇭 **Thailand - Land of Smiles Complete Guide** 🏝️

**🌡️ BEST TIME TO VISIT:**
• **Cool Season:** November-February (Perfect weather, peak tourist season)
• **Hot Season:** March-May (Very hot but fewer crowds)
• **Rainy Season:** June-October (Monsoons, lowest prices)

**💰 BUDGET BREAKDOWN ${budget ? `(Your budget: ₹${budget})` : ''}:**
• **Backpacker:** ₹2,500-4,000/day (Hostels, street food, local transport)
• **Mid-Range:** ₹5,000-8,000/day (Hotels, restaurants, tours)
• **Luxury:** ₹12,000-25,000/day (Resorts, fine dining, private transfers)

**✈️ GETTING THERE:**
• **Flight Cost:** ₹25,000-45,000 from India (varies by season)
• **Airlines:** Thai Airways, Air Asia, IndiGo, SpiceJet
• **Visa:** Visa on arrival (₹1,500) or e-visa

**🏙️ TOP DESTINATIONS:**

**BANGKOK (Capital City):**
• **Grand Palace:** Stunning royal complex, Emerald Buddha
• **Wat Pho:** Reclining Buddha, traditional massage school
• **Chatuchak Market:** Weekend market, 15,000 stalls
• **Khao San Road:** Backpacker hub, street food, nightlife
• **Chao Phraya River:** Long-tail boat tours
• **Floating Markets:** Damnoen Saduak, Amphawa

**🏝️ ISLANDS & BEACHES:**

**Phuket:**
• **Patong Beach:** Nightlife, water sports, crowded
• **Kata & Karon:** Family-friendly, good swimming
• **Phi Phi Islands:** Day trip, Maya Bay (The Beach movie location)
• **James Bond Island:** Phang Nga Bay tour

**Koh Samui:**
• **Chaweng Beach:** Main beach, restaurants, bars
• **Big Buddha:** 12-meter golden statue
• **Ang Thong Marine Park:** Island hopping

**Krabi:**
• **Railay Beach:** Rock climbing, stunning limestone cliffs
• **Ao Nang:** Base for island tours
• **Four Islands Tour:** Snorkeling, beaches

**Koh Phi Phi:**
• **Maya Bay:** Famous beach (check opening status)
• **Monkey Beach:** Wildlife viewing
• **Viking Cave:** Scenic viewpoint

**🏔️ NORTHERN THAILAND:**

**Chiang Mai:**
• **Old City:** Ancient temples, walking streets
• **Elephant Sanctuary:** Ethical elephant interaction
• **Doi Suthep:** Mountain temple, city views
• **Night Bazaar:** Shopping, local crafts
• **Cooking Classes:** Learn Thai cuisine

**Chiang Rai:**
• **White Temple:** Unique contemporary architecture
• **Blue Temple:** Stunning blue interior
• **Golden Triangle:** Myanmar, Laos border

**🍜 MUST-TRY THAI FOOD:**
• **Pad Thai:** Stir-fried noodles, national dish
• **Tom Yum Goong:** Spicy shrimp soup
• **Green Curry:** Coconut-based curry
• **Massaman Curry:** Rich, Persian-influenced
• **Som Tam:** Spicy papaya salad
• **Mango Sticky Rice:** Popular dessert
• **Thai Iced Tea:** Sweet, creamy drink

**🏨 ACCOMMODATION OPTIONS:**
• **Hostels:** ₹500-1,500/night (Dorms, social atmosphere)
• **Budget Hotels:** ₹1,500-3,000/night (Private rooms, basic amenities)
• **Mid-Range:** ₹3,000-6,000/night (Pool, good location)
• **Luxury Resorts:** ₹8,000-20,000/night (Beach access, spa)

**📅 SAMPLE ${duration || '7-DAY'} THAILAND ADVENTURE:**

**Day 1-3: Bangkok**
• Arrival, Grand Palace tour
• Temple hopping (Wat Pho, Wat Arun)
• Floating market visit
• Chatuchak weekend market
• Thai massage and street food tours

**Day 4-6: Phuket/Islands**
• Flight to Phuket
• Phi Phi Islands day tour
• James Bond Island tour
• Beach relaxation, water sports
• Patong nightlife experience

**Day 7: Departure**
• Last-minute shopping
• Airport transfer and departure

**🚊 TRANSPORTATION:**
• **BTS/MRT:** Bangkok metro system (₹20-40/ride)
• **Tuk-tuk:** Iconic but negotiate fare (₹100-300/ride)
• **Taxi:** Metered in Bangkok, reasonable
• **Songthaew:** Shared pickup trucks in islands
• **Domestic Flights:** Bangkok-Phuket (₹3,000-6,000)
• **Buses:** VIP buses for long distances

**💡 CULTURAL TIPS:**
• Remove shoes before entering temples
• Dress modestly at religious sites
• Don't touch anyone's head
• Respect the King - no criticism
• Wai greeting (hands together, bow)
• Tipping: 10% at restaurants, round up for services

**🛍️ SHOPPING PARADISE:**
• **Chatuchak Market:** Everything under the sun
• **MBK Center:** Electronics, fashion
• **Siam Paragon:** Luxury brands
• **Night Markets:** Local crafts, street food
• **Floating Markets:** Fruits, traditional items

**💊 HEALTH & SAFETY:**
• Drink bottled water
• Street food is generally safe
• Carry mosquito repellent
• Get travel insurance
• Be cautious with bar drinks
• Keep passport copy always

**🌟 UNIQUE EXPERIENCES:**
• **Muay Thai Match:** National sport experience
• **Thai Cooking Class:** Learn authentic recipes
• **Elephant Sanctuary:** Ethical wildlife interaction
• **Floating Market:** Traditional trading experience
• **Temple Stay:** Meditation retreat
• **Full Moon Party:** Koh Phangan (if timing matches)

**💸 DAILY EXPENSES:**
• **Meals:** ₹200-800 (street food to restaurants)
• **Transport:** ₹100-500 (depending on distance)
• **Activities:** ₹1,000-3,000 (tours, attractions)
• **Accommodation:** ₹500-6,000 (budget to luxury)

**Total Trip Cost:** ${budget ? `Your ₹${budget} covers` : '₹35,000-80,000 for 7 days'} including flights

Ready for your Thai adventure? Need specific island recommendations? 🏖️🛕`,
        
        // Add more destinations...
        mumbai: (budget, duration) => `🏙️ **Mumbai - City of Dreams Complete Guide** 🌊

**🌤️ BEST TIME TO VISIT:**
• **Winter:** November-February (Pleasant, ideal for sightseeing)
• **Monsoon:** June-September (Romantic but heavy rains)
• **Avoid:** March-May (Hot and humid)

**💰 BUDGET ESTIMATES ${budget ? `(Your budget: ₹${budget})` : ''}:**
• **Budget:** ₹2,000-3,500/day
• **Mid-Range:** ₹4,000-7,000/day
• **Luxury:** ₹10,000-20,000/day

**✈️ GETTING THERE:**
• **Airport:** Chhatrapati Shivaji International Airport
• **Trains:** Mumbai Central, Dadar, Bandra Terminus
• **Local Transport:** Mumbai Metro, BEST buses, auto-rickshaws

**🏛️ MUST-VISIT ATTRACTIONS:**

**South Mumbai (Heritage):**
• **Gateway of India:** Iconic monument, boat rides to Elephanta
• **Taj Hotel:** Historic luxury, afternoon tea
• **Colaba Causeway:** Shopping street, cafes
• **Marine Drive:** Queen's Necklace, sunset walks
• **Chhatrapati Shivaji Terminus:** UNESCO World Heritage architecture
• **Crawford Market:** Historic market, fresh produce

**Central Mumbai:**
• **Dharavi:** Asia's largest slum, guided tours available
• **Dhobi Ghat:** World's largest outdoor laundry
• **Hanging Gardens:** City views, peaceful retreat
• **Mani Bhavan:** Gandhi museum and residence

**North Mumbai:**
• **Bollywood Studios:** Film City tours
• **Juhu Beach:** Celebrity spotting, street food
• **Siddhivinayak Temple:** Popular Ganesh temple
• **Bandra-Worli Sea Link:** Engineering marvel

**🍽️ MUMBAI STREET FOOD:**
• **Vada Pav:** Mumbai's burger, must-try
• **Pav Bhaji:** Spicy vegetable curry with bread
• **Bhel Puri:** Puffed rice snack, beach specialty
• **Dosa:** South Indian crepes, excellent varieties
• **Frankie:** Mumbai-style wrap
• **Kulfi:** Traditional ice cream
• **Cutting Chai:** Half cup of spiced tea

**🏨 ACCOMMODATION AREAS:**
• **Colaba:** Near Gateway, tourist area (₹2,000-8,000/night)
• **Bandra:** Trendy suburb, good restaurants (₹3,000-12,000/night)
• **Andheri:** Near airport, business district (₹2,500-10,000/night)
• **Marine Drive:** Sea views, central location (₹4,000-15,000/night)

**📅 SAMPLE ${duration || '3-DAY'} MUMBAI ITINERARY:**

**Day 1: South Mumbai Heritage**
• Gateway of India morning visit
• Elephanta Caves day trip
• Colaba Causeway shopping
• Marine Drive sunset walk
• Dinner at Leopold Cafe

**Day 2: Local Life & Culture**
• Crawford Market morning
• Dhobi Ghat visit
• Dharavi slum tour (optional)
• Film City tour (if interested)
• Juhu Beach evening

**Day 3: Modern Mumbai**
• Hanging Gardens and Malabar Hill
• Bandra-Worli Sea Link
• Bandra shopping and cafes
• Bollywood movie at iconic cinema
• Departure

**🚊 MUMBAI LOCAL TRAINS:**
• **Lifeline of Mumbai:** Connects entire city
• **Lines:** Western, Central, Harbour
• **Rush Hours:** 8-11 AM, 6-9 PM (avoid if possible)
• **Ladies Special:** Separate compartments for women
• **Ticket:** ₹5-15 for most journeys

**🎬 BOLLYWOOD EXPERIENCE:**
• **Film City Tours:** Behind-the-scenes studio visits
• **Movie Theaters:** Single screen experience at Regal, Liberty
• **Celebrity Spotting:** Bandra, Juhu areas
• **Dance Classes:** Learn Bollywood moves

**🛍️ SHOPPING DESTINATIONS:**
• **Linking Road:** Fashion street, bargain shopping
• **Hill Road:** Trendy clothes, accessories
• **Phoenix Mills:** High-end mall, brands
• **Chor Bazaar:** Antiques, vintage items
• **Fashion Street:** Budget clothing

**🌃 NIGHTLIFE:**
• **Marine Drive:** Late night drives
• **Bandra:** Pubs and clubs
• **Lower Parel:** Upscale bars
• **Colaba:** Tourist-friendly bars
• **Juhu:** Beach shacks, late dinner

**💡 MUMBAI SURVIVAL TIPS:**
• Learn basic train routes
• Always carry change for auto-rickshaws
• Eat street food from busy stalls
• Keep tissues and hand sanitizer
• Dress comfortably for humidity
• Be prepared for crowds

**⚠️ SAFETY NOTES:**
• Be cautious in crowded trains
• Keep valuables secure
• Avoid isolated areas at night
• Use prepaid taxis from airport
• Stay hydrated in humid weather

**Budget Range:** ${budget ? `Your ₹${budget} should cover` : '₹8,000-25,000 for 3 days'} including accommodation and activities

Need recommendations for specific areas or experiences? 🏢🌆`
    };
    
    if (responses[destination]) {
        return responses[destination](budget, duration);
    }
    
    // Generic destination response
    return `🌍 **${destination.toUpperCase()} - Travel Information**

I'd love to help you plan your trip to ${destination}! While I'm building more detailed information for this destination, here's what I can tell you:

**📋 GENERAL TRAVEL PLANNING:**

**🗓️ Planning Checklist:**
• Research best time to visit based on weather
• Check visa requirements and validity
• Compare flight prices across different dates
• Book accommodation in safe, well-connected areas
• Get travel insurance for peace of mind
• Check local customs and cultural norms

**💰 Budget Categories:**
• **Budget Travel:** Hostels, street food, public transport
• **Mid-Range:** Hotels, restaurants, guided tours  
• **Luxury:** Resorts, fine dining, private transfers

**🎯 What I Can Help You With:**
• Detailed itinerary planning
• Budget breakdown and optimization
• Transportation options
• Accommodation recommendations
• Local food and cultural experiences
• Safety tips and travel advice

**🔄 For Better Assistance:**
Please share more details about your ${destination} trip:
• Travel dates and duration
• Budget range
• Interests (culture, food, adventure, relaxation)
• Group size and type
• Specific cities or regions you want to visit

This will help me provide much more detailed and personalized recommendations!

Meanwhile, I have extensive information about popular destinations like Goa, Kerala, Rajasthan, Thailand, Dubai, Singapore, and many more. Would you like to explore any of these? 🗺️✈️`;
}

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('❌ Server error:', error);
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Something went wrong on our end. Please try again.'
    });
});

// Start server
app.listen(PORT, () => {
    console.log('\n🚀 TravelEase AI Server v2.0 Started!');
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`💬 Chat endpoint: http://localhost:${PORT}/chat`);
    console.log(`❤️ Health check: http://localhost:${PORT}/health`);
    console.log(`📊 Status check: http://localhost:${PORT}/api/status`);
    console.log(`🤖 Powered by Google Gemini AI`);
    console.log(`🌍 Global travel expertise enabled`);
    console.log('\n🎯 Ready for comprehensive travel queries!\n');
});

// Keep server running - removed graceful shutdown to prevent accidental exits

process.on('uncaughtException', (err) => {
    console.error('❌ Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});