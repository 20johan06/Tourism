/**
 * Gemini AI Integration Setup Script
 * Helps configure and test the Gemini AI integration
 */

const fs = require('fs').promises;
const path = require('path');

class GeminiSetup {
    constructor() {
        this.apiKey = 'AIzaSyBsR3L65rO8YdwaTGHt3Q4E2wTpWGFchXg';
        this.setupComplete = false;
    }

    async run() {
        console.log('🚀 Gemini AI Integration Setup');
        console.log('================================\n');

        try {
            await this.checkEnvironment();
            await this.createEnvFile();
            await this.validateConfiguration();
            await this.testConnection();
            await this.generateUsageGuide();
            
            this.setupComplete = true;
            console.log('\n✅ Setup completed successfully!');
            console.log('\n🎯 Next Steps:');
            console.log('1. Open travel-gemini-integration.html in your browser');
            console.log('2. Test the chat interface and travel features');
            console.log('3. Check the complete demo at gemini-ai/examples/complete-demo.html');
            console.log('4. Review the documentation in gemini-ai/README.md');
            
        } catch (error) {
            console.error('❌ Setup failed:', error.message);
            process.exit(1);
        }
    }

    async checkEnvironment() {
        console.log('🔍 Checking environment...');
        
        // Check Node.js version
        const nodeVersion = process.version;
        const majorVersion = parseInt(nodeVersion.substring(1).split('.')[0]);
        
        if (majorVersion < 14) {
            throw new Error(`Node.js 14+ required. Current version: ${nodeVersion}`);
        }
        
        console.log(`   ✅ Node.js ${nodeVersion} (compatible)`);
        
        // Check required directories
        const requiredDirs = [
            'gemini-ai',
            'gemini-ai/config',
            'gemini-ai/services',
            'gemini-ai/components',
            'gemini-ai/utils',
            'gemini-ai/examples'
        ];
        
        for (const dir of requiredDirs) {
            try {
                await fs.access(dir);
                console.log(`   ✅ Directory: ${dir}`);
            } catch (error) {
                throw new Error(`Required directory missing: ${dir}`);
            }
        }
    }

    async createEnvFile() {
        console.log('\n📝 Creating environment configuration...');
        
        const envContent = `# Gemini AI Configuration
GEMINI_API_KEY=${this.apiKey}
GEMINI_MODEL=gemini-1.5-flash
GEMINI_TEMPERATURE=0.7
GEMINI_MAX_TOKENS=2048
GEMINI_TIMEOUT=30000

# Development Settings
NODE_ENV=development
DEBUG=true

# Rate Limiting
RATE_LIMIT_REQUESTS=60
RATE_LIMIT_TOKENS=32000

# Created by Gemini AI Setup Script
SETUP_DATE=${new Date().toISOString()}
`;

        try {
            await fs.writeFile('.env', envContent);
            console.log('   ✅ .env file created');
        } catch (error) {
            console.log('   ⚠️  Could not create .env file:', error.message);
        }
    }

    async validateConfiguration() {
        console.log('\n🔧 Validating configuration...');
        
        try {
            // Check if config file exists and is valid
            const configPath = path.join('gemini-ai', 'config', 'gemini-config.js');
            await fs.access(configPath);
            console.log('   ✅ Configuration file found');
            
            // Validate API key format
            if (this.apiKey && this.apiKey.startsWith('AIza')) {
                console.log('   ✅ API key format valid');
            } else {
                console.log('   ⚠️  API key format may be invalid');
            }
            
        } catch (error) {
            throw new Error(`Configuration validation failed: ${error.message}`);
        }
    }

