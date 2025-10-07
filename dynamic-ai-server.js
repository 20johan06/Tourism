const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize Google AI with your API key
const genAI = new GoogleGenerativeAI('AIzaSyDqBIINw4l1WHzhCHFmNMblZ9Ie0u4HC0Q');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Dynamic Cities Database
class IndianCitiesDB {
    constructor() {
        this.citiesData = {};
        this.isLoaded = false;
    }

    async loadCitiesData() {
        try {
            console.log('🔄 Loading Indian cities database...');
            
            const files = [
                'india-cities-dataset.json',
                'india-cities-dataset-part2.json', 
                'india-cities-dataset-part3.json',
                'india-cities-dataset-part4.json',
                'india-cities-dataset-part5.json'
            ];

            for (const file of files) {
                try {
                    const filePath = path.join(__dirname, file);
                    const data = await fs.readFile(filePath, 'utf8');
                    const jsonData = JSON.parse(data);
                    this.citiesData = { ...this.citiesData, ...jsonData };
                    console.log(`✅ Loaded ${file}`);
                } catch (fileError) {
                    console.log(`⚠️ Could not load ${file}, continuing...`);
                }
            }

            this.isLoaded = true;
            const statesCount = Object.keys(this.citiesData).length;
            const citiesCount = this.getAllCities().length;
            console.log(`🏙️ Cities database ready: ${statesCount} states, ${citiesCount} cities`);
            
        } catch (error) {
            console.error('❌ Error loading cities data:', error);
            this.isLoaded = false;
        }
    }

    getAllStates() {
        return Object.keys(this.citiesData).sort();
    }

    getCitiesByState(state) {
        return this.citiesData[state] || [];
    }

    getAllCities() {
        const allCities = [];
        for (const state in this.citiesData) {
            for (const city of this.citiesData[state]) {
                allCities.push({ city, state });
            }
        }
        return allCities;
    }

    searchCities(query, limit = 50) {
        if (!query || query.length < 2) return [];
        
        const searchTerm = query.toLowerCase();
        const results = [];
        
        for (const state in this.citiesData) {
            for (const city of this.citiesData[state]) {
                if (city.toLowerCase().includes(searchTerm)) {
                    results.push({ city, state });
                    if (results.length >= limit) break;
                }
            }
            if (results.length >= limit) break;
        }
        
        return results;
    }

    getCitiesForDestination(destination) {
        const matches = this.searchCities(destination, 10);
        return matches.length > 0 ? matches : null;
    }

    validateDestination(destination) {
        const matches = this.searchCities(destination, 1);
        return matches.length > 0;
    }

    getPopularCitiesInState(state, limit = 20) {
        const cities = this.getCitiesByState(state);
        return cities.slice(0, limit); // Return first cities (usually major ones)
    }

