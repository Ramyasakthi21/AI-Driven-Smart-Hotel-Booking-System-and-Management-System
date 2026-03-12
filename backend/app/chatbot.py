from flask import Blueprint, request, jsonify, session
import re
from datetime import datetime
from collections import defaultdict

chatbot_bp = Blueprint('chatbot', __name__)

# ============================================================================
# SELF-CONTAINED NLP CHATBOT - NO EXTERNAL APIs
# ============================================================================

# In-memory conversation context (session-based)
# Key: session_id, Value: {"history": [], "context": {}, "last_intent": ""}
conversation_memory = defaultdict(lambda: {
    "history": [],
    "context": {},
    "last_intent": None,
    "user_name": None
})

# Hotel Information Database
HOTEL_INFO = {
    "name": "RD Serenity Hotel",
    "address": "123 Hotel Street, City, Country",
    "phone": "+1-234-567-8900",
    "email": "info@rdserenity.com",
    "check_in": "14:00",
    "check_out": "11:00",
    "rooms": {
        "standard": {"name": "Standard Room", "price": 5000, "features": "Free Wi-Fi, Pool Access, Breakfast"},
        "deluxe": {"name": "Deluxe Suite", "price": 12000, "features": "All Standard + Spa Access, Premium Toiletries"},
        "presidential": {"name": "Presidential Penthouse", "price": 40000, "features": "All Deluxe + Private Butler, Jacuzzi"}
    },
    "amenities": [
        "Heated Outdoor Pool",
        "24/7 Fitness Center",
        "Luxury Spa & Wellness Center",
        "Gourmet Restaurant & Bar",
        "Complimentary High-Speed Wi-Fi",
        "Business Center",
        "Concierge Service",
        "Valet Parking"
    ],
    "policies": {
        "booking": "24 hours advance booking required",
        "cancellation": "Free cancellation up to 48 hours before check-in",
        "payment": "We accept all major credit cards and digital wallets"
    }
}

# ============================================================================
# INTENT RECOGNITION ENGINE
# ============================================================================

INTENT_PATTERNS = {
    "greeting": [
        r"\b(hello+|hi+|hey+|greetings|good\s*(morning|afternoon|evening|day)|howdy|hola)\b",
    ],
    "farewell": [
        r"\b(bye|goodbye|see\s*you|thanks|thank\s*you|that'?s?\s*all)\b",
    ],
    "room_inquiry": [
        r"\b(room|suite|accommodation|stay|book|reserve|availab)\b",
    ],
    "pricing": [
        r"\b(price|cost|rate|how\s*much|expensive|cheap|afford|budget)\b",
    ],
    "amenities": [
        r"\b(amenit|facility|facilities|pool|gym|spa|wifi|internet|restaurant|food|breakfast|parking)\b",
    ],
    "location": [
        r"\b(where|location|address|locat|find\s*you|directions)\b",
    ],
    "contact": [
        r"\b(contact|phone|email|call|reach|number)\b",
    ],
    "policies": [
        r"\b(policy|policies|rule|cancel|refund|check.?in|check.?out|payment)\b",
    ],
    "login_help": [
        r"\b(login|log.?in|sign.?in|register|sign.?up|account|member)\b",
    ],
    "help": [
        r"\b(help|assist|support|what\s*can\s*you|how\s*can\s*you)\b",
    ],
    "name_introduction": [
        r"(my\s*name\s*is|i'?m|call\s*me)\s+([a-zA-Z]+)",
    ]
}

def detect_intent(message):
    """Detect user intent using regex pattern matching"""
    message_lower = message.lower()
    
    # Check each intent pattern
    for intent, patterns in INTENT_PATTERNS.items():
        for pattern in patterns:
            if re.search(pattern, message_lower):
                return intent
    
    return "unknown"

# ============================================================================
# SENTIMENT ANALYSIS (Simple keyword-based)
# ============================================================================

