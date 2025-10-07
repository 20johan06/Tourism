# TravelEase AI Chat Assistant

A complete AI chatbot system integrated with Google Generative AI (Gemini) for travel assistance and recommendations.

## Features

✅ **Google Gemini AI Integration** - Powered by Google's latest AI model  
✅ **Production-Ready Backend** - Node.js + Express with comprehensive error handling  
✅ **Modern Frontend** - Responsive chat interface with real-time messaging  
✅ **Travel-Focused** - Specialized for travel planning, recommendations, and assistance  
✅ **Error Handling** - Robust error management for API failures, rate limits, and invalid inputs  
✅ **Real-time Chat** - Instant responses with typing indicators and loading states  
✅ **Integrated Navigation** - Linked to the main TravelEase website  

## Quick Start

### 1. Install Dependencies
```bash
npm install @google/generative-ai
```

### 2. Start the Server
```bash
# Option 1: Use the batch file (Windows)
start-ai-chat.bat

# Option 2: Run directly
node ai-chat-server.js
```

### 3. Access the Chat
- **Server**: http://localhost:3000
- **Chat Interface**: http://localhost:3000/ai-chat-assistant.html
- **API Endpoint**: http://localhost:3000/chat

## API Documentation

### Chat Endpoint

**POST** `/chat`

Send a message to the AI assistant and receive a response.

**Request Body:**
```json
{
  "message": "Plan a 5-day trip to Paris"
}
```

**Success Response:**
```json
{
  "success": true,
  "message": "I'd be happy to help you plan a 5-day trip to Paris! Here's a suggested itinerary...",
  "timestamp": "2025-09-27T10:30:00.000Z",
  "model": "gemini-1.5-flash"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Invalid request format",
  "message": "Request body must contain a 'message' field with string value"
}
```

### Health Check Endpoint

**GET** `/health`

Check if the server is running properly.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-09-27T10:30:00.000Z",
  "uptime": 3600.123,
  "version": "1.0.0"
}
```

### API Status Endpoint

**GET** `/api/status`

Check if the Google Generative AI API is connected and working.

**Response:**
```json
{
  "status": "operational",
  "api_connected": true,
  "timestamp": "2025-09-27T10:30:00.000Z"
}
```

## File Structure

```
├── ai-chat-server.js          # Main server file with Gemini AI integration
├── ai-chat-assistant.html     # Frontend chat interface
├── start-ai-chat.bat         # Windows startup script
├── package.json              # Updated with AI dependencies
└── README-AI-CHAT.md         # This documentation
```

## Configuration

### API Key
The Google Generative AI API key is configured in `ai-chat-server.js`:
```javascript
const API_KEY = 'AIzaSyDqBIINw4l1WHzhCHFmNMblZ9Ie0u4HC0Q';
```

### Server Configuration
- **Port**: 3000 (configurable via environment variable)
- **Model**: gemini-1.5-flash
- **Max Message Length**: 5000 characters
- **Response Timeout**: Handled by Google AI SDK

### AI Configuration
```javascript
generationConfig: {
    temperature: 0.7,    // Creativity level
    topP: 0.8,          // Nucleus sampling
    topK: 40,           // Top-k sampling
    maxOutputTokens: 1000, // Max response length
}
```

## Error Handling

The system includes comprehensive error handling for:

- **Invalid API Key**: Returns 401 with clear error message
- **API Quota Exceeded**: Returns 429 with retry suggestion
- **Content Blocked**: Returns 400 for policy violations
- **Empty Messages**: Returns 400 validation error
- **Message Too Long**: Returns 400 with length limit
- **Network Issues**: Returns 500 with connection error
- **Invalid JSON**: Returns 400 with format error

## Security Features

- **Input Validation**: All user inputs are validated and sanitized
- **Rate Limiting**: API quota management
- **CORS Configuration**: Configurable cross-origin requests
- **Content Filtering**: Google AI's built-in safety filters
- **Error Sanitization**: Production errors don't expose sensitive data

## Frontend Features

### Chat Interface
- **Responsive Design**: Works on desktop and mobile
- **Real-time Messaging**: Instant message display
- **Typing Indicators**: Shows when AI is processing
- **Message History**: Maintains conversation context
- **Error Display**: User-friendly error messages
- **Status Notifications**: Connection and API status

### User Experience
- **Auto-scroll**: Messages automatically scroll into view
- **Enter to Send**: Press Enter to send messages
- **Textarea Auto-resize**: Input field expands with content
- **Loading States**: Visual feedback during API calls
- **Accessibility**: Proper ARIA labels and keyboard navigation

## Integration with TravelEase

### Navigation Integration
The AI Chat Assistant is integrated into the main TravelEase website:
- **Navigation Menu**: Direct link in the main navigation
- **Features Section**: Clickable feature card redirects to chat
- **Consistent Design**: Matches the TravelEase design system

### Travel-Specific Features
- **Context-Aware Responses**: Understands travel-related queries
- **Destination Recommendations**: Suggests places based on preferences
- **Budget Planning**: Helps with travel cost estimation
- **Cultural Information**: Provides local customs and etiquette
- **Safety Advice**: Location-specific safety recommendations

## Troubleshooting

### Common Issues

**Server won't start:**
- Check if port 3000 is available
- Verify Node.js is installed
- Run `npm install` to install dependencies

**AI not responding:**
- Check internet connection
- Verify API key is valid
- Check API quota limits
- View server logs for detailed errors

**Frontend connection issues:**
- Ensure server is running on localhost:3000
- Check browser console for JavaScript errors
- Verify CORS settings if accessing from different domain

### Development Mode

For development, you can enable detailed error logging:
```javascript
// In ai-chat-server.js, set NODE_ENV to development
process.env.NODE_ENV = 'development';
```

## Production Deployment

### Environment Variables
```bash
PORT=3000
NODE_ENV=production
GOOGLE_AI_API_KEY=your_api_key_here
```

### Security Considerations
- Use environment variables for API keys
- Configure CORS for your specific domain
- Set up rate limiting
- Use HTTPS in production
- Monitor API usage and costs

### Performance Optimization
- Implement response caching for common queries
- Set up request queuing for high traffic
- Monitor response times and optimize as needed
- Consider using a CDN for static assets

## Monitoring and Analytics

### Server Logs
The server logs all requests and errors:
- Request timestamps and endpoints
- Response times and status codes
- Error details and stack traces
- API usage statistics

### Health Monitoring
- `/health` endpoint for server status
- `/api/status` endpoint for AI service status
- Uptime tracking
- Error rate monitoring

## Support and Maintenance

### Regular Tasks
- Monitor API usage and costs
- Update dependencies regularly
- Review and rotate API keys
- Backup conversation logs if needed
- Monitor server performance

### API Limits
Google Generative AI has usage limits:
- Monitor your quota usage
- Implement graceful degradation
- Set up alerts for high usage
- Consider upgrading plans if needed

## License and Credits

- **TravelEase Platform**: Custom travel assistance platform
- **Google Generative AI**: Powered by Google's Gemini AI model
- **Frontend Framework**: Vanilla JavaScript with modern CSS
- **Backend Framework**: Node.js + Express

---

For technical support or questions, please refer to the main TravelEase documentation or contact the development team.