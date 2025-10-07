#!/usr/bin/env python3
"""
TravelEase AI Backend - Simple Flask Server
Handles AI feature initialization and responses
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import uuid
import datetime
import json

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for all domains

# Print startup message
print("🚀 Starting TravelEase AI Backend...")
print("🌐 Server starting on http://localhost:5001")
print("📖 API Endpoints:")
print("  POST /api/initialize-feature - Initialize AI features")
print("  GET /api/ai/health - Health check")

# Feature capabilities mapping
FEATURE_CAPABILITIES = {
    'ai-planner': {
        'name': 'AI Travel Planner',
        'capabilities': ['itinerary_generation', 'destination_recommendations', 'activity_suggestions'],
        'description': 'Create personalized travel itineraries using AI'
    },
    'emergency': {
        'name': 'Emergency Services',
        'capabilities': ['emergency_calling', 'location_sharing', 'contact_management'],
        'description': 'Quick access to emergency services and contacts'
    },
    'offline': {
        'name': 'Offline Support',
        'capabilities': ['map_download', 'offline_data', 'sync_management'],
        'description': 'Download and manage offline travel data'
    },
    'multilang': {
        'name': 'Multi-Language Support',
        'capabilities': ['language_translation', 'voice_commands', 'accessibility'],
        'description': 'Multi-language and accessibility features'
    },
    'diary': {
        'name': 'Digital Travel Diary',
        'capabilities': ['memory_capture', 'photo_organization', 'diary_export'],
        'description': 'Capture and organize your travel memories'
    },
    'budget': {
        'name': 'Budget Helper',
        'capabilities': ['expense_tracking', 'currency_conversion', 'budget_alerts'],
        'description': 'Manage your travel budget and expenses'
    },
    'chatbot': {
        'name': 'AI Travel Assistant',
        'capabilities': ['travel_qa', 'recommendations', 'real_time_help'],
        'description': '24/7 AI-powered travel assistance'
    }
}

@app.route('/api/ai/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'TravelEase AI Backend',
        'timestamp': datetime.datetime.now().isoformat(),
        'version': '1.0.0'
    })

@app.route('/api/initialize-feature', methods=['POST'])
def initialize_feature():
    """Initialize AI feature with user preferences"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        feature_id = data.get('featureId')
        user_preferences = data.get('userPreferences', {})
        
        if not feature_id:
            return jsonify({'error': 'Feature ID is required'}), 400
        
        if feature_id not in FEATURE_CAPABILITIES:
            return jsonify({'error': f'Unknown feature: {feature_id}'}), 404
        
        # Generate session ID
        session_id = str(uuid.uuid4())
        
        # Get feature info
        feature_info = FEATURE_CAPABILITIES[feature_id]
        
        # Create response
        response = {
            'success': True,
            'sessionId': session_id,
            'featureId': feature_id,
            'featureName': feature_info['name'],
            'capabilities': feature_info['capabilities'],
            'description': feature_info['description'],
            'userPreferences': user_preferences,
            'timestamp': datetime.datetime.now().isoformat(),
            'status': 'initialized',
            'message': f'{feature_info["name"]} has been successfully initialized!'
        }
        
        # Add feature-specific initialization data
        if feature_id == 'ai-planner':
            response['plannerData'] = {
                'suggestedDestinations': ['Goa', 'Kerala', 'Rajasthan', 'Himachal Pradesh'],
                'travelTips': ['Book flights early', 'Check weather conditions', 'Pack light'],
                'currentSeason': 'Winter - Great for travel!'
            }
        elif feature_id == 'emergency':
            response['emergencyData'] = {
                'emergencyNumbers': {
                    'police': '100',
                    'ambulance': '108',
                    'fire': '101',
                    'tourist_helpline': '1363'
                },
                'locationEnabled': True
            }
        elif feature_id == 'budget':
            response['budgetData'] = {
                'exchangeRates': {
                    'USD': 83.12,
                    'EUR': 90.45,
                    'GBP': 105.23
                },
                'budgetTips': ['Track daily expenses', 'Use local transport', 'Try street food']
            }
        elif feature_id == 'chatbot':
            response['chatbotData'] = {
                'welcomeMessage': 'Hello! I\'m your AI travel assistant. How can I help you today?',
                'availableTopics': ['Weather', 'Attractions', 'Food', 'Transportation', 'Culture'],
                'language': user_preferences.get('language', 'en-US')
            }
        
        return jsonify(response)
        
    except Exception as e:
        print(f"❌ Error initializing feature: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Internal server error',
            'message': str(e)
        }), 500

@app.route('/api/chat', methods=['POST'])
def chat_endpoint():
    """Handle chat messages"""
    try:
        data = request.get_json()
        message = data.get('message', '')
        
        # Simple AI responses
        responses = {
            'weather': 'The weather is pleasant today with clear skies. Perfect for sightseeing!',
            'food': 'I recommend trying the local cuisine! Street food is amazing and affordable.',
            'transport': 'Local buses and trains are the most economical way to travel around.',
            'places': 'There are many beautiful places to visit. What type of attractions interest you?',
            'help': 'I\'m here to help with your travel plans! Ask me about weather, places, food, or transportation.'
        }
        
        # Simple keyword matching
        response_text = responses.get('help', 'That\'s interesting! Let me help you with your travel plans.')
        
        for keyword, response in responses.items():
            if keyword in message.lower():
                response_text = response
                break
        
        return jsonify({
            'success': True,
            'response': response_text,
            'timestamp': datetime.datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

if __name__ == '__main__':
    try:
        app.run(host='0.0.0.0', port=5001, debug=True)
    except Exception as e:
        print(f"❌ Failed to start server: {e}")
