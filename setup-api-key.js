/**
 * Google Gemini API Key Setup Utility
 * Helps you get and configure a valid API key for real-time AI responses
 */

const readline = require('readline');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

console.log('\n🔑 Google Gemini API Key Setup Utility');
console.log('======================================');
console.log('\n📋 Steps to get your FREE API key:');
console.log('1. Visit: https://makersuite.google.com/app/apikey');
console.log('2. Sign in with your Google account');
console.log('3. Click "Create API Key"');
console.log('4. Copy the generated API key');
console.log('5. Paste it below when prompted');
console.log('\n💡 The API key is FREE with generous usage limits!');
console.log('====================================== \n');

async function setupAPIKey() {
    return new Promise((resolve) => {
        rl.question('🔑 Enter your Google Gemini API key: ', async (apiKey) => {
            if (!apiKey || apiKey.trim().length === 0) {
                console.log('❌ No API key provided. Exiting...');
                rl.close();
                return;
            }

            const trimmedKey = apiKey.trim();
            
            console.log('\n🧪 Testing API key...');
            
            try {
                const genAI = new GoogleGenerativeAI(trimmedKey);
                const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
                
                // Test the API key with a simple request
                const result = await model.generateContent("Say hello briefly");
                const response = result.response.text();
                
                console.log('✅ API key is valid!');
                console.log('🤖 Test response:', response);
                
                // Update the real-time server file
                const serverFile = 'real-time-ai-server.js';
                let serverContent = fs.readFileSync(serverFile, 'utf8');
                
                // Replace the placeholder API key
                serverContent = serverContent.replace(
                    'YOUR_GOOGLE_GEMINI_API_KEY_HERE',
                    trimmedKey
                );
                
                fs.writeFileSync(serverFile, serverContent);
                
                console.log('\n✅ Configuration Complete!');
                console.log('📝 API key has been saved to real-time-ai-server.js');
                console.log('\n🚀 Next steps:');
                console.log('1. Run: node real-time-ai-server.js');
                console.log('2. The AI chatbot will now provide real-time responses!');
                console.log('\n💡 Your chatbot now uses Google Gemini AI for dynamic, intelligent responses');
                
            } catch (error) {
                console.log('❌ API key test failed:', error.message);
                
                if (error.message.includes('API_KEY')) {
                    console.log('\n💡 Common issues:');
                    console.log('- Make sure you copied the complete API key');
                    console.log('- Check that Generative AI API is enabled in Google Cloud Console');
                    console.log('- Verify the API key hasn\'t expired');
                } else if (error.message.includes('quota')) {
                    console.log('\n💡 Quota exceeded. Try again later or check your Google Cloud billing.');
                } else {
                    console.log('\n💡 Please check your internet connection and try again.');
                }
                
                console.log('\n🔄 You can run this setup again: node setup-api-key.js');
            }
            
            rl.close();
            resolve();
        });
    });
}

// Create a backup configuration file
function createBackupConfig(apiKey) {
    const config = {
        googleApiKey: apiKey,
        createdAt: new Date().toISOString(),
        version: '1.0.0'
    };
    
    fs.writeFileSync('.ai-config.json', JSON.stringify(config, null, 2));
    console.log('📄 Backup configuration saved to .ai-config.json');
}

async function main() {
    await setupAPIKey();
}

// Handle Ctrl+C gracefully
process.on('SIGINT', () => {
    console.log('\n\n🔄 Setup cancelled by user');
    rl.close();
    process.exit(0);
});

main().catch(console.error);