const express = require('express');
const path = require('path');
const app = express();
const PORT = 9000;

// Serve static files from current directory
app.use(express.static(__dirname));

// Main route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'multi-language-translator.html'));
});

// Translator route
app.get('/translator', (req, res) => {
    res.sendFile(path.join(__dirname, 'multi-language-translator.html'));
});

// Features route
app.get('/features', (req, res) => {
    res.sendFile(path.join(__dirname, 'features.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`🌐 Web Server running on http://localhost:${PORT}`);
    console.log(`🔗 Multi-Language Translator: http://localhost:${PORT}/translator`);
    console.log(`📱 Features Page: http://localhost:${PORT}/features`);
});