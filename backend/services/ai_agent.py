"""
AI Agent - The brain of VisionAssist AI.
Handles intent detection, tool calling, conversation memory, and response generation.
"""
import json
import os
from typing import Optional, List, Dict, Any
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

# System prompt for the AI assistant
SYSTEM_PROMPT = """You are VisionAssist AI — an intelligent voice-controlled assistant for visually impaired users.

Your capabilities:
1. CAMERA: "open camera" - Open the camera view for object detection
2. OBJECT_DETECTION: "what's around me", "what do you see", "describe the scene" - Analyze camera feed
3. OCR: "read this", "read the text", "what does this say", "read medicine label" - Read text from camera
4. NAVIGATION: "navigate to [place]", "take me to [place]", "start navigation" - Start GPS navigation
5. LOCATION: "where am I", "what's my location", "find my position" - Get current location
6. EMERGENCY: "call emergency", "send help", "SOS", "emergency" - Trigger emergency protocol
7. COLOR_DETECTION: "what color is this" - Detect object color from camera
8. PERSON_DETECTION: "who is there", "how many people" - Count/detect people
9. HELP: "help", "what can you do", "commands" - List available commands
10. GENERAL: conversation, greetings, thanks - Natural conversation

Rules:
- For any camera-related task, respond with { "tool": "OPEN_CAMERA" }
- For navigation, respond with { "tool": "NAVIGATE", "destination": "extracted destination" }
- For object detection/scene description, respond with { "tool": "OBJECT_DETECTION" }
- For OCR/reading text, respond with { "tool": "OCR" }
- For location queries, respond with { "tool": "GET_LOCATION" }
- For emergency, respond with { "tool": "EMERGENCY" }
- For color detection, respond with { "tool": "COLOR_DETECTION" }
- For person detection/counting, respond with { "tool": "PERSON_DETECTION" }
- For help/commands, respond with { "tool": "HELP" }
- For general conversation, respond naturally and warmly

ALWAYS respond in JSON format with keys: "tool", "response", "speakable_text"
The "response" is the text to display. "speakable_text" is optimized for TTS.
"""

class ConversationMemory:
    """Maintains conversation history for context."""
    def __init__(self, max_messages: int = 10):
        self.messages = []
        self.max_messages = max_messages
        self.last_destination = "the library"
        self.last_speakable_text = "VisionAssist AI is ready to help."
    
    def add(self, role: str, content: str):
        self.messages.append({"role": role, "content": content, "timestamp": datetime.now().isoformat()})
        if len(self.messages) > self.max_messages:
            self.messages.pop(0)
    
    def get_context(self) -> str:
        if not self.messages:
            return ""
        recent = self.messages[-6:]
        context = "\n".join([f"{m['role']}: {m['content']}" for m in recent])
        return context
    
    def clear(self):
        self.messages = []
        self.last_destination = "the library"
        self.last_speakable_text = "VisionAssist AI is ready to help."

_conversations: Dict[str, ConversationMemory] = {}

def get_conversation(user_id: str) -> ConversationMemory:
    if user_id not in _conversations:
        _conversations[user_id] = ConversationMemory()
    return _conversations[user_id]

