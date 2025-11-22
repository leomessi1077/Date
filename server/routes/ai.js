import express from 'express';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Rule-based chatbot responses
const chatbotResponses = {
  greetings: [
    "Hi there! 👋 I'm your dating assistant. How can I help you today?",
    "Hello! I'm here to help with dating advice, conversation tips, and more!",
    "Hey! Ready to improve your dating game? Ask me anything!"
  ],
  profileTips: [
    "For a great profile: Use clear photos, write an honest bio, and highlight your unique interests! 📸",
    "Profile tip: Be authentic! Share what makes you special and what you're looking for in a partner.",
    "Make your profile stand out: Add specific hobbies, show your personality, and keep it positive!"
  ],
  conversationStarters: [
    "Try these conversation starters: 'What's your favorite way to spend weekends?' or 'If you could travel anywhere, where would you go?' 🌍",
    "Great openers: Ask about their interests shown in their profile, or share a fun fact about yourself!",
    "Start with: 'I noticed you like [interest]. What got you into that?' - shows you read their profile!"
  ],
  datingAdvice: [
    "Dating tip: Be yourself, stay positive, and don't rush! Good connections take time. 💕",
    "Remember: Communication is key! Be honest about your feelings and listen actively.",
    "Advice: Focus on having fun and getting to know people. The right person will appreciate the real you!"
  ],
  relationshipAdvice: [
    "For healthy relationships: Trust, communication, and mutual respect are essential! 💑",
    "Relationship tip: Make time for each other, support each other's goals, and keep the romance alive!",
    "Remember: Every relationship needs effort from both sides. Be patient and understanding."
  ],
  default: [
    "That's an interesting question! For dating advice, I can help with profile tips, conversation starters, or relationship guidance. What would you like to know?",
    "I'm here to help with dating! Ask me about improving your profile, starting conversations, or relationship advice.",
    "Great question! I specialize in dating advice. Would you like tips on profiles, conversations, or relationships?"
  ]
};

// Function to detect intent from user message
function detectIntent(message) {
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.match(/\b(hi|hello|hey|greetings)\b/)) {
    return 'greetings';
  }
  if (lowerMessage.match(/\b(profile|bio|photo|picture)\b/)) {
    return 'profileTips';
  }
  if (lowerMessage.match(/\b(conversation|talk|opener|start|say|message)\b/)) {
    return 'conversationStarters';
  }
  if (lowerMessage.match(/\b(date|dating|first date|meet)\b/)) {
    return 'datingAdvice';
  }
  if (lowerMessage.match(/\b(relationship|partner|couple|love)\b/)) {
    return 'relationshipAdvice';
  }

  return 'default';
}

// Function to get random response from category
function getResponse(intent) {
  const responses = chatbotResponses[intent] || chatbotResponses.default;
  return responses[Math.floor(Math.random() * responses.length)];
}

// AI Chat endpoint (now rule-based)
router.post('/chat', authenticateToken, async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({
        message: 'Please provide a message.',
      });
    }

    // Detect intent and get response
    const intent = detectIntent(message);
    const response = getResponse(intent);

    // Simulate a slight delay for more natural feel
    await new Promise(resolve => setTimeout(resolve, 500));

    res.json({ message: response });
  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({
      message: 'Sorry, I encountered an error. Please try again!',
    });
  }
});

// AI Match Score endpoint (simplified version)
router.post('/match-score', authenticateToken, async (req, res) => {
  try {
    const { userProfile, matchProfile } = req.body;

    // Calculate compatibility based on shared interests
    const userInterests = userProfile.interests || [];
    const matchInterests = matchProfile.interests || [];

    const sharedInterests = userInterests.filter(interest =>
      matchInterests.includes(interest)
    );

    const interestScore = userInterests.length > 0
      ? (sharedInterests.length / userInterests.length) * 100
      : 50;

    // Factor in age compatibility (within 5 years = bonus)
    let ageScore = 50;
    if (userProfile.age && matchProfile.age) {
      const ageDiff = Math.abs(userProfile.age - matchProfile.age);
      ageScore = Math.max(0, 100 - (ageDiff * 10));
    }

    // Calculate final score (weighted average)
    const finalScore = Math.round((interestScore * 0.6) + (ageScore * 0.4));

    // Generate reason based on score
    let reason = '';
    if (finalScore >= 80) {
      reason = `You have ${sharedInterests.length} shared interests and similar life stages - great compatibility! 🌟`;
    } else if (finalScore >= 60) {
      reason = `You share some common interests (${sharedInterests.length}) and could have good chemistry! 💫`;
    } else if (finalScore >= 40) {
      reason = `You have ${sharedInterests.length} shared interests. Opposites can attract - give it a chance! 💕`;
    } else {
      reason = `You have different interests, but that could mean exciting new experiences together! 🎯`;
    }

    res.json({
      score: finalScore,
      reason: reason
    });
  } catch (error) {
    console.error('Match score error:', error);
    res.status(500).json({
      message: 'Failed to generate match score',
      score: 50,
      reason: 'Could not calculate compatibility at this time.'
    });
  }
});

export default router;
