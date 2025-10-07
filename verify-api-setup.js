const { GoogleGenerativeAI } = require('@google/generative-ai');

async function checkAPIKeyAndModels() {
    console.log('🔍 Comprehensive API Key and Model Test');
    console.log('======================================');
    
    const API_KEY = 'AIzaSyDZq29MNSY8pfR-RYxgjyP_cbk6r11qs94';
    
    try {
        console.log('📡 Initializing Google Generative AI...');
        const genAI = new GoogleGenerativeAI(API_KEY);
        
        // Try the most common working model
        console.log('🧪 Testing with gemini-pro (most common working model)...');
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        
        // Simple test with minimal configuration
        const prompt = "Say hello briefly";
        console.log('📝 Sending simple test message...');
        
        const result = await model.generateContent(prompt);
        const response = result.response.text();
        
        console.log('✅ SUCCESS! API key is working!');
        console.log('🤖 AI Response:', response);
        console.log('🎯 Working Model: gemini-pro');
        
        return 'gemini-pro';
        
    } catch (error) {
        console.error('❌ Test failed with error:', error.message);
        
        // Try to diagnose the issue
        if (error.message.includes('API_KEY_INVALID')) {
            console.log('🔑 Issue: API key is invalid');
            console.log('💡 Solution: Check if the API key is correct and active');
        } else if (error.message.includes('PERMISSION_DENIED')) {
            console.log('🚫 Issue: Permission denied');
            console.log('💡 Solution: Make sure Generative AI API is enabled in Google Cloud Console');
        } else if (error.message.includes('QUOTA_EXCEEDED')) {
            console.log('📊 Issue: API quota exceeded');
            console.log('💡 Solution: Wait for quota reset or upgrade your plan');
        } else if (error.message.includes('404') || error.message.includes('not found')) {
            console.log('🔍 Issue: Model not found');
            console.log('💡 Solution: Using alternative model name');
            
            // Try alternative model names
            const alternatives = ['gemini-1.5-flash', 'gemini-1.5-pro-latest', 'gemini-pro-latest'];
            for (const modelName of alternatives) {
                try {
                    console.log(`🧪 Trying alternative: ${modelName}`);
                    const altModel = genAI.getGenerativeModel({ model: modelName });
                    const altResult = await altModel.generateContent("Hello");
                    const altResponse = altResult.response.text();
                    
                    console.log(`✅ SUCCESS with ${modelName}!`);
                    console.log('🤖 Response:', altResponse);
                    return modelName;
                } catch (altError) {
                    console.log(`❌ ${modelName} failed:`, altError.message.substring(0, 50) + '...');
                }
            }
        } else {
            console.log('🌐 Issue: Network or connection problem');
            console.log('💡 Solution: Check internet connection and firewall settings');
        }
        
        return null;
    }
}

checkAPIKeyAndModels().then(workingModel => {
    if (workingModel) {
        console.log(`\n🎉 CONFIGURATION READY!`);
        console.log(`✅ API Key: Valid and working`);
        console.log(`✅ Model: ${workingModel}`);
        console.log(`\n🚀 Next step: Start the real-time AI server!`);
    } else {
        console.log(`\n❌ SETUP INCOMPLETE`);
        console.log(`🔧 Please check your API key and try again`);
    }
});