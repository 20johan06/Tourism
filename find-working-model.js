const { GoogleGenerativeAI } = require('@google/generative-ai');

async function listAvailableModels() {
    console.log('🔍 Checking available Google Gemini models...');
    console.log('=============================================');
    
    const API_KEY = 'AIzaSyDZq29MNSY8pfR-RYxgjyP_cbk6r11qs94';
    
    const modelsToTry = [
        'gemini-pro',
        'gemini-1.5-pro',
        'gemini-1.0-pro',
        'models/gemini-pro',
        'models/gemini-1.5-pro',
        'models/gemini-1.0-pro'
    ];
    
    const genAI = new GoogleGenerativeAI(API_KEY);
    
    for (const modelName of modelsToTry) {
        try {
            console.log(`\n🧪 Testing model: ${modelName}`);
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("Hello! Give me a brief travel tip.");
            const response = result.response.text();
            
            console.log(`✅ SUCCESS with ${modelName}!`);
            console.log(`🤖 Response: ${response.substring(0, 100)}...`);
            console.log(`\n🎯 WORKING MODEL FOUND: ${modelName}`);
            return modelName;
            
        } catch (error) {
            console.log(`❌ Failed with ${modelName}: ${error.message.substring(0, 80)}...`);
        }
    }
    
    console.log('\n❌ No working models found');
    return null;
}

listAvailableModels();
