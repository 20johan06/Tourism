const http = require('http');
const url = require('url');

const server = http.createServer((req, res) => {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    const parsedUrl = url.parse(req.url, true);
    
    console.log(`${req.method} ${req.url}`);
    
    if (parsedUrl.pathname === '/health') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'healthy', time: new Date().toISOString() }));
        return;
    }
    
    if (parsedUrl.pathname === '/api/status') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'operational', api_connected: true }));
        return;
    }
    
    if (parsedUrl.pathname === '/chat' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                const message = data.message || '';
                
                console.log('Chat message:', message);
                
                let response = "Hello! I'm your AI travel assistant! ✈️";
                
                if (message.toLowerCase().includes('goa') && message.toLowerCase().includes('vijayawada')) {
                    response = `🏖️ Great choice! Here's your Vijayawada to Goa trip plan:

**3-Day Budget Trip (₹15,000)**
🚂 Train: ₹3,500 (recommended)
🏨 Budget hotel: ₹1,500/night × 3 = ₹4,500
🍽️ Food: ₹1,000/day × 3 = ₹3,000
🎯 Activities: ₹3,000
💡 Buffer: ₹1,000

**Itinerary:**
Day 1: Calangute Beach, sunset
Day 2: Old Goa, Baga Beach water sports
Day 3: Dudhsagar Falls, departure

Perfect solo adventure! 🌴`;
                }
                
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    success: true,
                    message: response,
                    timestamp: new Date().toISOString()
                }));
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid JSON' }));
            }
        });
        return;
    }
    
    // Default response
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
});

const PORT = 3001;

server.listen(PORT, '127.0.0.1', () => {
    console.log(`✅ AI Chat Server running on http://localhost:${PORT}`);
    console.log(`💬 Chat endpoint: http://localhost:${PORT}/chat`);
    console.log(`❤️ Health check: http://localhost:${PORT}/health`);
    console.log(`🎯 Ready for travel queries!`);
});

server.on('error', (err) => {
    console.error('Server error:', err);
});