    getNearbyStates(state) {
        // Simple mapping of neighboring states
        const stateNeighbors = {
            'Maharashtra': ['Gujarat', 'Madhya Pradesh', 'Karnataka', 'Andhra Pradesh', 'Telangana', 'Chhattisgarh'],
            'Karnataka': ['Maharashtra', 'Andhra Pradesh', 'Tamil Nadu', 'Kerala', 'Goa'],
            'Tamil Nadu': ['Karnataka', 'Andhra Pradesh', 'Kerala'],
            'Gujarat': ['Maharashtra', 'Madhya Pradesh', 'Rajasthan'],
            'Rajasthan': ['Gujarat', 'Madhya Pradesh', 'Uttar Pradesh', 'Haryana', 'Punjab'],
            'Uttar Pradesh': ['Rajasthan', 'Madhya Pradesh', 'Chhattisgarh', 'Bihar', 'Jharkhand', 'Delhi', 'Haryana'],
            'West Bengal': ['Bihar', 'Jharkhand', 'Odisha', 'Sikkim'],
            'Kerala': ['Tamil Nadu', 'Karnataka'],
            'Andhra Pradesh': ['Tamil Nadu', 'Karnataka', 'Telangana', 'Chhattisgarh', 'Odisha'],
            'Telangana': ['Maharashtra', 'Karnataka', 'Andhra Pradesh', 'Chhattisgarh'],
            'Punjab': ['Haryana', 'Himachal Pradesh', 'Rajasthan'],
            'Haryana': ['Punjab', 'Himachal Pradesh', 'Uttar Pradesh', 'Rajasthan', 'Delhi'],
            'Himachal Pradesh': ['Punjab', 'Haryana', 'Uttarakhand'],
            'Uttarakhand': ['Himachal Pradesh', 'Uttar Pradesh'],
            'Bihar': ['Uttar Pradesh', 'Jharkhand', 'West Bengal'],
            'Jharkhand': ['Bihar', 'West Bengal', 'Odisha', 'Chhattisgarh', 'Uttar Pradesh'],
            'Odisha': ['Jharkhand', 'Chhattisgarh', 'Andhra Pradesh', 'West Bengal'],
            'Chhattisgarh': ['Madhya Pradesh', 'Maharashtra', 'Telangana', 'Andhra Pradesh', 'Odisha', 'Jharkhand', 'Uttar Pradesh'],
            'Madhya Pradesh': ['Gujarat', 'Maharashtra', 'Chhattisgarh', 'Uttar Pradesh', 'Rajasthan'],
            'Assam': ['Arunachal Pradesh', 'Nagaland', 'Manipur', 'Mizoram', 'Tripura', 'Meghalaya', 'West Bengal']
        };
        
        return stateNeighbors[state] || [];
    }

    getDestinationInfo(cityName) {
        const matches = this.searchCities(cityName, 5);
        if (matches.length === 0) return null;

        return {
            found: true,
            matches: matches,
            primaryState: matches[0].state,
            alternativeStates: matches.slice(1).map(m => m.state)
        };
    }
}

// Initialize cities database
const citiesDB = new IndianCitiesDB();

// Load cities data on server start
citiesDB.loadCitiesData();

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
        version: '3.0.0',
        citiesLoaded: citiesDB.isLoaded,
        totalStates: citiesDB.getAllStates().length,
        totalCities: citiesDB.getAllCities().length
    });
});

// Cities API endpoints
app.get('/api/states', (req, res) => {
    res.json({
        success: true,
        states: citiesDB.getAllStates(),
        count: citiesDB.getAllStates().length
    });
});

app.get('/api/cities/:state', (req, res) => {
    const state = req.params.state;
    const cities = citiesDB.getCitiesByState(state);
    
    res.json({
        success: true,
        state: state,
        cities: cities,
        count: cities.length
    });
});

app.get('/api/search/cities', (req, res) => {
    const query = req.query.q || '';
    const limit = parseInt(req.query.limit) || 20;
    
    const results = citiesDB.searchCities(query, limit);
    
    res.json({
        success: true,
        query: query,
        results: results,
        count: results.length
    });
});

app.get('/api/validate/:destination', (req, res) => {
    const destination = req.params.destination;
    const isValid = citiesDB.validateDestination(destination);
    const info = citiesDB.getDestinationInfo(destination);
    
    res.json({
        success: true,
        destination: destination,
        isValid: isValid,
        info: info
    });
});

