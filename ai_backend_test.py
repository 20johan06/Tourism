#!/usr/bin/env python3
"""
TravelEase AI Backend - Simple Test Version
A lightweight Flask server for testing AI integration
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import time
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000", "http://localhost:3004", "http://127.0.0.1:3000"])

# Simple AI responses for testing
FALLBACK_RESPONSES = {
    'travel-planner': {
        'itinerary': 'Welcome to TravelEase AI! I can help you plan amazing trips. Please provide your destination, budget, and travel dates for personalized recommendations.',
        'model_used': 'TravelEase Assistant'
    },
    'chat-assistant': {
        'response': 'Hello! I\'m your TravelEase AI assistant. I can help with travel planning, recommendations, and answer questions about destinations worldwide.',
        'model_used': 'TravelEase Assistant'
    },
    'language-translate': {
        'translation': 'Translation feature is ready! Please provide text to translate between languages.',
        'model_used': 'TravelEase Translator'
    },
    'recommendations': {
        'recommendations': 'I can provide personalized travel recommendations! Tell me your location, interests, and budget for tailored suggestions.',
        'model_used': 'TravelEase Recommender'
    }
}

@app.route('/api/ai/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'success': True,
        'status': 'healthy',
        'message': 'TravelEase AI Backend is running',
        'timestamp': time.time()
    })

@app.route('/api/ai/models/status', methods=['GET'])
def models_status():
    """Get status of AI models"""
    return jsonify({
        'success': True,
        'data': {
            'status': 'active',
            'active_models': 1,
            'total_models': 1,
            'uptime': '5 minutes',
            'models': {
                'travelease-assistant': 'active'
            }
        }
    })

@app.route('/api/ai/travel-planner', methods=['POST'])
def travel_planner():
    """AI Travel Planner endpoint"""
    try:
        data = request.get_json()
        input_text = data.get('input', '')
        preferences = data.get('preferences', {})
        
        logger.info(f"Travel planning request: {input_text}")
        
        # Simulate AI processing
        time.sleep(1)
        
        response = FALLBACK_RESPONSES['travel-planner'].copy()
        if input_text:
            response['itinerary'] = f"Based on your request '{input_text}', here's a personalized travel plan:\n\n✈️ Day 1-3: Explore main attractions\n🏨 Accommodation: Budget-friendly options\n🍽️ Local cuisine recommendations\n📍 Must-visit landmarks\n\nFor detailed planning, please provide more specific preferences!"
        
        return jsonify({
            'success': True,
            'data': response
        })
        
    except Exception as e:
        logger.error(f"Travel planner error: {e}")
        return jsonify({
            'success': False,
            'error': 'Travel planning service temporarily unavailable'
        }), 500

@app.route('/api/ai/chat-assistant', methods=['POST'])
def chat_assistant():
    """AI Chat Assistant endpoint"""
    try:
        data = request.get_json()
        message = data.get('message', '')
        history = data.get('history', [])
        
        logger.info(f"Chat request: {message}")
        
        # Simulate AI processing
        time.sleep(0.5)
        
        response = FALLBACK_RESPONSES['chat-assistant'].copy()
        if message:
            # Simple keyword-based responses
            if 'kerala' in message.lower():
                response['response'] = "Kerala is beautiful! Best time to visit is October to March. Don't miss the backwaters, hill stations like Munnar, and beaches in Kovalam. Would you like specific recommendations for activities or accommodations?"
            elif 'rajasthan' in message.lower():
                response['response'] = "Rajasthan is amazing in winter! Visit Jaipur's palaces, Udaipur's lakes, and Jaisalmer's desert. The weather is perfect from November to February. What type of experience are you looking for - heritage, adventure, or cultural?"
            elif 'budget' in message.lower():
                response['response'] = "I can help you plan a budget-friendly trip! What's your approximate budget and destination? I'll suggest cost-effective accommodations, local transport, and free/low-cost attractions."
            else:
                response['response'] = f"That's a great question about '{message}'! I'm here to help with all your travel needs. Could you provide more details so I can give you personalized recommendations?"
        
        return jsonify({
            'success': True,
            'data': response
        })
        
    except Exception as e:
        logger.error(f"Chat assistant error: {e}")
        return jsonify({
            'success': False,
            'error': 'Chat service temporarily unavailable'
        }), 500

@app.route('/api/ai/language-translate', methods=['POST'])
def language_translate():
    """AI Language Translation endpoint"""
    try:
        data = request.get_json()
        text = data.get('text', '')
        target_language = data.get('target_language', 'Hindi')
        
        logger.info(f"Translation request: {text} -> {target_language}")
        
        # Simulate AI processing
        time.sleep(0.5)
        
        # Simple example translations
        translations = {
            'hello': {'Hindi': 'नमस्ते', 'Tamil': 'வணக்கம்', 'Bengali': 'নমস্কার'},
            'thank you': {'Hindi': 'धन्यवाद', 'Tamil': 'நன்றி', 'Bengali': 'ধন্যবাদ'},
            'where is the hospital': {'Hindi': 'अस्पताल कहाँ है', 'Tamil': 'மருத்துவமனை எங்கே', 'Bengali': 'হাসপাতাল কোথায়'}
        }
        
        translated_text = text
        for phrase, trans in translations.items():
            if phrase in text.lower() and target_language in trans:
                translated_text = trans[target_language]
                break
        
        return jsonify({
            'success': True,
            'data': {
                'translation': translated_text,
                'source_language': 'English',
                'target_language': target_language,
                'model_used': 'TravelEase Translator'
            }
        })
        
    except Exception as e:
        logger.error(f"Translation error: {e}")
        return jsonify({
            'success': False,
            'error': 'Translation service temporarily unavailable'
        }), 500

@app.route('/api/ai/recommendations', methods=['POST'])
def recommendations():
    """AI Recommendations endpoint"""
    try:
        data = request.get_json()
        location = data.get('location', '')
        interests = data.get('interests', [])
        budget = data.get('budget', '')
        
        logger.info(f"Recommendations request: {location}, {interests}, {budget}")
        
        # Simulate AI processing
        time.sleep(1)
        
        recommendations_text = f"Based on your interest in {location}, here are my top recommendations:\n\n"
        
        if 'kerala' in location.lower():
            recommendations_text += "🌴 Kerala Highlights:\n• Backwater cruise in Alleppey\n• Tea plantations in Munnar\n• Beach relaxation in Kovalam\n• Spice gardens in Thekkady\n• Traditional Kathakali performances"
        elif 'goa' in location.lower():
            recommendations_text += "🏖️ Goa Must-Do:\n• Beach hopping (Baga, Calangute, Palolem)\n• Old Goa churches and heritage sites\n• Water sports and nightlife\n• Local feni tasting\n• Spice plantation tours"
        else:
            recommendations_text += "✨ General Travel Tips:\n• Research local customs and traditions\n• Try authentic local cuisine\n• Visit during shoulder season for better prices\n• Book accommodations in advance\n• Keep emergency contacts handy"
        
        return jsonify({
            'success': True,
            'data': {
                'recommendations': recommendations_text,
                'location': location,
                'model_used': 'TravelEase Recommender'
            }
        })
        
    except Exception as e:
        logger.error(f"Recommendations error: {e}")
        return jsonify({
            'success': False,
            'error': 'Recommendations service temporarily unavailable'
        }), 500

@app.route('/', methods=['GET'])
def root():
    """Root endpoint with API documentation"""
    return jsonify({
        'service': 'TravelEase AI Backend',
        'status': 'running',
        'version': '1.0.0',
        'endpoints': {
            'health': 'GET /api/ai/health',
            'models_status': 'GET /api/ai/models/status',
            'travel_planner': 'POST /api/ai/travel-planner',
            'chat_assistant': 'POST /api/ai/chat-assistant',
            'language_translate': 'POST /api/ai/language-translate',
            'recommendations': 'POST /api/ai/recommendations'
        }
    })

if __name__ == '__main__':
    print("🚀 Starting TravelEase AI Backend (Test Version)...")
    print("🌐 Server will be available at http://localhost:5001")
    print("📖 API Documentation at http://localhost:5001")
    print("✨ Ready for testing!")
    
    app.run(
        host='0.0.0.0',
        port=5001,
        debug=True,
        threaded=True
    )