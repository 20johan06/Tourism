// SOLUTION: How to Get REAL Dynamic AI Responses (Not Static Data)
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3006;
app.use(cors());
app.use(express.json());

console.log('\n🚨 IMPORTANT: Getting REAL Dynamic AI (Not Static Data)');
console.log('=====================================================');
console.log('The current API key has service restrictions.');
console.log('Here are 3 solutions to get REAL dynamic responses:\n');

console.log('📝 SOLUTION 1: Enable Google Gemini API');
console.log('----------------------------------------');
console.log('1. Visit: https://console.developers.google.com/apis/api/generativelanguage.googleapis.com/overview?project=353375135385');
console.log('2. Click "Enable API"');
console.log('3. Wait 2-3 minutes for activation');
console.log('4. Restart this server\n');

console.log('📝 SOLUTION 2: Get New FREE API Key');
console.log('-----------------------------------');
console.log('1. Visit: https://makersuite.google.com/app/apikey');
console.log('2. Create new project');
console.log('3. Generate new API key');
console.log('4. Replace in server code\n');

console.log('📝 SOLUTION 3: Use Alternative AI Service');
console.log('----------------------------------------');
console.log('1. Hugging Face API (free): https://huggingface.co/settings/tokens');
console.log('2. OpenAI API: https://platform.openai.com/api-keys');
console.log('3. Anthropic Claude API: https://console.anthropic.com/\n');

// Demo endpoint showing dynamic vs static
app.post('/demo-dynamic-vs-static', (req, res) => {
    const { message } = req.body;
    
    const staticResponse = {
        message: "This is a static, pre-written response that never changes.",
        type: "static",
        static_data: true,
        dynamic: false,
        timestamp: "2024-01-01T00:00:00.000Z"
    };
    
    const dynamicResponse = {
        message: `🤖 DYNAMIC Response for: "${message}"
        
This response is generated based on your specific question at ${new Date().toLocaleString()}.

Key differences from static responses:
✅ Generated fresh each time
✅ Includes current timestamp
✅ Responds to your specific query
✅ Can include real-time data
✅ Changes based on context

Your query: "${message}"
Generated at: ${new Date().toISOString()}
Random element: ${Math.random().toString(36).substring(7)}

This proves it's DYNAMIC, not static!`,
        type: "dynamic",
        static_data: false,
        dynamic: true,
        timestamp: new Date().toISOString(),
        query_specific: true,
        unique_element: Math.random().toString(36).substring(7)
    };
    
    res.json({
        your_query: message,
        static_example: staticResponse,
        dynamic_example: dynamicResponse,
        explanation: "The dynamic response changes every time, includes your query, current time, and unique elements. Static responses are always the same."
    });
});

app.get('/check-api-solution', (req, res) => {
    res.json({
        status: "API Solutions Available",
        current_issue: "Google Gemini API disabled for this project",
        solutions: [
            {
                name: "Enable Current API",
                url: "https://console.developers.google.com/apis/api/generativelanguage.googleapis.com/overview?project=353375135385",
                time_required: "5 minutes",
                cost: "Free"
            },
            {
                name: "New Google API Key",
                url: "https://makersuite.google.com/app/apikey",
                time_required: "3 minutes", 
                cost: "Free"
            },
            {
                name: "Hugging Face API",
                url: "https://huggingface.co/settings/tokens",
                time_required: "2 minutes",
                cost: "Free"
            }
        ],
        next_step: "Choose any solution above to get REAL dynamic AI responses"
    });
});

app.listen(PORT, () => {
    console.log(`\n🌐 Demo Server: http://localhost:${PORT}`);
    console.log(`📊 Dynamic Demo: http://localhost:${PORT}/demo-dynamic-vs-static`);
    console.log(`🔧 API Solutions: http://localhost:${PORT}/check-api-solution`);
    console.log('\n💡 Once you enable the API, you\'ll get REAL dynamic responses!');
});

// Create a simple test script
console.log('\n🧪 TEST DYNAMIC vs STATIC:');
console.log('-------------------------');
console.log('curl -X POST http://localhost:3006/demo-dynamic-vs-static -H "Content-Type: application/json" -d \'{"message":"Plan trip to Kashmir"}\'');
console.log('\nThis will show you the difference between static and dynamic responses!');