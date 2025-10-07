// TravelEase Features Component Package
// Installation: npm install lucide-react
// Usage: Import and use the components in your React app

import React, { useState, useEffect } from 'react';
import { 
  Bot, Shield, Wifi, Languages, BookOpen, DollarSign, MessageCircle, 
  X, Star, Info, ChevronRight, Plane, Sync, Smartphone, ShieldCheck 
} from 'lucide-react';

// Feature data with complete information
const FEATURES_DATA = [
  {
    id: 'ai-planner',
    title: 'AI-Powered Travel Planner',
    shortDescription: 'Personalized itineraries for every traveler.',
    icon: Bot,
    color: 'from-blue-500 to-indigo-600',
    detailedDescription: 'Our advanced AI travel planner creates personalized itineraries based on your preferences, budget, and travel style. Get recommendations for destinations, activities, restaurants, and accommodations tailored specifically for you. The AI learns from your choices and continuously improves suggestions for future trips.',
    navigationPath: '/ai-planner',
    keyFeatures: [
      'Smart destination recommendations',
      'Budget-optimized planning',
      'Real-time availability checking',
      'Personalized activity suggestions'
    ]
  },
  {
    id: 'emergency-services',
    title: 'Emergency Services Integration',
    shortDescription: 'Direct police, ambulance, fire connect.',
    icon: Shield,
    color: 'from-red-500 to-pink-600',
    detailedDescription: 'Stay safe with instant access to emergency services. Our integrated system provides direct connections to local police, ambulance, and fire services wherever you are. Includes GPS location sharing, emergency contact notifications, and multilingual support for international travel.',
    navigationPath: '/emergency-services',
    keyFeatures: [
      'One-touch emergency calling',
      'GPS location sharing',
      'Emergency contact notifications',
      'Local emergency numbers database'
    ]
  },
  {
    id: 'offline-support',
    title: 'Offline Support',
    shortDescription: 'Maps and contacts available offline.',
    icon: Wifi,
    color: 'from-green-500 to-emerald-600',
    detailedDescription: 'Never worry about connectivity issues again. Download maps, important contacts, and essential travel information before your trip. Access your itinerary, emergency contacts, and offline maps even when internet connection is unavailable.',
    navigationPath: '/offline-support',
    keyFeatures: [
      'Offline map downloads',
      'Cached travel information',
      'Emergency contacts backup',
      'Local transportation data'
    ]
  },
  {
    id: 'multi-language',
    title: 'Multi-Language & Accessibility',
    shortDescription: 'Regional Indian languages, voice commands.',
    icon: Languages,
    color: 'from-purple-500 to-violet-600',
    detailedDescription: 'Experience travel planning in your preferred language with support for multiple regional Indian languages. Voice command functionality makes the app accessible for users with disabilities. Text-to-speech and speech-to-text features ensure everyone can use our platform comfortably.',
    navigationPath: '/language-accessibility',
    keyFeatures: [
      'Hindi, Tamil, Bengali, Telugu support',
      'Voice command interface',
      'Screen reader compatibility',
      'High contrast mode'
    ]
  },
  {
    id: 'digital-diary',
    title: 'Digital Travel Diary',
    shortDescription: 'Auto-creates memory book from photos & locations.',
    icon: BookOpen,
    color: 'from-orange-500 to-red-500',
    detailedDescription: 'Automatically capture and organize your travel memories. Our smart diary uses GPS data and photo metadata to create beautiful memory books. Add notes, rate experiences, and share your journey with friends and family. Export your diary as a PDF or photo album.',
    navigationPath: '/digital-diary',
    keyFeatures: [
      'Automatic photo organization',
      'GPS-based memory mapping',
      'Social sharing capabilities',
      'PDF export functionality'
    ]
  },
  {
    id: 'currency-converter',
    title: 'Currency Converter & Budget Helper',
    shortDescription: 'Real-time exchange + expense tracking.',
    icon: DollarSign,
    color: 'from-teal-500 to-cyan-600',
    detailedDescription: 'Manage your travel budget with real-time currency conversion and expense tracking. Set daily budgets, categorize expenses, and get alerts when you\'re approaching limits. Supports multiple currencies with offline rates and detailed spending analytics.',
    navigationPath: '/budget-helper',
    keyFeatures: [
      'Real-time exchange rates',
      'Expense categorization',
      'Budget alerts and limits',
      'Spending analytics dashboard'
    ]
  },
  {
    id: 'ai-assistant',
    title: 'AI Travel Assistant (Chatbot)',
    shortDescription: 'Ask anything about your trip.',
    icon: MessageCircle,
    color: 'from-indigo-500 to-blue-600',
    detailedDescription: 'Get instant answers to your travel questions with our intelligent chatbot. Ask about weather, local customs, transportation, restaurants, and attractions. Available 24/7 in multiple languages with context-aware responses based on your destination and preferences.',
    navigationPath: '/ai-assistant',
    keyFeatures: [
      '24/7 intelligent assistance',
      'Context-aware responses',
      'Multi-language support',
      'Local knowledge database'
    ]
  }
];

