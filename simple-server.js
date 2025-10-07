const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS
app.use(cors());

// Parse JSON bodies
app.use(express.json());

// Serve static files from the current directory
app.use(express.static(path.join(__dirname)));

// Handle requests for index.html.html specifically
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html.html'));
});

app.get('/index.html.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html.html'));
});

// Health check endpoint
app.get('/health', (req, res) => {
    console.log('✅ Health check');
    res.json({ 
        status: 'healthy', 
        time: new Date().toISOString() 
    });
});

// API status endpoint
app.get('/api/status', (req, res) => {
    console.log('📊 Status check');
    res.json({ 
        status: 'operational', 
        api_connected: true,
        model: 'TravelEase AI Assistant'
    });
});

// Chat endpoint
app.post('/chat', (req, res) => {
    console.log('💬 Chat request:', req.body);
    
    const message = req.body?.message || '';
    const msg = message.toLowerCase();
    
    let response = "Hello! I'm your AI travel assistant. How can I help you plan your trip? ✈️";
    
    if (msg.includes('goa') && msg.includes('vijayawada')) {
        response = `🏖️ **Vijayawada to Goa Trip Plan (3 days, ₹15,000)**

**Transportation Options:**
• Flight: ₹8,000-10,000 (1.5 hours) - Fastest
• Train: ₹3,000-4,000 (14-16 hours) - Scenic
• Bus: ₹2,000-3,000 (12-14 hours) - Budget

**Day 1: Arrival & Beach Vibes**
• Check into budget hotel (₹1,500/night)
• Calangute Beach for sunset
• Fresh seafood dinner at beach shack

**Day 2: Adventure & Culture**
• Baga Beach water sports (₹1,500)
• Old Goa churches tour (free)
• Anjuna flea market shopping

**Day 3: Nature's Beauty**
• Dudhsagar Falls day trip (₹2,500)
• Departure preparations

**Budget Breakdown:**
• Transport: ₹4,000
• Accommodation: ₹4,500 (3 nights)
• Food & Drinks: ₹3,000
• Activities: ₹2,500
• Miscellaneous: ₹1,000

Perfect solo adventure awaits! 🌴🌊`;
    } else if (msg.includes('paris')) {
        response = `🗼 **Paris Travel Guide**

**Best Time:** April-June, September-October
**Must Visit:**
• Eiffel Tower & Seine cruise
• Louvre Museum (book online!)
• Montmartre & Sacré-Cœur
• Champs-Élysées shopping

**Food Adventures:**
• Croissants & café au lait
• Macarons from Ladurée
• Wine tasting in Montmartre

**Budget:** ₹8,000-12,000/day
**Transport:** Metro day pass (₹600)

Bon voyage! 🇫🇷`;
    } else if (msg.includes('plan') || msg.includes('trip') || msg.includes('travel')) {
        response = `✈️ **Let's Plan Your Perfect Trip!**

Please tell me:
• 🎯 **Destination** - Where do you want to go?
• 📅 **Duration** - How many days?
• 💰 **Budget** - What's your budget?
• 🎨 **Interests** - Beach, adventure, culture, food?
• 👥 **Travel Style** - Solo, couple, family, group?

I'll create a personalized itinerary with:
• Day-wise activities & attractions
• Hotel & restaurant recommendations
• Transportation options & costs
• Local tips & hidden gems
• Complete budget breakdown

Share your details and let's create magic! ✨`;
    }
    
    res.json({
        success: true,
        message: response,
        timestamp: new Date().toISOString()
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`🌐 Web server running at http://localhost:${PORT}`);
    console.log(`📱 TravelEase is ready!`);
    console.log(`🔗 Access your app: http://localhost:${PORT}/index.html.html`);
});

// Keep server running
console.log('🎯 Server is ready to handle requests!');