POSITIVE_WORDS = ["great", "excellent", "wonderful", "amazing", "love", "perfect", "good", "nice", "beautiful"]
NEGATIVE_WORDS = ["bad", "terrible", "awful", "hate", "poor", "disappointed", "worst", "horrible"]

def detect_sentiment(message):
    """Simple sentiment detection"""
    message_lower = message.lower()
    
    positive_count = sum(1 for word in POSITIVE_WORDS if word in message_lower)
    negative_count = sum(1 for word in NEGATIVE_WORDS if word in message_lower)
    
    if positive_count > negative_count:
        return "positive"
    elif negative_count > positive_count:
        return "negative"
    else:
        return "neutral"

# ============================================================================
# RESPONSE GENERATION ENGINE
# ============================================================================

def generate_response(intent, message, context, sentiment):
    """Generate contextual responses based on intent and sentiment"""
    
    user_name = context.get("user_name", "")
    greeting_prefix = f"{user_name}, " if user_name else ""
    
    # Adjust tone based on sentiment
    if sentiment == "negative":
        empathy_prefix = "I understand your concern. "
    elif sentiment == "positive":
        empathy_prefix = "I'm glad you're interested! "
    else:
        empathy_prefix = ""
    
    responses = {
        "greeting": [
            f"Hello{', ' + user_name if user_name else ''}! 🌟 Welcome to {HOTEL_INFO['name']}. I'm your virtual assistant. How may I help you today?",
            f"Hi there{', ' + user_name if user_name else ''}! Welcome to {HOTEL_INFO['name']}. What can I assist you with?",
            f"Greetings! Welcome to {HOTEL_INFO['name']}. I'm here to help you with any questions about our hotel."
        ],
        "farewell": [
            f"Thank you for chatting with me! We look forward to welcoming you to {HOTEL_INFO['name']}. Have a wonderful day! 🌺",
            "You're welcome! Feel free to reach out anytime. Have a great day!",
            "Thank you! We hope to see you soon at our hotel. Take care!"
        ],
        "room_inquiry": [
            f"{empathy_prefix}We offer three exquisite room types:\n\n" +
            f"🏨 **Standard Room** - ₹{HOTEL_INFO['rooms']['standard']['price']}/night\n{HOTEL_INFO['rooms']['standard']['features']}\n\n" +
            f"✨ **Deluxe Suite** - ₹{HOTEL_INFO['rooms']['deluxe']['price']}/night\n{HOTEL_INFO['rooms']['deluxe']['features']}\n\n" +
            f"👑 **Presidential Penthouse** - ₹{HOTEL_INFO['rooms']['presidential']['price']}/night\n{HOTEL_INFO['rooms']['presidential']['features']}\n\n" +
            "Click 'Get Started' to book your perfect stay!"
        ],
        "pricing": [
            f"{empathy_prefix}Our room rates are:\n" +
            f"• Standard Room: ₹{HOTEL_INFO['rooms']['standard']['price']}/night\n" +
            f"• Deluxe Suite: ₹{HOTEL_INFO['rooms']['deluxe']['price']}/night\n" +
            f"• Presidential Penthouse: ₹{HOTEL_INFO['rooms']['presidential']['price']}/night\n\n" +
            "All rates include complimentary breakfast and Wi-Fi. Register to check availability and special offers!"
        ],
        "amenities": [
            f"{empathy_prefix}We pride ourselves on world-class amenities:\n\n" +
            "\n".join([f"✓ {amenity}" for amenity in HOTEL_INFO['amenities']]) +
            "\n\nEvery stay is designed for ultimate comfort and luxury!"
        ],
        "location": [
            f"{empathy_prefix}You can find us at:\n\n" +
            f"📍 **{HOTEL_INFO['address']}**\n\n" +
            f"We're centrally located with easy access to major attractions. Need directions? Feel free to contact us!"
        ],
        "contact": [
            f"{empathy_prefix}You can reach us at:\n\n" +
            f"📞 Phone: {HOTEL_INFO['phone']}\n" +
            f"📧 Email: {HOTEL_INFO['email']}\n\n" +
            "Our team is available 24/7 to assist you!"
        ],
        "policies": [
            f"{empathy_prefix}Here are our key policies:\n\n" +
            f"🕐 Check-in: {HOTEL_INFO['check_in']}\n" +
            f"🕐 Check-out: {HOTEL_INFO['check_out']}\n" +
            f"📋 Booking: {HOTEL_INFO['policies']['booking']}\n" +
            f"🔄 Cancellation: {HOTEL_INFO['policies']['cancellation']}\n" +
            f"💳 Payment: {HOTEL_INFO['policies']['payment']}\n\n" +
            "Have specific questions? I'm here to help!"
        ],
        "login_help": [
            f"{greeting_prefix}You can access your account by clicking the **'Sign In'** button at the top of the page.\n\n" +
            "New here? Click **'Get Started'** to create an account and unlock exclusive member benefits!"
        ],
        "help": [
            f"{greeting_prefix}I can help you with:\n\n" +
            "🏨 Room types and availability\n" +
            "💰 Pricing and special offers\n" +
            "🌟 Hotel amenities and services\n" +
            "📍 Location and contact information\n" +
            "📋 Booking and cancellation policies\n" +
            "👤 Account login and registration\n\n" +
            "What would you like to know?"
        ],
        "unknown": [
            f"{greeting_prefix}I'm not quite sure about that, but I'm here to help! I can assist you with:\n\n" +
            "• Room information and booking\n" +
            "• Amenities and services\n" +
            "• Location and contact details\n" +
            "• Hotel policies\n\n" +
            "What would you like to know?"
        ]
    }
    
    # Return first response for each intent (can be randomized for variety)
    return responses.get(intent, responses["unknown"])[0]

