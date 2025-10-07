# Google AI API Key Setup Guide

## 🔑 How to Get a Valid Google Generative AI API Key

The current API key appears to be invalid or expired. Here's how to get a working one:

### Step 1: Go to Google AI Studio
1. Visit: https://makersuite.google.com/app/apikey
2. Sign in with your Google account

### Step 2: Create API Key
1. Click "Create API Key"
2. Select a Google Cloud project (or create a new one)
3. Copy the generated API key

### Step 3: Enable the API
1. Go to Google Cloud Console: https://console.cloud.google.com/
2. Navigate to "APIs & Services" > "Library"
3. Search for "Generative Language API"
4. Click on it and press "Enable"

### Step 4: Update the Server
Replace the API key in both files:
- `ai-chat-server.js` (line 14)
- `test-google-ai.js` (line 8)

```javascript
const API_KEY = 'YOUR_NEW_API_KEY_HERE';
```

## 🆓 Free Tier Limits
- **Free requests**: 60 requests per minute
- **Free tokens**: Up to 32k tokens per minute
- **Models available**: gemini-pro, gemini-pro-vision

## 💰 Pricing (if you exceed free tier)
- **Input tokens**: $0.00025 per 1K tokens
- **Output tokens**: $0.0005 per 1K tokens

## 🔧 Supported Models (as of 2024)
Try these model names:
- `gemini-pro` - Text generation
- `gemini-pro-vision` - Text + image input
- `gemini-1.5-pro` - Enhanced model (may require payment)

## 🚀 Quick Test
After getting your API key, run:
```bash
node test-google-ai.js
```

## 🔄 Fallback Solution
If you can't get a Google AI API key right now, use the mock server:
```bash
node ai-chat-mock-server.js
```

The mock server provides intelligent travel responses without requiring an API key!

## 🛡️ Security Notes
- Keep your API key private
- Don't commit it to version control
- Use environment variables in production:
  ```javascript
  const API_KEY = process.env.GOOGLE_AI_API_KEY;
  ```

## 📞 Support
If you're still having issues:
1. Check Google AI Studio status
2. Verify your Google Cloud project settings
3. Ensure billing is set up (for paid features)
4. Contact Google Cloud support

---

**For now, use the mock server for a fully working demo!** 🎯