// Enhanced chat endpoint with dynamic cities integration
app.post('/chat', async (req, res) => {
    console.log('💬 Chat request received');
    
    try {
        const { message } = req.body;
        
        if (!message) {
            return res.status(400).json({
                success: false,
                error: 'Message is required'
            });
        }

        console.log(`🔍 Processing: "${message}"`);

        // Extract potential destinations from user message
        const extractedDestinations = extractDestinationsFromMessage(message);
        let contextInfo = '';
        
        if (extractedDestinations.length > 0) {
            console.log('🏙️ Found destinations:', extractedDestinations);
            
            // Validate destinations against our database
            const validatedDestinations = [];
            for (const dest of extractedDestinations) {
                const info = citiesDB.getDestinationInfo(dest);
                if (info && info.found) {
                    validatedDestinations.push({
                        name: dest,
                        state: info.primaryState,
                        alternatives: info.matches
                    });
                }
            }

            if (validatedDestinations.length > 0) {
                contextInfo = `\n\nIMPORTANT CONTEXT: User mentioned these Indian destinations:
${validatedDestinations.map(d => 
    `- ${d.name} (in ${d.state})${d.alternatives.length > 1 ? 
        ` - Also found in: ${d.alternatives.slice(1).map(a => a.state).join(', ')}` : ''}`
).join('\n')}

Use this verified location information to provide accurate travel advice.`;
            }
        }

        // Enhanced prompt with dynamic cities context
        const enhancedPrompt = `You are TravelEase AI, an expert Indian travel assistant with comprehensive knowledge of all Indian cities and destinations.

${contextInfo}

User Query: "${message}"

Provide detailed, accurate travel guidance focusing on:
1. Verified Indian destinations and their exact states
2. Practical travel routes and transportation
3. Realistic budget estimates in Indian Rupees
4. Local attractions, culture, and experiences
5. Weather and seasonal considerations
6. Food recommendations and local specialties
7. Accommodation suggestions for different budgets
8. Safety tips and travel precautions

Keep responses helpful, accurate, and focused on Indian travel. If locations are mentioned, ensure they are correctly identified and provide state-specific information.`;

        // Try Google Gemini AI first
        let aiResponse;
        let modelUsed = 'Google Gemini AI';
        
        try {
            console.log('🤖 Querying Google Gemini AI...');
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
            const result = await model.generateContent(enhancedPrompt);
            const response = await result.response;
            aiResponse = response.text();
            console.log('✅ Google Gemini AI response received');
            
        } catch (aiError) {
            console.log('⚠️ Google AI error, using enhanced fallback:', aiError.message);
            aiResponse = generateEnhancedFallbackResponse(message, extractedDestinations, citiesDB);
            modelUsed = 'Enhanced Local AI + Cities Database';
        }

        // Enhance response with real-time cities data
        if (extractedDestinations.length > 0) {
            aiResponse = enhanceResponseWithCitiesData(aiResponse, extractedDestinations, citiesDB);
        }

        console.log(`📤 Sending response (${aiResponse.length} chars)`);

        res.json({
            success: true,
            message: aiResponse,
            model: modelUsed,
            timestamp: new Date().toISOString(),
            destinationsFound: extractedDestinations,
            citiesDataUsed: citiesDB.isLoaded
        });

    } catch (error) {
        console.error('❌ Chat error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: 'I apologize, but I encountered an error. Please try again later.',
            timestamp: new Date().toISOString()
        });
    }
});

// Helper function to extract destinations from user message
function extractDestinationsFromMessage(message) {
    const destinations = [];
    const lowerMessage = message.toLowerCase();
    
    // Get all cities from database for matching
    const allCities = citiesDB.getAllCities();
    
    // Find city mentions in the message
    for (const cityData of allCities) {
        const cityLower = cityData.city.toLowerCase();
        if (lowerMessage.includes(cityLower) && cityLower.length > 3) {
            if (!destinations.some(d => d.toLowerCase() === cityLower)) {
                destinations.push(cityData.city);
            }
        }
    }
    
    // Also check for state mentions
    const allStates = citiesDB.getAllStates();
    for (const state of allStates) {
        const stateLower = state.toLowerCase();
        if (lowerMessage.includes(stateLower)) {
            if (!destinations.some(d => d.toLowerCase() === stateLower)) {
                destinations.push(state);
            }
        }
    }
    
    return destinations;
}

