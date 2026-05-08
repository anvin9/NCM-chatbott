from flask import Flask, jsonify, render_template, request
from flask_cors import CORS
import sys
import os
import json
from datetime import datetime

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from chatbot import NCM_Bot

app = Flask(__name__,
            template_folder=os.path.join(os.path.dirname(os.path.dirname(__file__)), 'templates'),
            static_folder=os.path.join(os.path.dirname(os.path.dirname(__file__)), 'static'))

# Enable CORS for all routes
CORS(app)

# Chat history file
HISTORY_FILE = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'chat_history.json')

# Load chat history
if os.path.exists(HISTORY_FILE):
    with open(HISTORY_FILE, 'r') as f:
        chat_history = json.load(f)
else:
    chat_history = []

def save_history():
    with open(HISTORY_FILE, 'w') as f:
        json.dump(chat_history, f, indent=2)

# Initialize the bot once at startup
print("[INFO] Starting NCM Web Application...")
ncm_bot = NCM_Bot(chat_history)

@app.route("/")
def home():
    """Render the main chat interface."""
    return render_template("index.html")

@app.route("/api/chat", methods=["POST"])
def chat():
    """Handle incoming chat messages from the frontend."""
    try:
        data = request.get_json(silent=True)
        if not data or "message" not in data:
            return jsonify({
                "error": "Please provide a message in the request body.",
                "response": "",
                "charts": [],
                "studentCard": None
            }), 400

        user_message = data["message"]
        if not user_message or not user_message.strip():
            return jsonify({
                "error": "Message cannot be empty.",
                "response": "",
                "charts": [],
                "studentCard": None
            }), 400

        # Rate limiting check (basic implementation)
        session_id = data.get("sessionId", "anonymous")
        if check_rate_limit(session_id):
            return jsonify({
                "error": "Too many requests. Please wait a moment before sending another message.",
                "response": "",
                "charts": [],
                "studentCard": None
            }), 429

        bot_response = ncm_bot.process_query(user_message.strip())
        
        # Store in history
        chat_history.append({
            "timestamp": datetime.now().isoformat(),
            "user": user_message.strip(),
            "bot": str(bot_response)
        })
        # Keep only last 100 entries
        if len(chat_history) > 100:
            chat_history.pop(0)
        save_history()
        
        # Handle student details dict
        if isinstance(bot_response, dict) and "Name" in bot_response:
            return jsonify({
                "response": "",
                "studentCard": bot_response,
                "charts": [],
                "sessionId": session_id
            })
        
        if isinstance(bot_response, dict):
            return jsonify(
                {
                    "response": str(bot_response.get("response", "")),
                    "charts": bot_response.get("charts", []),
                    "studentCard": None,
                    "sessionId": session_id
                }
            )
        return jsonify({
            "response": str(bot_response),
            "charts": [],
            "studentCard": None,
            "sessionId": session_id
        })
        
    except Exception as e:
        print(f"[ERROR] Processing message: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({
            "error": "An internal server error occurred. Please try again later.",
            "response": "",
            "charts": [],
            "studentCard": None
        }), 500

@app.route("/api/history", methods=["GET"])
def get_history():
    """Return the chat history."""
    return jsonify({"history": chat_history[-20:]})  # Last 20 entries

# Rate limiting (simple in-memory implementation)
rate_limit_store = {}

def check_rate_limit(session_id, max_requests=10, window_seconds=60):
    """Simple rate limiting implementation"""
    import time
    now = time.time()
    
    if session_id not in rate_limit_store:
        rate_limit_store[session_id] = []
    
    # Clean old requests
    rate_limit_store[session_id] = [
        req_time for req_time in rate_limit_store[session_id] 
        if now - req_time < window_seconds
    ]
    
    # Check if under limit
    if len(rate_limit_store[session_id]) >= max_requests:
        return True
    
    # Add current request
    rate_limit_store[session_id].append(now)
    return False

if __name__ == "__main__":
    app.run(debug=True, port=5000)