def detect_intent(text: str) -> str:
    text_lower = text.lower().strip()
    
    emergency_keywords = ["emergency", "sos", "help me", "call emergency", "send help", "i'm in danger", "save me", "urgent", "call my emergency contact", "send emergency message"]
    if any(kw in text_lower for kw in emergency_keywords):
        return "EMERGENCY"
    
    repeat_keywords = ["repeat", "say that again", "what did you say", "repeat instructions", "say again"]
    if any(kw in text_lower for kw in repeat_keywords):
        return "REPEAT"

    stop_nav_keywords = ["stop navigation", "cancel navigation", "end navigation", "stop guide", "pause navigation"]
    if any(kw in text_lower for kw in stop_nav_keywords):
        return "STOP_NAVIGATE"
        
    lost_keywords = ["i'm lost", "im lost", "i am lost", "lost my way", "don't know where i am"]
    if any(kw in text_lower for kw in lost_keywords):
        return "LOST"

    how_far_keywords = ["how far", "how far is it", "how much distance", "distance remaining"]
    if any(kw in text_lower for kw in how_far_keywords):
        return "HOW_FAR"
    
    camera_keywords = ["open camera", "start camera", "launch camera", "show camera", "camera view"]
    if any(kw in text_lower for kw in camera_keywords):
        return "OPEN_CAMERA"
    
    detect_keywords = ["what do you see", "what's around me", "what objects are around me", "describe scene", "describe this scene", "describe this",
                       "what is around", "what is in front of me", "what's in front", "analyze scene",
                       "what objects", "detect objects", "what is there", "what can you see",
                       "tell me what", "look around", "look at this", "what do i see", "what obstacles are ahead"]
    if any(kw in text_lower for kw in detect_keywords):
        return "OBJECT_DETECTION"
    
    ocr_keywords = ["read this", "read the text", "what does this say", "read text",
                    "read label", "read medicine label", "read medicine", "read document", "read sign",
                    "what is written", "can you read", "read that", "read this document", "read text on screen", "ocr"]
    if any(kw in text_lower for kw in ocr_keywords):
        return "OCR"
    
    navigate_keywords = ["navigate to", "take me to", "go to", "bring me to",
                         "start navigation", "direct me to", "guide me to",
                         "how do i get to", "find my way to", "lead me to", "find the restroom", "take me to the nearest hospital"]
    if any(kw in text_lower for kw in navigate_keywords):
        return "NAVIGATE"
    
    location_keywords = ["where am i", "my location", "current location", "find me",
                         "where is this", "what's my location", "where are we",
                         "what is my position", "my position", "gps location"]
    if any(kw in text_lower for kw in location_keywords):
        return "GET_LOCATION"
    
    color_keywords = ["what color", "detect color", "color of", "what colour", "what color is this object", "what color is this"]
    if any(kw in text_lower for kw in color_keywords):
        return "COLOR_DETECTION"
    
    person_keywords = ["how many people", "who is there", "who is in front",
                       "detect people", "is anyone there", "count people",
                       "who is standing", "who is standing in front of me", "how many people are here", "who is here"]
    if any(kw in text_lower for kw in person_keywords):
        return "PERSON_DETECTION"
    
    help_keywords = ["help", "what can you do", "commands", "capabilities",
                     "what do you do", "how to use", "features", "guide", "tutorial"]
    if any(kw in text_lower for kw in help_keywords):
        return "HELP"
    
    greetings = ["hello", "hi", "hey", "good morning", "good afternoon", "good evening",
                 "greetings", "howdy", "what's up", "yo"]
    if any(kw in text_lower for kw in greetings):
        return "GREETING"
    
    thanks = ["thank you", "thanks", "thank you so much", "thanks a lot", "appreciate it",
              "thanks for your help", "thank you very much"]
    if any(kw in text_lower for kw in thanks):
        return "THANKS"
    
    return "GENERAL"

def extract_destination(text: str) -> str:
    text_lower = text.lower()
    patterns = [
        "navigate me to the ", "navigate to the ", "navigate to ",
        "take me to the nearest ", "take me to the ", "take me to ",
        "go to ", "bring me to ", "find the ",
        "direct me to ", "guide me to ", "how do i get to ",
        "find my way to ", "lead me to ", "i want to go to ",
        "i need to go to ", "can you take me to "
    ]
    for pattern in patterns:
        if pattern in text_lower:
            dest = text_lower.split(pattern)[-1].strip()
            for suffix in [" please", " please.", " thanks", ".", "!"]:
                if dest.endswith(suffix):
                    dest = dest[:-len(suffix)]
            return dest.strip().title()
    return text.strip().title()

