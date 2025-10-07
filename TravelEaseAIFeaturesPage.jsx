import React, { useState, useEffect } from 'react';
import { 
  Bot, Shield, Wifi, Languages, BookOpen, DollarSign, MessageCircle, 
  X, Star, Info, ChevronRight, Plane, Sync, Smartphone, ShieldCheck,
  Brain, Zap, Globe, Mic, Camera, Calculator, Send, Loader
} from 'lucide-react';

// AI Service Integration
class AIService {
  constructor() {
    this.baseURL = 'http://localhost:5001/api/ai';
    this.isConnected = false;
    this.checkConnection();
  }

  async checkConnection() {
    try {
      const response = await fetch(`${this.baseURL}/health`);
      this.isConnected = response.ok;
      console.log('🤖 AI Backend connected:', this.isConnected);
    } catch (error) {
      this.isConnected = false;
      console.log('🔌 AI Backend offline, using fallback mode');
    }
  }

  async generateTravelPlan(input, preferences = {}) {
    if (!this.isConnected) return this.getFallbackResponse('travel-plan');
    
    try {
      const response = await fetch(`${this.baseURL}/travel-planner`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input, preferences })
      });
      
      const data = await response.json();
      return data.success ? data.data : this.getFallbackResponse('travel-plan');
    } catch (error) {
      console.error('AI Travel Planner error:', error);
      return this.getFallbackResponse('travel-plan');
    }
  }

  async chatWithAssistant(message, history = []) {
    if (!this.isConnected) return this.getFallbackResponse('chat');
    
    try {
      const response = await fetch(`${this.baseURL}/chat-assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history })
      });
      
      const data = await response.json();
      return data.success ? data.data : this.getFallbackResponse('chat');
    } catch (error) {
      console.error('AI Chat error:', error);
      return this.getFallbackResponse('chat');
    }
  }

  async translateText(text, targetLanguage, sourceLanguage = 'auto-detect') {
    if (!this.isConnected) return this.getFallbackResponse('translate');
    
    try {
      const response = await fetch(`${this.baseURL}/language-translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, target_language: targetLanguage, source_language: sourceLanguage })
      });
      
      const data = await response.json();
      return data.success ? data.data : this.getFallbackResponse('translate');
    } catch (error) {
      console.error('AI Translation error:', error);
      return this.getFallbackResponse('translate');
    }
  }

  async getRecommendations(location, interests, budget, duration) {
    if (!this.isConnected) return this.getFallbackResponse('recommendations');
    
    try {
      const response = await fetch(`${this.baseURL}/recommendations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location, interests, budget, duration })
      });
      
      const data = await response.json();
      return data.success ? data.data : this.getFallbackResponse('recommendations');
    } catch (error) {
      console.error('AI Recommendations error:', error);
      return this.getFallbackResponse('recommendations');
    }
  }

  getFallbackResponse(type) {
    const fallbacks = {
      'travel-plan': {
        itinerary: "I'd be happy to help you plan your trip! Please provide your destination, budget, and travel dates for personalized recommendations.",
        model_used: 'Fallback System'
      },
      'chat': {
        response: "Hello! I'm your TravelEase assistant. I can help with travel planning, recommendations, and general travel questions.",
        model_used: 'Fallback System'
      },
      'translate': {
        translation: "Translation service is currently unavailable. Please try again later.",
        model_used: 'Fallback System'
      },
      'recommendations': {
        recommendations: "I can suggest popular destinations and activities. Please specify your location and interests for better recommendations.",
        model_used: 'Fallback System'
      }
    };
    
    return fallbacks[type] || { response: "Service temporarily unavailable", model_used: 'Fallback System' };
  }
}

// Initialize AI service
const aiService = new AIService();

// Enhanced feature data with LLM integration
const FEATURES_DATA = [
  {
    id: 'ai-planner',
    title: 'AI-Powered Travel Planner',
    shortDescription: 'Personalized itineraries for every traveler.',
    icon: Bot,
    color: 'from-blue-500 to-indigo-600',
    detailedDescription: 'Our advanced AI travel planner uses state-of-the-art language models to create personalized itineraries based on your preferences, budget, and travel style. Powered by GPT-4, Gemini Pro, and specialized travel models for the most accurate recommendations.',
    navigationPath: '/ai-planner',
    aiFeatures: ['GPT-4 Integration', 'Gemini Pro Support', 'Local LLM Models', 'Personalized Recommendations'],
    keyFeatures: [
      'AI-generated personalized itineraries',
      'Smart destination recommendations',
      'Budget-optimized planning with ML',
      'Real-time availability checking',
      'Multi-language support via LLMs'
    ]
  },
  {
    id: 'emergency-services',
    title: 'Emergency Services Integration',
    shortDescription: 'Direct police, ambulance, fire connect.',
    icon: Shield,
    color: 'from-red-500 to-pink-600',
    detailedDescription: 'Stay safe with instant access to emergency services enhanced by AI location detection and smart routing. Our system uses natural language processing to understand emergency situations and provide immediate assistance.',
    navigationPath: '/emergency-services',
    aiFeatures: ['NLP Emergency Detection', 'Smart Location Services', 'Multi-language Emergency Support'],
    keyFeatures: [
      'One-touch emergency calling',
      'AI-powered location sharing',
      'Smart emergency contact notifications',
      'Local emergency numbers database',
      'Real-time translation for emergencies'
    ]
  },
  {
    id: 'offline-support',
    title: 'Offline Support',
    shortDescription: 'Maps and contacts available offline.',
    icon: Wifi,
    color: 'from-green-500 to-emerald-600',
    detailedDescription: 'Never worry about connectivity issues with our AI-powered offline system. Pre-trained models work locally to provide travel assistance even without internet connection.',
    navigationPath: '/offline-support',
    aiFeatures: ['Local LLM Models', 'Offline AI Assistant', 'Cached AI Responses'],
    keyFeatures: [
      'Offline AI travel assistant',
      'Pre-cached LLM responses',
      'Local map data with AI routing',
      'Emergency contacts with smart backup',
      'Offline language translation'
    ]
  },
  {
    id: 'multi-language',
    title: 'Multi-Language & Accessibility',
    shortDescription: 'Regional Indian languages, voice commands.',
    icon: Languages,
    color: 'from-purple-500 to-violet-600',
    detailedDescription: 'Experience travel planning in your preferred language with AI-powered translation supporting multiple regional Indian languages. Voice commands powered by speech recognition and natural language understanding.',
    navigationPath: '/language-accessibility',
    aiFeatures: ['Neural Machine Translation', 'Speech Recognition', 'Voice Synthesis', 'NLU Processing'],
    keyFeatures: [
      'AI translation for Hindi, Tamil, Bengali, Telugu',
      'Voice command interface with NLP',
      'Screen reader compatibility with TTS',
      'Smart accessibility features',
      'Context-aware language switching'
    ]
  },
  {
    id: 'digital-diary',
    title: 'Digital Travel Diary',
    shortDescription: 'Auto-creates memory book from photos & locations.',
    icon: BookOpen,
    color: 'from-orange-500 to-red-500',
    detailedDescription: 'Automatically capture and organize your travel memories using computer vision and natural language generation. AI analyzes your photos and creates beautiful, descriptive travel stories.',
    navigationPath: '/digital-diary',
    aiFeatures: ['Computer Vision', 'NLG Story Generation', 'Image Recognition', 'Sentiment Analysis'],
    keyFeatures: [
      'AI-generated travel stories from photos',
      'Computer vision for automatic tagging',
      'Smart photo organization by location/time',
      'Natural language captions',
      'Mood and sentiment analysis of trips'
    ]
  },
  {
    id: 'currency-converter',
    title: 'Currency Converter & Budget Helper',
    shortDescription: 'Real-time exchange + expense tracking.',
    icon: DollarSign,
    color: 'from-teal-500 to-cyan-600',
    detailedDescription: 'Manage your travel budget with AI-powered expense prediction and smart spending analysis. Machine learning models predict currency trends and optimize your budget allocation.',
    navigationPath: '/budget-helper',
    aiFeatures: ['ML Price Prediction', 'Smart Budget Analysis', 'Expense Pattern Recognition'],
    keyFeatures: [
      'AI-predicted currency exchange rates',
      'Smart expense categorization with ML',
      'Budget optimization recommendations',
      'Spending pattern analysis',
      'Predictive budget alerts'
    ]
  },
  {
    id: 'ai-assistant',
    title: 'AI Travel Assistant (Chatbot)',
    shortDescription: 'Ask anything about your trip.',
    icon: MessageCircle,
    color: 'from-indigo-500 to-blue-600',
    detailedDescription: 'Get instant answers to your travel questions with our advanced AI chatbot powered by multiple language models. Context-aware responses with access to real-time travel data and local knowledge.',
    navigationPath: '/ai-assistant',
    aiFeatures: ['Multi-Model Integration', 'Context Awareness', 'Real-time Data Access', 'Conversational AI'],
    keyFeatures: [
      '24/7 AI assistant with GPT-4 & Gemini',
      'Context-aware conversation memory',
      'Multi-language chat support',
      'Real-time travel data integration',
      'Personalized recommendations engine'
    ]
  }
];

// AI-Enhanced Feature Card Component
const AIFeatureCard = ({ feature, onClick, index }) => {
  const [aiStatus, setAiStatus] = useState('checking');
  const IconComponent = feature.icon;
  
  useEffect(() => {
    // Check AI model status for this feature
    const checkAIStatus = async () => {
      try {
        const response = await fetch('http://localhost:5001/api/ai/models/status');
        if (response.ok) {
          setAiStatus('connected');
        } else {
          setAiStatus('offline');
        }
      } catch (error) {
        setAiStatus('offline');
      }
    };
    
    checkAIStatus();
  }, []);
  
  return (
    <div
      onClick={() => onClick(feature)}
      className={`group relative overflow-hidden rounded-2xl bg-white p-6 shadow-lg hover:shadow-2xl 
                 transition-all duration-300 cursor-pointer transform hover:-translate-y-3 hover:scale-[1.02]
                 focus:outline-none focus:ring-4 focus:ring-blue-300 animate-fade-in-up border border-gray-100`}
      style={{ animationDelay: `${index * 0.1}s` }}
      tabIndex={0}
      role="button"
      aria-label={`Learn more about ${feature.title}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(feature);
        }
      }}
    >
      {/* AI Status Indicator */}
      <div className="absolute top-3 right-3 flex items-center space-x-1">
        <div className={`w-2 h-2 rounded-full ${
          aiStatus === 'connected' ? 'bg-green-400' : 
          aiStatus === 'offline' ? 'bg-yellow-400' : 'bg-gray-400'
        }`} />
        <Brain className={`w-4 h-4 ${
          aiStatus === 'connected' ? 'text-green-600' : 
          aiStatus === 'offline' ? 'text-yellow-600' : 'text-gray-400'
        }`} />
      </div>
      
      {/* Gradient Background Overlay */}
      <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 
                      group-hover:opacity-5 transition-opacity duration-300`} />
      
      {/* Icon Container */}
      <div className={`relative inline-flex items-center justify-center w-16 h-16 rounded-xl 
                      bg-gradient-to-br ${feature.color} mb-4 shadow-lg 
                      group-hover:scale-110 transition-transform duration-300 overflow-hidden`}>
        <IconComponent className="w-8 h-8 text-white relative z-10" />
        {/* AI Glow Effect */}
        <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 
                       transition-opacity duration-300 rounded-xl animate-pulse" />
      </div>
      
      {/* Content */}
      <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-gray-700 
                    transition-colors duration-300">
        {feature.title}
      </h3>
      <p className="text-gray-600 text-sm leading-relaxed mb-4">
        {feature.shortDescription}
      </p>
      
      {/* AI Features Badge */}
      <div className="flex items-center text-xs text-blue-600 mb-2">
        <Zap className="w-3 h-3 mr-1" />
        <span>AI-Powered</span>
      </div>
      
      {/* Hover Arrow with AI indicator */}
      <div className="absolute top-4 right-12 opacity-0 group-hover:opacity-100 
                     transition-all duration-300 transform group-hover:translate-x-1">
        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
          <ChevronRight className="w-4 h-4 text-blue-600" />
        </div>
      </div>
    </div>
  );
};

// AI-Enhanced Feature Modal Component
const AIFeatureModal = ({ feature, isOpen, onClose, onApply }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [aiDemo, setAiDemo] = useState(null);
  const [showAIDemo, setShowAIDemo] = useState(false);
  
  if (!isOpen || !feature) return null;
  
  const IconComponent = feature.icon;
  
  const handleApply = async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      onApply(feature);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAIDemo = async () => {
    setShowAIDemo(true);
    setIsLoading(true);
    
    try {
      let demoResponse;
      
      switch (feature.id) {
        case 'ai-planner':
          demoResponse = await aiService.generateTravelPlan(
            "Plan a 3-day trip to Kerala, India for a family of 4 with a budget of ₹50,000"
          );
          break;
        case 'ai-assistant':
          demoResponse = await aiService.chatWithAssistant(
            "What are the best places to visit in Rajasthan during winter?"
          );
          break;
        case 'multi-language':
          demoResponse = await aiService.translateText(
            "Hello, I need help with directions", "Hindi"
          );
          break;
        default:
          demoResponse = { response: "AI demo available for this feature!", model_used: "Demo System" };
      }
      
      setAiDemo(demoResponse);
    } catch (error) {
      setAiDemo({ 
        response: "AI demo temporarily unavailable", 
        model_used: "Fallback System" 
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-50 flex items-center justify-center p-4
                animate-in fade-in duration-300"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={`modal-title-${feature.id}`}
    >
      <div 
        className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl
                  transform transition-all duration-300 scale-100 animate-in slide-in-from-bottom-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* AI Gradient Header Bar */}
        <div className={`h-1 bg-gradient-to-r ${feature.color}`} />
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl 
                           bg-gradient-to-br ${feature.color} shadow-lg`}>
              <IconComponent className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 id={`modal-title-${feature.id}`} className="text-2xl font-bold text-gray-900">
                {feature.title}
              </h2>
              <div className="flex items-center text-sm text-blue-600 mt-1">
                <Brain className="w-4 h-4 mr-1" />
                <span>AI-Enhanced Feature</span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200 
                      focus:outline-none focus:ring-2 focus:ring-blue-300"
            aria-label="Close modal"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>
        
        {/* Content */}
        <div className="p-6">
          <p className="text-gray-700 leading-relaxed text-lg mb-6">
            {feature.detailedDescription}
          </p>
          
          {/* AI Features Section */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 mb-6 border border-blue-200">
            <h4 className="font-semibold text-blue-900 mb-3 flex items-center">
              <Brain className="w-5 h-5 text-blue-600 mr-2" />
              AI Technologies:
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {feature.aiFeatures.map((aiFeature, index) => (
                <div key={index} className="flex items-center text-sm text-blue-700">
                  <Zap className="w-3 h-3 mr-2 text-blue-500" />
                  <span>{aiFeature}</span>
                </div>
              ))}
            </div>
          </div>
          
          {/* Key Features */}
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
              <Star className="w-4 h-4 text-yellow-500 mr-2" />
              Key Features:
            </h4>
            <ul className="text-sm text-gray-600 space-y-2">
              {feature.keyFeatures.map((keyFeature, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  <span>{keyFeature}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* AI Demo Section */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 mb-6 border border-purple-200">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-purple-900 flex items-center">
                <MessageCircle className="w-5 h-5 text-purple-600 mr-2" />
                Try AI Demo:
              </h4>
              <button
                onClick={handleAIDemo}
                disabled={isLoading}
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm
                          rounded-lg hover:shadow-md transition-all duration-200 disabled:opacity-50
                          flex items-center space-x-2"
              >
                {isLoading ? <Loader className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                <span>{isLoading ? 'Generating...' : 'Demo AI'}</span>
              </button>
            </div>
            
            {showAIDemo && aiDemo && (
              <div className="bg-white rounded-lg p-4 border border-purple-200">
                <div className="flex items-center text-xs text-purple-600 mb-2">
                  <Bot className="w-3 h-3 mr-1" />
                  <span>Powered by: {aiDemo.model_used}</span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {aiDemo.response || aiDemo.itinerary || aiDemo.translation}
                </p>
              </div>
            )}
          </div>
          
          {/* Integration Notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start">
              <Info className="w-5 h-5 text-blue-500 mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <span className="text-sm text-blue-700 font-medium">
                  Advanced AI Integration
                </span>
                <p className="text-sm text-blue-600 mt-1">
                  This feature uses cutting-edge AI models including GPT-4, Gemini Pro, and specialized 
                  travel models for the most accurate and personalized experience.
                </p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Footer */}
        <div className="flex items-center justify-end space-x-4 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-6 py-2 text-gray-600 hover:text-gray-800 font-medium 
                      transition-colors duration-200 focus:outline-none focus:ring-2 
                      focus:ring-gray-300 rounded-lg"
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            disabled={isLoading}
            className={`px-8 py-3 bg-gradient-to-r ${feature.color} text-white font-semibold 
                       rounded-xl hover:shadow-lg transform hover:-translate-y-0.5 
                       transition-all duration-200 focus:outline-none focus:ring-4 
                       focus:ring-blue-300 disabled:opacity-50 disabled:transform-none
                       ${isLoading ? 'cursor-not-allowed' : 'cursor-pointer'} flex items-center space-x-2`}
          >
            {isLoading ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                <span>Activating AI...</span>
              </>
            ) : (
              <>
                <Brain className="w-4 h-4" />
                <span>Use AI Feature</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

// AI Status Component
const AIStatusBar = () => {
  const [aiStatus, setAiStatus] = useState({ connected: false, models: 0 });
  
  useEffect(() => {
    const checkAIStatus = async () => {
      try {
        const response = await fetch('http://localhost:5001/api/ai/models/status');
        if (response.ok) {
          const data = await response.json();
          setAiStatus({
            connected: true,
            models: data.data.active_models,
            total: data.data.total_models
          });
        }
      } catch (error) {
        setAiStatus({ connected: false, models: 0 });
      }
    };
    
    checkAIStatus();
    const interval = setInterval(checkAIStatus, 30000); // Check every 30 seconds
    
    return () => clearInterval(interval);
  }, []);
  
  return (
    <div className={`fixed top-4 right-4 z-40 px-4 py-2 rounded-full text-sm font-medium
                    flex items-center space-x-2 shadow-lg backdrop-blur-sm
                    ${aiStatus.connected 
                      ? 'bg-green-100 text-green-800 border border-green-200' 
                      : 'bg-yellow-100 text-yellow-800 border border-yellow-200'}`}>
      <Brain className={`w-4 h-4 ${aiStatus.connected ? 'text-green-600' : 'text-yellow-600'}`} />
      <span>
        AI: {aiStatus.connected 
          ? `${aiStatus.models}/${aiStatus.total} Models Active` 
          : 'Offline Mode'
        }
      </span>
      <div className={`w-2 h-2 rounded-full ${
        aiStatus.connected ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'
      }`} />
    </div>
  );
};

// Main Enhanced Features Page Component with AI Integration
const TravelEaseAIFeaturesPage = ({ onNavigate }) => {
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const handleFeatureClick = (feature) => {
    setSelectedFeature(feature);
    setIsModalOpen(true);
  };
  
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedFeature(null), 300);
  };
  
  const handleApply = (feature) => {
    console.log(`Activating AI-powered ${feature.title}...`);
    
    if (onNavigate) {
      onNavigate(feature.navigationPath, feature);
    } else {
      alert(`${feature.title} AI feature activated! Redirecting...`);
      window.location.href = feature.navigationPath;
    }
    
    handleCloseModal();
  };
  
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape' && isModalOpen) {
        handleCloseModal();
      }
    };
    
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isModalOpen]);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 relative">
      {/* AI Status Bar */}
      <AIStatusBar />
      
      {/* Header */}
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Brain className="w-12 h-12 text-indigo-600 mr-4" />
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 animate-fade-in-up">
              AI-Powered Travel Features
            </h1>
          </div>
          <p className="text-xl text-gray-600 max-w-4xl mx-auto animate-fade-in-up"
             style={{ animationDelay: '0.2s' }}>
            Experience the future of travel planning with our advanced AI features powered by 
            GPT-4, Gemini Pro, and specialized travel language models.
          </p>
          
          {/* AI Technology Badges */}
          <div className="flex flex-wrap justify-center gap-3 mt-6" style={{ animationDelay: '0.4s' }}>
            {['GPT-4', 'Gemini Pro', 'Local LLMs', 'Computer Vision', 'NLP'].map((tech, index) => (
              <span key={index} 
                    className="px-3 py-1 bg-gradient-to-r from-indigo-500 to-purple-600 text-white 
                              text-sm rounded-full font-medium shadow-md animate-fade-in-up">
                {tech}
              </span>
            ))}
          </div>
        </div>
        
        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {FEATURES_DATA.map((feature, index) => (
            <AIFeatureCard
              key={feature.id}
              feature={feature}
              index={index}
              onClick={handleFeatureClick}
            />
          ))}
        </div>
        
        {/* AI Integration Section */}
        <div className="mt-20 bg-gradient-to-r from-indigo-900 to-purple-900 rounded-3xl p-8 md:p-12 shadow-2xl max-w-4xl mx-auto text-white">
          <div className="text-center mb-8">
            <Brain className="w-16 h-16 mx-auto mb-4 text-indigo-300" />
            <h2 className="text-3xl font-bold mb-4">
              Advanced AI Integration
            </h2>
            <p className="text-indigo-200 text-lg">
              Our platform integrates multiple state-of-the-art AI models for the ultimate travel experience.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white bg-opacity-10 rounded-2xl p-6 backdrop-blur-sm">
              <Globe className="w-8 h-8 text-indigo-300 mb-4" />
              <h3 className="font-bold text-lg mb-2">Cloud AI Models</h3>
              <p className="text-indigo-200 text-sm">
                Access to GPT-4, Gemini Pro, and other cloud-based models for advanced capabilities.
              </p>
            </div>
            
            <div className="bg-white bg-opacity-10 rounded-2xl p-6 backdrop-blur-sm">
              <Smartphone className="w-8 h-8 text-purple-300 mb-4" />
              <h3 className="font-bold text-lg mb-2">Local AI Processing</h3>
              <p className="text-purple-200 text-sm">
                On-device AI models for privacy-focused processing and offline capabilities.
              </p>
            </div>
          </div>
        </div>
        
        {/* Call to Action */}
        <div className="text-center mt-16">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-8 
                         shadow-xl max-w-2xl mx-auto text-white">
            <Brain className="w-12 h-12 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-4">
              Ready to Experience AI-Powered Travel?
            </h2>
            <p className="mb-6 opacity-90">
              Join thousands of travelers using our advanced AI features for smarter, 
              more personalized travel planning.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                className="px-8 py-3 bg-white text-blue-600 font-semibold rounded-xl 
                          hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200
                          flex items-center justify-center space-x-2"
                onClick={() => onNavigate && onNavigate('/signup')}
              >
                <Zap className="w-4 h-4" />
                <span>Start AI Journey</span>
              </button>
              <button 
                className="px-8 py-3 border-2 border-white text-white font-semibold rounded-xl 
                          hover:bg-white hover:text-blue-600 transition-all duration-200
                          flex items-center justify-center space-x-2"
                onClick={() => onNavigate && onNavigate('/ai-demo')}
              >
                <Bot className="w-4 h-4" />
                <span>Try AI Demo</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* AI-Enhanced Modal */}
      <AIFeatureModal
        feature={selectedFeature}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onApply={handleApply}
      />
    </div>
  );
};

export default TravelEaseAIFeaturesPage;