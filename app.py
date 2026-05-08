from flask import Flask, jsonify, render_template, request
from chatbot import NCM_Bot
import json
import os
from datetime import datetime

app = Flask(__name__)

# Chat history file
HISTORY_FILE = 'chat_history.json'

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
    data = request.get_json(silent=True)
    if not data or "message" not in data:
        return jsonify({"response": "Please enter a message."}), 400

    user_message = data["message"]
    try:
        bot_response = ncm_bot.process_query(user_message)
        
        # Store in history
        chat_history.append({
            "timestamp": datetime.now().isoformat(),
            "user": user_message,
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
                "charts": []
            })
        
        if isinstance(bot_response, dict):
            return jsonify(
                {
                    "response": str(bot_response.get("response", "")),
                    "charts": bot_response.get("charts", []),
                }
            )
        return jsonify({"response": str(bot_response), "charts": [], "studentCard": None})
    except Exception as e:
        import traceback
        print(f"[ERROR] Processing message: {e}")
        traceback.print_exc()
        return jsonify({"error": str(e), "response": "Something went wrong while processing your message."}), 500

@app.route("/api/history", methods=["GET"])
def get_history():
    """Return the chat history."""
    return jsonify({"history": chat_history[-20:]})  # Last 20 entries

if __name__ == "__main__":
    app.run(debug=True, port=5000)