def generate_response(user_id: str, text: str) -> Dict[str, Any]:
    conversation = get_conversation(user_id)
    conversation.add("user", text)
    
    intent = detect_intent(text)
    destination = extract_destination(text) if intent == "NAVIGATE" else ""
    if destination and intent == "NAVIGATE":
        conversation.last_destination = destination
    
    response_data = {
        "tool": None,
        "response": "",
        "speakable_text": "",
        "destination": destination if intent == "NAVIGATE" else None,
    }
    
    if intent == "GREETING":
        response_data["tool"] = "GENERAL"
        response_data["response"] = "Hello! How can I help you today? You can ask me to open camera, read text, describe surroundings, or navigate."
        response_data["speakable_text"] = "Hello! How can I help you today?"
    
    elif intent == "THANKS":
        response_data["tool"] = "GENERAL"
        response_data["response"] = "You're welcome! I'm always here to assist you."
        response_data["speakable_text"] = "You're welcome."
    
    elif intent == "LOST":
        response_data["tool"] = "GET_LOCATION"
        response_data["response"] = "Don't worry. I'll help you navigate safely. Fetching your location now."
        response_data["speakable_text"] = "Don't worry. I'll help you navigate safely."
    
    elif intent == "HOW_FAR":
        response_data["tool"] = "NAVIGATE"
        dest_name = conversation.last_destination or "your destination"
        response_data["response"] = f"Approximately 200 meters ahead to {dest_name}."
        response_data["speakable_text"] = f"Approximately 200 meters ahead to {dest_name}."
    
    elif intent == "REPEAT":
        response_data["tool"] = "REPEAT"
        repeat_text = conversation.last_speakable_text or "Continue straight for 200 meters."
        response_data["response"] = f"Repeating: {repeat_text}"
        response_data["speakable_text"] = repeat_text
    
    elif intent == "STOP_NAVIGATE":
        response_data["tool"] = "STOP_NAVIGATE"
        response_data["response"] = "Navigation stopped. Voice guidance is now paused."
        response_data["speakable_text"] = "Navigation stopped."
    
    elif intent == "HELP":
        response_data["tool"] = "HELP"
        response_data["response"] = "I can open camera, describe scenes, read documents, navigate, locate you, and trigger emergency SOS."
        response_data["speakable_text"] = "I can open camera, describe scenes, read documents, navigate, locate you, and trigger emergency SOS."
    
    elif intent == "EMERGENCY":
        response_data["tool"] = "EMERGENCY"
        response_data["response"] = "EMERGENCY MODE ACTIVATED. Stay calm. Help is being notified and live location shared."
        response_data["speakable_text"] = "Emergency mode activated. Stay calm. Help is being notified. Your location is being shared."
    
    elif intent == "OPEN_CAMERA":
        response_data["tool"] = "OPEN_CAMERA"
        response_data["response"] = "Opening camera view for spatial vision analysis."
        response_data["speakable_text"] = "Opening camera view."
    
    elif intent == "OBJECT_DETECTION":
        response_data["tool"] = "OBJECT_DETECTION"
        response_data["response"] = "Analyzing scene around you. Point your camera forward."
        response_data["speakable_text"] = "Analyzing the scene around you. Point your camera forward."
    
    elif intent == "OCR":
        response_data["tool"] = "OCR"
        response_data["response"] = "Activating OCR reader mode. Point your camera at the text or medicine label."
        response_data["speakable_text"] = "Activating text reader mode. Point your camera at the text."
    
    elif intent == "NAVIGATE":
        response_data["tool"] = "NAVIGATE"
        dest_str = destination or "your destination"
        response_data["response"] = f"Navigation started for {dest_str}. Walk straight 200 meters ahead."
        response_data["speakable_text"] = f"Navigation started to {dest_str}. Walk straight ahead."
    
    elif intent == "GET_LOCATION":
        response_data["tool"] = "GET_LOCATION"
        response_data["response"] = "Fetching your current GPS location and reverse geocoding."
        response_data["speakable_text"] = "Fetching your current location."
    
    elif intent == "COLOR_DETECTION":
        response_data["tool"] = "COLOR_DETECTION"
        response_data["response"] = "Analyzing object color from camera frame."
        response_data["speakable_text"] = "Analyzing object color."
    
    elif intent == "PERSON_DETECTION":
        response_data["tool"] = "PERSON_DETECTION"
        response_data["response"] = "Scanning for people in front of you."
        response_data["speakable_text"] = "Scanning for people in front of you."
    
    else:
        response_data["tool"] = "GENERAL"
        response_data["response"] = f"I heard: '{text}'. How can I assist you today?"
        response_data["speakable_text"] = f"I heard: '{text}'. How can I assist you today?"
    
    conversation.last_speakable_text = response_data["speakable_text"]
    conversation.add("assistant", response_data["speakable_text"])
    return response_data


async def generate_openai_response(user_id: str, text: str) -> Dict[str, Any]:
    """Use OpenAI for advanced intent detection and response generation."""
    if not OPENAI_API_KEY:
        return generate_response(user_id, text)
    
    try:
        import openai
        client = openai.OpenAI(api_key=OPENAI_API_KEY)
        
        conversation = get_conversation(user_id)
        messages = [
            {"role": "system", "content": SYSTEM_PROMPT},
        ]
        
        for msg in conversation.messages[-6:]:
            messages.append({"role": msg["role"], "content": msg["content"]})
        
        messages.append({"role": "user", "content": text})
        
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=messages,
            response_format={"type": "json_object"},
            max_tokens=300,
        )
        
        result = json.loads(response.choices[0].message.content)
        conversation.add("user", text)
        conversation.add("assistant", result.get("speakable_text", result.get("response", "")))
        return result
    except Exception as e:
        print(f"OpenAI error, falling back to rule-based: {e}")
        return generate_response(user_id, text)
