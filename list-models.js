const { GoogleGenerativeAI } = require('@google/generative-ai');

async function listModels() {
    console.log('🔍 Listing Available Google AI Models');
    console.log('=====================================');

    const API_KEY = 'AIzaSyDqBIINw4l1WHzhCHFmNMblZ9Ie0u4HC0Q';
    
    try {
        const genAI = new GoogleGenerativeAI(API_KEY);
        
        // Try to list models
        const models = await genAI.listModels();
        
        console.log('✅ Available models:');
        models.forEach((model, index) => {
            console.log(`${index + 1}. ${model.name}`);
            console.log(`   Display Name: ${model.displayName}`);
            console.log(`   Description: ${model.description}`);
            console.log('   ---');
        });
        
    } catch (error) {
        console.error('❌ Failed to list models:', error.message);
        
        // Try with a basic model that should exist
        console.log('\n🔄 Trying with basic text generation...');
        
        try {
            const genAI = new GoogleGenerativeAI(API_KEY);
            const model = genAI.getGenerativeModel({ model: "text-bison-001" });
            
            const result = await model.generateContent("Hello");
            console.log('✅ Basic model works:', result.response.text());
            
        } catch (innerError) {
            console.error('❌ Basic model also failed:', innerError.message);
            
            // Check if it's an API key issue
            if (innerError.message.includes('API_KEY') || innerError.message.includes('403')) {
                console.log('\n💡 SOLUTION: The API key might be invalid or expired');
                console.log('   1. Verify the API key is correct');
                console.log('   2. Check if the API key has proper permissions');
                console.log('   3. Ensure the Generative AI API is enabled in Google Cloud');
            } else if (innerError.message.includes('404')) {
                console.log('\n💡 SOLUTION: Model not found');
                console.log('   1. Try using "gemini-pro" or "text-bison-001"');
                console.log('   2. Check Google AI documentation for available models');
            }
        }
    }
}

listModels();