# ============================================================================
# CONTEXT EXTRACTION
# ============================================================================

def extract_name(message):
    """Extract user name from introduction"""
    patterns = [
        r"(?:my\s*name\s*is|i'?m|call\s*me)\s+([a-zA-Z]+)",
        r"^([a-zA-Z]+)\s*here",
    ]
    
    for pattern in patterns:
        match = re.search(pattern, message, re.IGNORECASE)
        if match:
            return match.group(1).capitalize()
    return None

# ============================================================================
# MAIN CHAT ENDPOINT
# ============================================================================

@chatbot_bp.route('/chat', methods=['POST'])
def chat():
    """Main chatbot endpoint with self-contained NLP"""
    
    if not request.is_json:
        return jsonify({"error": "Missing JSON in request"}), 400

    data = request.get_json()
    user_message = data.get('message', '').strip()
    session_id = data.get('session_id', 'default')  # Frontend should send a unique session ID

    if not user_message:
        return jsonify({"error": "Empty message"}), 400

    try:
        # Get conversation context
        context = conversation_memory[session_id]
        
        # Detect intent and sentiment
        intent = detect_intent(user_message)
        sentiment = detect_sentiment(user_message)
        
        # Extract name if user introduces themselves
        name = extract_name(user_message)
        if name:
            context["user_name"] = name
            context["context"]["name_known"] = True
        
        # Generate response
        reply = generate_response(intent, user_message, context, sentiment)
        
        # Update conversation history
        context["history"].append({
            "user": user_message,
            "bot": reply,
            "intent": intent,
            "sentiment": sentiment,
            "timestamp": datetime.now().isoformat()
        })
        
        # Keep only last 10 messages to prevent memory bloat
        if len(context["history"]) > 10:
            context["history"] = context["history"][-10:]
        
        context["last_intent"] = intent
        
        return jsonify({
            "reply": reply,
            "intent": intent,
            "sentiment": sentiment
        }), 200

    except Exception as e:
        print(f"Chatbot Error: {str(e)}")
        return jsonify({
            "reply": "I apologize, but I'm experiencing a technical issue. Please try again in a moment, or contact our reception for immediate assistance.",
            "error": str(e)
        }), 500
