"""
TravelEase AI Backend - Python Flask Server with LLM Integration
Supports multiple AI models for travel planning and assistance
"""

from flask import Flask, request, jsonify, session
from flask_cors import CORS
import os
import json
import datetime
from typing import Dict, List, Optional
import logging

# LLM Model Imports
try:
    import openai
    OPENAI_AVAILABLE = True
except ImportError:
    OPENAI_AVAILABLE = False

try:
    from transformers import pipeline, AutoTokenizer, AutoModelForCausalLM
    import torch
    TRANSFORMERS_AVAILABLE = True
except ImportError:
    TRANSFORMERS_AVAILABLE = False

try:
    import google.generativeai as genai
    GEMINI_AVAILABLE = True
except ImportError:
    GEMINI_AVAILABLE = False

# Initialize Flask app
app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', 'travel-ease-ai-secret-key-2025')
CORS(app, origins=['http://localhost:3000', 'http://localhost:5500', 'http://127.0.0.1:5500'])

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class TravelAIModels:
    """Manages multiple LLM models for different travel features"""
    
    def __init__(self):
        self.models = {}
        self.initialize_models()
    
    def initialize_models(self):
        """Initialize available AI models"""
        logger.info("🤖 Initializing AI models...")
        
        # OpenAI GPT Models
        if OPENAI_AVAILABLE and os.environ.get('OPENAI_API_KEY'):
            openai.api_key = os.environ.get('OPENAI_API_KEY')
            self.models['gpt'] = {
                'name': 'OpenAI GPT-4',
                'type': 'openai',
                'available': True,
                'capabilities': ['planning', 'chat', 'translation', 'recommendations']
            }
            logger.info("✅ OpenAI GPT-4 initialized")
        
        # Google Gemini
        if GEMINI_AVAILABLE and os.environ.get('GEMINI_API_KEY'):
            genai.configure(api_key=os.environ.get('GEMINI_API_KEY'))
            self.models['gemini'] = {
                'name': 'Google Gemini Pro',
                'type': 'gemini',
                'available': True,
                'capabilities': ['planning', 'chat', 'translation', 'recommendations']
            }
            logger.info("✅ Google Gemini Pro initialized")
        
        # Local Transformers Models
        if TRANSFORMERS_AVAILABLE:
            try:
                # Lightweight model for travel assistance
                self.models['local_chat'] = {
                    'name': 'DialoGPT Travel Assistant',
                    'type': 'local',
                    'model': pipeline('text-generation', 
                                    model='microsoft/DialoGPT-medium',
                                    device=0 if torch.cuda.is_available() else -1),
                    'available': True,
                    'capabilities': ['chat', 'basic_planning']
                }
                logger.info("✅ Local DialoGPT model initialized")
                
                # Travel-specific model (you can replace with fine-tuned models)
                self.models['travel_planner'] = {
                    'name': 'Travel Planning Assistant',
                    'type': 'local',
                    'model': pipeline('text-generation',
                                    model='gpt2',
                                    device=0 if torch.cuda.is_available() else -1),
                    'available': True,
                    'capabilities': ['planning', 'recommendations']
                }
                logger.info("✅ Travel Planning model initialized")
                
            except Exception as e:
                logger.error(f"❌ Error initializing local models: {e}")
        
        # Fallback rule-based system
        self.models['fallback'] = {
            'name': 'Rule-based Travel Assistant',
            'type': 'fallback',
            'available': True,
            'capabilities': ['basic_chat', 'emergency', 'currency']
        }
        logger.info("✅ Fallback system initialized")
        
        logger.info(f"🎯 Total models initialized: {len(self.models)}")

    def get_best_model_for_task(self, task: str) -> Optional[Dict]:
        """Select the best available model for a specific task"""
        task_priority = {
            'planning': ['gpt', 'gemini', 'travel_planner', 'fallback'],
            'chat': ['gpt', 'gemini', 'local_chat', 'fallback'],
            'translation': ['gpt', 'gemini', 'fallback'],
            'recommendations': ['gpt', 'gemini', 'travel_planner', 'fallback'],
            'emergency': ['fallback'],
            'currency': ['fallback']
        }
        
        priorities = task_priority.get(task, ['fallback'])
        
        for model_key in priorities:
            if model_key in self.models and self.models[model_key]['available']:
                return {'key': model_key, **self.models[model_key]}
        
        return None

    async def generate_response(self, task: str, prompt: str, context: Dict = None) -> Dict:
        """Generate AI response for the given task and prompt"""
        model_info = self.get_best_model_for_task(task)
        
        if not model_info:
            return {
                'success': False,
                'error': 'No suitable AI model available',
                'response': 'Sorry, AI services are currently unavailable.'
            }
        
        try:
            model_type = model_info['type']
            
            if model_type == 'openai':
                return await self._generate_openai_response(prompt, context)
            elif model_type == 'gemini':
                return await self._generate_gemini_response(prompt, context)
            elif model_type == 'local':
                return await self._generate_local_response(model_info['model'], prompt, context)
            else:  # fallback
                return await self._generate_fallback_response(task, prompt, context)
                
        except Exception as e:
            logger.error(f"Error generating response: {e}")
            return {
                'success': False,
                'error': str(e),
                'response': 'Sorry, I encountered an error processing your request.'
            }

    async def _generate_openai_response(self, prompt: str, context: Dict) -> Dict:
        """Generate response using OpenAI GPT"""
        try:
            response = openai.ChatCompletion.create(
                model="gpt-4",
                messages=[
                    {"role": "system", "content": "You are TravelEase AI, a helpful travel planning assistant specializing in Indian tourism and international travel."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=500,
                temperature=0.7
            )
            
            return {
                'success': True,
                'response': response.choices[0].message.content.strip(),
                'model_used': 'OpenAI GPT-4',
                'tokens_used': response.usage.total_tokens
            }
        except Exception as e:
            logger.error(f"OpenAI API error: {e}")
            raise e

    async def _generate_gemini_response(self, prompt: str, context: Dict) -> Dict:
        """Generate response using Google Gemini"""
        try:
            model = genai.GenerativeModel('gemini-pro')
            system_prompt = "You are TravelEase AI, a helpful travel planning assistant specializing in Indian tourism and international travel."
            full_prompt = f"{system_prompt}\n\nUser: {prompt}"
            
            response = model.generate_content(full_prompt)
            
            return {
                'success': True,
                'response': response.text,
                'model_used': 'Google Gemini Pro',
                'tokens_used': len(full_prompt.split())  # Approximate
            }
        except Exception as e:
            logger.error(f"Gemini API error: {e}")
            raise e

    async def _generate_local_response(self, model, prompt: str, context: Dict) -> Dict:
        """Generate response using local transformer model"""
        try:
            # Prepare input for local model
            system_context = "Travel Assistant: "
            full_prompt = f"{system_context}{prompt}"
            
            # Generate response
            response = model(full_prompt, max_length=200, num_return_sequences=1, 
                           temperature=0.7, do_sample=True, pad_token_id=50256)
            
            generated_text = response[0]['generated_text']
            # Extract only the new generated part
            new_text = generated_text[len(full_prompt):].strip()
            
            return {
                'success': True,
                'response': new_text if new_text else "I'd be happy to help with your travel needs!",
                'model_used': 'Local Transformer Model',
                'tokens_used': len(generated_text.split())
            }
        except Exception as e:
            logger.error(f"Local model error: {e}")
            raise e

    async def _generate_fallback_response(self, task: str, prompt: str, context: Dict) -> Dict:
        """Generate rule-based fallback response"""
        responses = {
            'planning': "I'd be happy to help you plan your trip! Please tell me your destination, budget, and travel dates for personalized recommendations.",
            'chat': "Hello! I'm your TravelEase assistant. I can help with travel planning, recommendations, and general travel questions.",
            'translation': "I can help with basic translations. What would you like to translate?",
            'recommendations': "I can suggest popular destinations, activities, and local attractions. What type of experience are you looking for?",
            'emergency': "For emergencies, please contact: Police: 100, Ambulance: 108, Fire: 101, Tourist Helpline: 1363",
            'currency': "Current exchange rates and currency conversion will be provided. What currencies would you like to convert?"
        }
        
        return {
            'success': True,
            'response': responses.get(task, "I'm here to help with your travel needs!"),
            'model_used': 'Rule-based Fallback',
            'tokens_used': 0
        }

# Initialize AI models
ai_models = TravelAIModels()

# Feature-specific AI endpoints
@app.route('/api/ai/travel-planner', methods=['POST'])
def ai_travel_planner():
    """AI-powered travel planning endpoint"""
    try:
        data = request.get_json()
        user_input = data.get('input', '')
        preferences = data.get('preferences', {})
        
        # Create detailed prompt for travel planning
        prompt = f"""
        Create a personalized travel itinerary based on:
        User Request: {user_input}
        Preferences: {json.dumps(preferences)}
        
        Please provide:
        1. Destination recommendations
        2. Daily itinerary suggestions
        3. Budget estimates
        4. Best time to visit
        5. Local attractions and activities
        """
        
        # Use async pattern (simplified for Flask)
        import asyncio
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        result = loop.run_until_complete(
            ai_models.generate_response('planning', prompt, {'preferences': preferences})
        )
        
        return jsonify({
            'success': result['success'],
            'data': {
                'itinerary': result['response'],
                'model_used': result.get('model_used', 'Unknown'),
                'generated_at': datetime.datetime.now().isoformat()
            }
        })
        
    except Exception as e:
        logger.error(f"Travel planner error: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/ai/chat-assistant', methods=['POST'])
def ai_chat_assistant():
    """AI chatbot assistant endpoint"""
    try:
        data = request.get_json()
        message = data.get('message', '')
        conversation_history = data.get('history', [])
        
        # Build conversation context
        context_prompt = "Previous conversation:\n"
        for msg in conversation_history[-5:]:  # Last 5 messages
            context_prompt += f"User: {msg.get('user', '')}\nAssistant: {msg.get('assistant', '')}\n"
        
        full_prompt = f"{context_prompt}\nUser: {message}\nAssistant:"
        
        import asyncio
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        result = loop.run_until_complete(
            ai_models.generate_response('chat', full_prompt, {'history': conversation_history})
        )
        
        return jsonify({
            'success': result['success'],
            'data': {
                'response': result['response'],
                'model_used': result.get('model_used', 'Unknown'),
                'timestamp': datetime.datetime.now().isoformat()
            }
        })
        
    except Exception as e:
        logger.error(f"Chat assistant error: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/ai/language-translate', methods=['POST'])
def ai_language_translate():
    """AI-powered language translation"""
    try:
        data = request.get_json()
        text = data.get('text', '')
        target_language = data.get('target_language', 'English')
        source_language = data.get('source_language', 'auto-detect')
        
        prompt = f"""
        Translate the following text from {source_language} to {target_language}:
        
        Text: "{text}"
        
        Please provide:
        1. Accurate translation
        2. Cultural context if relevant
        3. Alternative translations if applicable
        """
        
        import asyncio
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        result = loop.run_until_complete(
            ai_models.generate_response('translation', prompt, {
                'source': source_language,
                'target': target_language
            })
        )
        
        return jsonify({
            'success': result['success'],
            'data': {
                'translation': result['response'],
                'source_language': source_language,
                'target_language': target_language,
                'model_used': result.get('model_used', 'Unknown')
            }
        })
        
    except Exception as e:
        logger.error(f"Translation error: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/ai/recommendations', methods=['POST'])
def ai_recommendations():
    """AI-powered travel recommendations"""
    try:
        data = request.get_json()
        location = data.get('location', '')
        interests = data.get('interests', [])
        budget = data.get('budget', '')
        duration = data.get('duration', '')
        
        prompt = f"""
        Provide personalized travel recommendations for:
        
        Location: {location}
        Interests: {', '.join(interests)}
        Budget: {budget}
        Duration: {duration}
        
        Please suggest:
        1. Top attractions and activities
        2. Local restaurants and cuisine
        3. Accommodation options
        4. Transportation tips
        5. Cultural experiences
        6. Hidden gems and local secrets
        """
        
        import asyncio
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        result = loop.run_until_complete(
            ai_models.generate_response('recommendations', prompt, {
                'location': location,
                'interests': interests,
                'budget': budget
            })
        )
        
        return jsonify({
            'success': result['success'],
            'data': {
                'recommendations': result['response'],
                'location': location,
                'model_used': result.get('model_used', 'Unknown'),
                'generated_at': datetime.datetime.now().isoformat()
            }
        })
        
    except Exception as e:
        logger.error(f"Recommendations error: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/ai/models/status', methods=['GET'])
def get_models_status():
    """Get status of all available AI models"""
    try:
        models_status = {}
        for key, model in ai_models.models.items():
            models_status[key] = {
                'name': model['name'],
                'type': model['type'],
                'available': model['available'],
                'capabilities': model.get('capabilities', [])
            }
        
        return jsonify({
            'success': True,
            'data': {
                'models': models_status,
                'total_models': len(models_status),
                'active_models': len([m for m in models_status.values() if m['available']])
            }
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/ai/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.datetime.now().isoformat(),
        'models_available': len([m for m in ai_models.models.values() if m['available']]),
        'version': '1.0.0'
    })

if __name__ == '__main__':
    print("🚀 Starting TravelEase AI Backend...")
    print("📚 Available Models:")
    for key, model in ai_models.models.items():
        status = "✅" if model['available'] else "❌"
        print(f"  {status} {model['name']} ({model['type']})")
    
    print("\n🌐 Server starting on http://localhost:5001")
    print("📖 API Documentation:")
    print("  POST /api/ai/travel-planner - AI travel planning")
    print("  POST /api/ai/chat-assistant - AI chat assistant")
    print("  POST /api/ai/language-translate - AI translation")
    print("  POST /api/ai/recommendations - AI recommendations")
    print("  GET /api/ai/models/status - Model status")
    print("  GET /api/ai/health - Health check")
    
    app.run(host='0.0.0.0', port=5001, debug=True)