// Enhanced fallback response generator
function generateEnhancedFallbackResponse(message, destinations, citiesDB) {
    const lowerMessage = message.toLowerCase();
    
    // Check if user is asking about specific destinations
    if (destinations.length > 0) {
        let response = `🌟 Great choice! Let me help you with information about ${destinations.join(', ')}.\n\n`;
        
        for (const dest of destinations) {
            const info = citiesDB.getDestinationInfo(dest);
            if (info && info.found) {
                response += `📍 **${dest}** (${info.primaryState})\n`;
                
                // Add nearby cities from same state
                const nearbyCities = citiesDB.getPopularCitiesInState(info.primaryState, 10);
                if (nearbyCities.length > 1) {
                    response += `🏙️ Other popular destinations in ${info.primaryState}: ${nearbyCities.slice(0, 5).join(', ')}\n\n`;
                }
            }
        }
        
        // Add travel tips based on message content
        if (lowerMessage.includes('budget')) {
            response += `💰 **Budget Tips:**\n- Book accommodation in advance for better rates\n- Use public transport and trains for economical travel\n- Try local street food and restaurants\n- Look for government tourism packages\n\n`;
        }
        
        if (lowerMessage.includes('solo') || lowerMessage.includes('alone')) {
            response += `🎒 **Solo Travel Tips:**\n- Stay in well-reviewed hotels/hostels\n- Keep emergency contacts handy\n- Join local tour groups for popular attractions\n- Use trusted ride-sharing apps\n\n`;
        }
        
        response += `🗺️ **General Travel Advice:**\n- Check weather conditions before traveling\n- Book train tickets early, especially during peak season\n- Keep digital and physical copies of important documents\n- Download offline maps and translation apps\n\n`;
        
        response += `For more specific recommendations about accommodation, attractions, and detailed itineraries, feel free to ask!`;
        
        return response;
    }
    
    // Generic helpful response
    return `🙏 Welcome to TravelEase AI! I'm here to help you explore incredible India.\n\n🌟 I can assist you with:\n\n🗺️ **Destination Planning**\n- Detailed itineraries for any Indian city or state\n- Hidden gems and off-beaten-path locations\n- Cultural experiences and local attractions\n\n💰 **Budget Travel**\n- Cost-effective accommodation options\n- Transportation and booking tips\n- Local food and shopping recommendations\n\n🎯 **Personalized Recommendations**\n- Solo, couple, family, or group travel plans\n- Adventure, cultural, spiritual, or leisure trips\n- Seasonal travel advice and festival information\n\n📱 **Practical Information**\n- Weather updates and best travel times\n- Local customs and etiquette\n- Safety tips and emergency contacts\n\nJust tell me:\n- Where you want to go\n- Your travel dates and duration\n- Your budget range\n- Type of experience you're looking for\n\nAnd I'll create a perfect travel plan for you! 🚀`;
}

// Enhance response with real cities data
function enhanceResponseWithCitiesData(response, destinations, citiesDB) {
    let enhancedResponse = response;
    
    // Add a section with verified location information
    if (destinations.length > 0) {
        enhancedResponse += `\n\n---\n📊 **Verified Location Information:**\n`;
        
        for (const dest of destinations) {
            const info = citiesDB.getDestinationInfo(dest);
            if (info && info.found) {
                enhancedResponse += `\n🏙️ **${dest}**: Located in ${info.primaryState}`;
                
                if (info.alternatives.length > 1) {
                    const otherStates = info.alternatives.slice(1).map(a => a.state);
                    enhancedResponse += ` (Note: Also found in ${otherStates.join(', ')})`;
                }
                
                // Add nearby popular destinations
                const nearbyStates = citiesDB.getNearbyStates(info.primaryState);
                if (nearbyStates.length > 0) {
                    enhancedResponse += `\n   🗺️ Nearby states to explore: ${nearbyStates.slice(0, 3).join(', ')}`;
                }
            }
        }
        
        enhancedResponse += `\n\n💡 *This information is verified against our comprehensive database of ${citiesDB.getAllCities().length}+ Indian cities across ${citiesDB.getAllStates().length} states and union territories.*`;
    }
    
    return enhancedResponse;
}

// Start server
app.listen(PORT, '127.0.0.1', () => {
    console.log('\n🚀 TravelEase AI Server v3.0 Started!');
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log('🤖 Powered by Google Gemini AI + Dynamic Cities Database');
    console.log('🌍 Real-time Indian travel expertise enabled');
    console.log('📊 Cities database initialization complete!');
}).on('error', (err) => {
    console.error('❌ Server startup error:', err.message);
    if (err.code === 'EADDRINUSE') {
        console.log(`💡 Port ${PORT} is busy. Try a different port or stop other services.`);
    }
});

module.exports = app;