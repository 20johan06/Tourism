import React, { useState } from 'react';
import { X, Bot, Shield, Wifi, Languages, BookOpen, DollarSign, MessageCircle } from 'lucide-react';

// Feature data with icons, descriptions, and navigation paths
const features = [
  {
    id: 'ai-planner',
    title: 'AI-Powered Travel Planner',
    shortDescription: 'Personalized itineraries for every traveler.',
    icon: Bot,
    color: 'from-blue-500 to-indigo-600',
    detailedDescription: 'Our advanced AI travel planner creates personalized itineraries based on your preferences, budget, and travel style. Get recommendations for destinations, activities, restaurants, and accommodations tailored specifically for you. The AI learns from your choices and continuously improves suggestions for future trips.',
    navigationPath: '/ai-planner'
  },
  {
    id: 'emergency-services',
    title: 'Emergency Services Integration',
    shortDescription: 'Direct police, ambulance, fire connect.',
    icon: Shield,
    color: 'from-red-500 to-pink-600',
    detailedDescription: 'Stay safe with instant access to emergency services. Our integrated system provides direct connections to local police, ambulance, and fire services wherever you are. Includes GPS location sharing, emergency contact notifications, and multilingual support for international travel.',
    navigationPath: '/emergency-services'
  },
  {
    id: 'offline-support',
    title: 'Offline Support',
    shortDescription: 'Maps and contacts available offline.',
    icon: Wifi,
    color: 'from-green-500 to-emerald-600',
    detailedDescription: 'Never worry about connectivity issues again. Download maps, important contacts, and essential travel information before your trip. Access your itinerary, emergency contacts, and offline maps even when internet connection is unavailable.',
    navigationPath: '/offline-support'
  },
  {
    id: 'multi-language',
    title: 'Multi-Language & Accessibility',
    shortDescription: 'Regional Indian languages, voice commands.',
    icon: Languages,
    color: 'from-purple-500 to-violet-600',
    detailedDescription: 'Experience travel planning in your preferred language with support for multiple regional Indian languages. Voice command functionality makes the app accessible for users with disabilities. Text-to-speech and speech-to-text features ensure everyone can use our platform comfortably.',
    navigationPath: '/language-accessibility'
  },
  {
    id: 'digital-diary',
    title: 'Digital Travel Diary',
    shortDescription: 'Auto-creates memory book from photos & locations.',
    icon: BookOpen,
    color: 'from-orange-500 to-red-500',
    detailedDescription: 'Automatically capture and organize your travel memories. Our smart diary uses GPS data and photo metadata to create beautiful memory books. Add notes, rate experiences, and share your journey with friends and family. Export your diary as a PDF or photo album.',
    navigationPath: '/digital-diary'
  },
  {
    id: 'currency-converter',
    title: 'Currency Converter & Budget Helper',
    shortDescription: 'Real-time exchange + expense tracking.',
    icon: DollarSign,
    color: 'from-teal-500 to-cyan-600',
    detailedDescription: 'Manage your travel budget with real-time currency conversion and expense tracking. Set daily budgets, categorize expenses, and get alerts when you\'re approaching limits. Supports multiple currencies with offline rates and detailed spending analytics.',
    navigationPath: '/budget-helper'
  },
  {
    id: 'ai-assistant',
    title: 'AI Travel Assistant (Chatbot)',
    shortDescription: 'Ask anything about your trip.',
    icon: MessageCircle,
    color: 'from-indigo-500 to-blue-600',
    detailedDescription: 'Get instant answers to your travel questions with our intelligent chatbot. Ask about weather, local customs, transportation, restaurants, and attractions. Available 24/7 in multiple languages with context-aware responses based on your destination and preferences.',
    navigationPath: '/ai-assistant'
  }
];

// Reusable Feature Card Component
const FeatureCard = ({ feature, onClick }) => {
  const IconComponent = feature.icon;
  
  return (
    <div
      onClick={() => onClick(feature)}
      className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-2 focus:outline-none focus:ring-4 focus:ring-blue-300"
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
      {/* Gradient Background */}
      <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
      
      {/* Icon Container */}
      <div className={`inline-flex items-center justify-center w-16 h-16 rounded-xl bg-gradient-to-br ${feature.color} mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
        <IconComponent className="w-8 h-8 text-white" />
      </div>
      
      {/* Content */}
      <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-gray-700 transition-colors duration-300">
        {feature.title}
      </h3>
      <p className="text-gray-600 text-sm leading-relaxed">
        {feature.shortDescription}
      </p>
      
      {/* Hover Arrow */}
      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
          <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </div>
  );
};

// Reusable Modal Component
const FeatureModal = ({ feature, isOpen, onClose, onApply }) => {
  if (!isOpen || !feature) return null;
  
  const IconComponent = feature.icon;
  
  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={`modal-title-${feature.id}`}
    >
      <div 
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl transform transition-all duration-300 scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} shadow-lg`}>
              <IconComponent className="w-6 h-6 text-white" />
            </div>
            <h2 id={`modal-title-${feature.id}`} className="text-2xl font-bold text-gray-900">
              {feature.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-300"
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
          
          {/* Key Features (could be expanded with more data) */}
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <h4 className="font-semibold text-gray-900 mb-2">Key Benefits:</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Easy to use interface</li>
              <li>• Available 24/7</li>
              <li>• Multilingual support</li>
              <li>• Offline functionality</li>
            </ul>
          </div>
        </div>
        
        {/* Footer */}
        <div className="flex items-center justify-end space-x-4 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-6 py-2 text-gray-600 hover:text-gray-800 font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-300 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={() => onApply(feature)}
            className={`px-8 py-3 bg-gradient-to-r ${feature.color} text-white font-semibold rounded-xl hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-blue-300`}
          >
            Apply Feature
          </button>
        </div>
      </div>
    </div>
  );
};

// Main Feature Selection Component
const FeatureSelectionPage = () => {
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const handleFeatureClick = (feature) => {
    setSelectedFeature(feature);
    setIsModalOpen(true);
  };
  
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedFeature(null), 300); // Delay to allow transition
  };
  
  const handleApply = (feature) => {
    console.log(`Navigating to ${feature.navigationPath}`);
    // Here you would implement navigation to the feature page
    // For example: navigate(feature.navigationPath);
    // or window.location.href = feature.navigationPath;
    alert(`Navigating to ${feature.title} feature...`);
    handleCloseModal();
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Choose Your Travel Features
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Enhance your travel experience with our powerful features. Select any feature to learn more and get started.
          </p>
        </div>
        
        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {features.map((feature) => (
            <FeatureCard
              key={feature.id}
              feature={feature}
              onClick={handleFeatureClick}
            />
          ))}
        </div>
        
        {/* Call to Action */}
        <div className="text-center mt-16">
          <div className="bg-white rounded-2xl p-8 shadow-lg max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Ready to Start Planning?
            </h2>
            <p className="text-gray-600 mb-6">
              Combine multiple features for the ultimate travel experience.
            </p>
            <button className="px-8 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-xl hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-blue-300">
              Get Started Now
            </button>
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

export default FeatureSelectionPage;