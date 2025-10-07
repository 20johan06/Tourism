# Quick Start Guide - TravelEase AI Chatbot

## 🚀 Installation & Setup

### Step 1: Install Dependencies
```bash
npm install @google/generative-ai
```
✅ **COMPLETED** - Google Generative AI package installed

### Step 2: Start the Server
```bash
node ai-chat-server.js
```

You should see:
```
==================================================
🚀 TravelEase AI Chat Server Started
==================================================
📡 Server running on: http://localhost:3000
🤖 AI Chat endpoint: http://localhost:3000/chat
💚 Health check: http://localhost:3000/health
📊 API status: http://localhost:3000/api/status
==================================================
Press Ctrl+C to stop the server
```

### Step 3: Access the Chat
Open your browser and navigate to:
- **Main Website**: http://localhost:3000 (serves index.html.html)
- **AI Chat Interface**: http://localhost:3000/ai-chat-assistant.html

## 🎯 How to Use

### From Main Website
1. Go to http://localhost:3000
2. Click on "AI Chat" in the navigation menu
3. OR click on the "AI Travel Assistant" feature card

### Direct Chat Access
1. Go to http://localhost:3000/ai-chat-assistant.html
2. Type your travel questions in the chat box
3. Press Enter or click Send

### Example Questions
- "Plan a 5-day trip to Paris"
- "What's the best time to visit Japan?"
- "Budget-friendly attractions in Mumbai"
- "Local customs in Thailand"
- "Safe travel tips for solo travelers"

## 🔧 API Usage

### Chat Endpoint
**POST** http://localhost:3000/chat

```json
{
  "message": "Your travel question here"
}
```

### Health Check
**GET** http://localhost:3000/health

### API Status
**GET** http://localhost:3000/api/status

## 📋 Features Implemented

✅ **Backend Server** (ai-chat-server.js)
- Node.js + Express
- Google Gemini AI integration
- Comprehensive error handling
- Health monitoring endpoints
- CORS support
- Request logging

✅ **Frontend Interface** (ai-chat-assistant.html)
- Modern responsive design
- Real-time chat interface
- Typing indicators
- Error handling
- Status notifications
- Mobile-friendly

✅ **Integration**
- Added to main navigation menu
- Feature card links to chat
- Consistent design with TravelEase theme

✅ **Configuration**
- API key configured: AIzaSyDqBIINw4l1WHzhCHFmNMblZ9Ie0u4HC0Q
- Model: gemini-1.5-flash
- Travel-focused prompts
- Production-ready error handling

## 🏗️ Files Created/Modified

### New Files:
- `ai-chat-server.js` - Main server with Gemini AI
- `ai-chat-assistant.html` - Chat interface (updated)
- `start-ai-chat.bat` - Windows startup script
- `test-ai-chat.js` - API testing script
- `README-AI-CHAT.md` - Complete documentation
- `QUICK-START.md` - This guide

### Modified Files:
- `package.json` - Added @google/generative-ai dependency
- `index.html.html` - Added AI Chat navigation link and updated feature card

## 🎨 Design Features

- **Consistent Theme**: Matches TravelEase color scheme (primary: #2563eb, secondary: #06b6d4)
- **Responsive Design**: Works on desktop and mobile
- **Modern UI**: Clean, professional appearance
- **User-Friendly**: Intuitive chat interface with helpful prompts
- **Accessibility**: Proper ARIA labels and keyboard navigation

## 🛠️ Technical Specifications

- **Backend**: Node.js 18+, Express 4.18+
- **AI Model**: Google Gemini 1.5 Flash
- **Frontend**: Vanilla JavaScript, Modern CSS
- **API Format**: RESTful JSON
- **Error Handling**: Comprehensive with user-friendly messages
- **Security**: Input validation, API key protection, CORS configuration

## 🔍 Troubleshooting

**Server won't start:**
- Check if port 3000 is available
- Ensure Node.js is installed
- Run `npm install` to install dependencies

**Chat not responding:**
- Verify server is running
- Check browser console for errors
- Ensure internet connection for API calls

**API errors:**
- Check API key validity
- Monitor API quota usage
- Review server logs for details

## 🎯 Next Steps

1. **Start the server**: `node ai-chat-server.js`
2. **Open browser**: Navigate to http://localhost:3000
3. **Test chat**: Click "AI Chat" in navigation
4. **Ask questions**: Start with "Hello! Can you help me plan a trip?"

## 📞 Support

For technical issues:
1. Check server logs for error details
2. Review browser console for frontend errors
3. Verify API key and internet connection
4. Consult README-AI-CHAT.md for detailed documentation

---

**Your AI-powered travel chatbot is ready to use! 🤖✈️**