    async testConnection() {
        console.log('\n🌐 Testing Gemini AI connection...');
        
        try {
            // Simple test using fetch (if available)
            const testUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.apiKey}`;
            
            const testPayload = {
                contents: [{
                    parts: [{ text: "Hello, this is a connection test." }]
                }],
                generationConfig: {
                    maxOutputTokens: 10
                }
            };

            console.log('   🔄 Sending test request...');
            
            if (typeof fetch !== 'undefined') {
                const response = await fetch(testUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(testPayload)
                });

                if (response.ok) {
                    console.log('   ✅ Connection test successful');
                } else {
                    console.log('   ⚠️  Connection test failed:', response.status);
                }
            } else {
                console.log('   ℹ️  Skipping connection test (fetch not available)');
            }
            
        } catch (error) {
            console.log('   ⚠️  Connection test error:', error.message);
        }
    }

    async generateUsageGuide() {
        console.log('\n📚 Generating usage guide...');
        
        const quickStartGuide = `# 🚀 Quick Start Guide - Gemini AI Integration

## Immediate Next Steps

### 1. Open the Integration Demo
\`\`\`bash
# Option A: Using Python
python -m http.server 8080
# Then open: http://localhost:8080/travel-gemini-integration.html

# Option B: Using Node.js
npx http-server -p 8080
# Then open: http://localhost:8080/travel-gemini-integration.html

# Option C: Direct file access
# Open travel-gemini-integration.html directly in your browser
\`\`\`

### 2. Test Basic Chat
1. Open the integration demo
2. Type a travel question like "Plan a weekend trip to Delhi"
3. Watch the AI provide detailed travel advice

### 3. Explore Features
- 🏝️ Destination Recommendations
- 📅 Itinerary Planning  
- 💰 Budget Planning
- 🌤️ Weather & Best Time
- 🎭 Local Culture & Customs

### 4. Advanced Testing
- Upload travel photos for AI analysis
- Test code generation for travel apps
- Try batch operations for multiple destinations

## Integration Examples

### Basic Chat Integration
\`\`\`javascript
// Initialize chat UI
const chatUI = new GeminiChatUI('container-id', {
    title: 'Travel Assistant',
    enableImageUpload: true,
    conversationId: 'travel-session'
});
\`\`\`

### Programmatic Usage
\`\`\`javascript
// Get travel recommendations
const response = await GeminiServiceManager.smartChat(
    "Recommend budget-friendly destinations in India",
    { systemPrompt: "You are a travel expert specializing in India." }
);
\`\`\`

### Image Analysis
\`\`\`javascript
// Analyze travel photos
const analysis = await GeminiServiceManager.multiModalAnalysis(
    "Identify this landmark and provide travel tips",
    imageData
);
\`\`\`

## Configuration Options

### Environment Variables
\`\`\`bash
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-1.5-flash
GEMINI_TEMPERATURE=0.7
\`\`\`

### Custom Configuration
\`\`\`javascript
geminiConfig.updateConfig({
    generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 1000
    }
});
\`\`\`

## Troubleshooting

### Common Issues
1. **API Key Error**: Ensure GEMINI_API_KEY is set correctly
2. **Connection Failed**: Check internet connection and API key validity
3. **Rate Limiting**: Reduce request frequency or implement delays

### Debug Mode
\`\`\`javascript
// Enable debug logging
geminiConfig.updateConfig({ debug: true });
\`\`\`

### Health Check
\`\`\`javascript
// Check service status
const status = await GeminiServiceManager.getHealthStatus();
console.log('Service status:', status);
\`\`\`

## Next Steps

1. **Customize for Your Needs**: Modify prompts and UI to match your travel app
2. **Add More Features**: Integrate with booking APIs, maps, weather services
3. **Production Setup**: Configure proper error handling and monitoring
4. **Scale Up**: Implement batch processing for high-volume usage

---
Generated by Gemini AI Setup Script
Date: ${new Date().toLocaleString()}
`;

        try {
            await fs.writeFile('GEMINI_QUICK_START.md', quickStartGuide);
            console.log('   ✅ Quick start guide created: GEMINI_QUICK_START.md');
        } catch (error) {
            console.log('   ⚠️  Could not create quick start guide:', error.message);
        }
    }
}

// Run setup if this file is executed directly
if (require.main === module) {
    const setup = new GeminiSetup();
    setup.run().catch(console.error);
}

module.exports = GeminiSetup;