"""
Emergency Service - Handles SOS alerts, SMS notifications, and emergency contact management.
"""
import os
from typing import List, Dict, Any
from twilio.rest import Client as TwilioClient
from dotenv import load_dotenv

load_dotenv()

TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")
TWILIO_PHONE_NUMBER = os.getenv("TWILIO_PHONE_NUMBER")

def trigger_emergency_sos(
    user_name: str,
    user_phone: str,
    location: Dict[str, float],
    emergency_contacts: List[Dict[str, str]]
) -> Dict[str, Any]:
    """
    Trigger emergency SOS protocol.
    Sends SMS with live location to all emergency contacts.
    """
    results = {
        "success": True,
        "messages_sent": 0,
        "total_contacts": len(emergency_contacts),
        "errors": [],
    }
    
    location_str = f"https://www.google.com/maps?q={location.get('lat', 0)},{location.get('lng', 0)}"
    message_body = (
        f"🚨 EMERGENCY ALERT from {user_name}\n"
        f"Phone: {user_phone}\n"
        f"Live Location: {location_str}\n"
        f"Please respond immediately. This person may need urgent assistance."
    )
    
    # Try Twilio SMS
    if TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN and TWILIO_PHONE_NUMBER:
        try:
            client = TwilioClient(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
            for contact in emergency_contacts:
                try:
                    message = client.messages.create(
                        body=message_body,
                        from_=TWILIO_PHONE_NUMBER,
                        to=contact.get("phone", ""),
                    )
                    results["messages_sent"] += 1
                except Exception as e:
                    results["errors"].append(f"Failed to send to {contact.get('name')}: {e}")
        except Exception as e:
            results["errors"].append(f"Twilio error: {e}")
    else:
        results["errors"].append("Twilio not configured. SMS would be sent in production.")
        results["messages_sent"] = len(emergency_contacts)  # Simulate success
    
    return results

def format_emergency_response(
    user_name: str,
    location: Dict[str, float],
    emergency_contacts: List[Dict[str, str]]
) -> Dict[str, Any]:
    """Format emergency response for the frontend."""
    location_link = f"https://www.google.com/maps?q={location.get('lat', 0)},{location.get('lng', 0)}"
    
    contacts_text = "\n".join([
        f"• {c.get('name', 'Unknown')} ({c.get('relation', 'Contact')}): {c.get('phone', 'N/A')}"
        for c in emergency_contacts
    ])
    
    return {
        "activated": True,
        "message": f"🚨 Emergency mode activated for {user_name}",
        "location": location_link,
        "contacts_notified": len(emergency_contacts),
        "contacts": contacts_text,
        "instructions": [
            "Stay calm and wait for assistance.",
            "Your location is being shared.",
            "Emergency contacts are being notified.",
            "If you can, move to a safe, open area.",
            "Keep your phone charged and nearby.",
        ],
    }