// Feature Card Component
const FeatureCard = ({ feature, onClick, index }) => {
  const IconComponent = feature.icon;
  
  return (
    <div
      onClick={() => onClick(feature)}
      className={`group relative overflow-hidden rounded-2xl bg-white p-6 shadow-lg hover:shadow-2xl 
                 transition-all duration-300 cursor-pointer transform hover:-translate-y-3 hover:scale-[1.02]
                 focus:outline-none focus:ring-4 focus:ring-blue-300 animate-fade-in-up`}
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
      {/* Gradient Background Overlay */}
      <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 
                      group-hover:opacity-5 transition-opacity duration-300`} />
      
      {/* Icon Container */}
      <div className={`relative inline-flex items-center justify-center w-16 h-16 rounded-xl 
                      bg-gradient-to-br ${feature.color} mb-4 shadow-lg 
                      group-hover:scale-110 transition-transform duration-300 overflow-hidden`}>
        <IconComponent className="w-8 h-8 text-white relative z-10" />
        {/* Icon Background Effect */}
        <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 
                       transition-opacity duration-300 rounded-xl" />
      </div>
      
      {/* Content */}
      <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-gray-700 
                    transition-colors duration-300">
        {feature.title}
      </h3>
      <p className="text-gray-600 text-sm leading-relaxed mb-4">
        {feature.shortDescription}
      </p>
      
      {/* Premium Badge */}
      <div className="flex items-center text-xs text-gray-500 mb-2">
        <Star className="w-3 h-3 text-yellow-400 mr-1" />
        <span>Premium Feature</span>
      </div>
      
      {/* Hover Arrow */}
      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 
                     transition-all duration-300 transform group-hover:translate-x-1">
        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
          <ChevronRight className="w-4 h-4 text-gray-600" />
        </div>
      </div>
    </div>
  );
};

// Feature Modal Component
const FeatureModal = ({ feature, isOpen, onClose, onApply }) => {
  const [isLoading, setIsLoading] = useState(false);
  
  if (!isOpen || !feature) return null;
  
  const IconComponent = feature.icon;
  
  const handleApply = async () => {
    setIsLoading(true);
    try {
      // Simulate API call or navigation
      await new Promise(resolve => setTimeout(resolve, 1500));
      onApply(feature);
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
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl
                  transform transition-all duration-300 scale-100 animate-in slide-in-from-bottom-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Gradient Header Bar */}
        <div className={`h-1 bg-gradient-to-r ${feature.color}`} />
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl 
                           bg-gradient-to-br ${feature.color} shadow-lg`}>
              <IconComponent className="w-6 h-6 text-white" />
            </div>
            <h2 id={`modal-title-${feature.id}`} className="text-2xl font-bold text-gray-900">
              {feature.title}
            </h2>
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
          
          {/* Integration Notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start">
              <Info className="w-5 h-5 text-blue-500 mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <span className="text-sm text-blue-700 font-medium">
                  Seamless Integration
                </span>
                <p className="text-sm text-blue-600 mt-1">
                  This feature integrates perfectly with your existing TravelEase account and 
                  works alongside other features for the best experience.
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
                       ${isLoading ? 'cursor-not-allowed' : 'cursor-pointer'}`}
          >
            {isLoading ? (
              <span className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Activating...
              </span>
            ) : (
              'Use This Feature'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

// Integration Info Section Component
const IntegrationSection = () => {
  const integrationFeatures = [
    {
      icon: Sync,
      title: 'Synchronized Data',
      description: 'All your preferences and data sync across features',
      color: 'from-blue-500 to-indigo-600'
    },
    {
      icon: Smartphone,
      title: 'Mobile Optimized',
      description: 'Perfect experience on any device, anywhere',
      color: 'from-purple-500 to-pink-600'
    },
    {
      icon: ShieldCheck,
      title: 'Secure & Private',
      description: 'Your data is protected with enterprise-grade security',
      color: 'from-green-500 to-emerald-600'
    }
  ];

  return (
    <div className="mt-20 bg-white rounded-3xl p-8 md:p-12 shadow-xl max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Seamless Integration
        </h2>
        <p className="text-gray-600 text-lg">
          All features work together to provide you with the ultimate travel experience.
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {integrationFeatures.map((item, index) => {
          const IconComponent = item.icon;
          return (
            <div key={index} className={`text-center p-6 rounded-2xl bg-gradient-to-br 
                                       ${item.color.replace('500', '50').replace('600', '50')}`}>
              <div className={`w-16 h-16 bg-gradient-to-br ${item.color} rounded-xl 
                             flex items-center justify-center mx-auto mb-4`}>
                <IconComponent className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">{item.title}</h3>
              <p className="text-sm text-gray-600">{item.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Main Features Page Component
const TravelEaseFeaturesPage = ({ onNavigate }) => {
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
    console.log(`Activating ${feature.title} feature...`);
    
    // Call navigation handler if provided
    if (onNavigate) {
      onNavigate(feature.navigationPath, feature);
    } else {
      // Default navigation behavior
      alert(`${feature.title} activated! Redirecting...`);
      window.location.href = feature.navigationPath;
    }
    
    handleCloseModal();
  };
  
  // Handle escape key for modal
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 
                        animate-fade-in-up">
            Powerful Travel Features
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto animate-fade-in-up"
             style={{ animationDelay: '0.2s' }}>
            Discover our comprehensive suite of travel tools designed to make your journey 
            seamless, safe, and memorable.
          </p>
        </div>
        
        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {FEATURES_DATA.map((feature, index) => (
            <FeatureCard
              key={feature.id}
              feature={feature}
              index={index}
              onClick={handleFeatureClick}
            />
          ))}
        </div>
        
        {/* Integration Section */}
        <IntegrationSection />
        
        {/* Call to Action */}
        <div className="text-center mt-16">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-8 
                         shadow-xl max-w-2xl mx-auto text-white">
            <h2 className="text-2xl font-bold mb-4">
              Ready to Transform Your Travel?
            </h2>
            <p className="mb-6 opacity-90">
              Join thousands of travelers who are already using TravelEase to plan amazing trips.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                className="px-8 py-3 bg-white text-blue-600 font-semibold rounded-xl 
                          hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
                onClick={() => onNavigate && onNavigate('/signup')}
              >
                Get Started Free
              </button>
              <button 
                className="px-8 py-3 border-2 border-white text-white font-semibold rounded-xl 
                          hover:bg-white hover:text-blue-600 transition-all duration-200"
                onClick={() => onNavigate && onNavigate('/contact')}
              >
                Contact Sales
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Modal */}
      <FeatureModal
        feature={selectedFeature}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onApply={handleApply}
      />
    </div>
  );
};

// Export components for use in other parts of the application
export {
  TravelEaseFeaturesPage as default,
  FeatureCard,
  FeatureModal,
  IntegrationSection,
  FEATURES_DATA
};

// Usage Example:
/*
import TravelEaseFeaturesPage from './TravelEaseFeaturesPage';

function App() {
  const handleNavigation = (path, feature) => {
    console.log(`Navigating to ${path} for feature:`, feature);
    // Your navigation logic here (React Router, Next.js Router, etc.)
  };

  return (
    <TravelEaseFeaturesPage onNavigate={handleNavigation} />
  );
}
*/