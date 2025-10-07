const express = require('express');
const path = require('path');
const app = express();

// Middleware
app.use(express.json());
app.use(express.static(__dirname));

// Enable CORS
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    next();
});

// Routes
app.get('/health', (req, res) => {
    console.log('Health check');
    res.json({ status: 'healthy', time: new Date().toISOString() });
});

app.get('/api/status', (req, res) => {
    console.log('Status check');
    res.json({ status: 'operational', api_connected: true });
});

app.post('/chat', (req, res) => {
    console.log('Chat request:', req.body);
    const message = req.body?.message || '';
    
    let response = "Hello! I'm your AI travel assistant. How can I help you plan your trip?";
    
    if (message.toLowerCase().includes('paris')) {
        response = "Paris is amazing! 🗼 Visit the Eiffel Tower, Louvre Museum, and enjoy French cuisine. Best time: April-June or September-October.";
    }
    
    res.json({
        success: true,
        message: response,
        timestamp: new Date().toISOString()
    });
});

const PORT = 3000;
const server = app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`💬 Chat: http://localhost:${PORT}/chat`);
    console.log(`❤️ Health: http://localhost:${PORT}/health`);
});

// Prevent server from closing on small errors
server.on('error', (err) => {
    console.error('Server error:', err);
});

console.log('Server starting...');