"""AI Assistant Router - Voice command processing and AI agent interaction."""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from middleware.auth import get_current_user
from services.ai_agent import generate_response, generate_openai_response, get_conversation

router = APIRouter()

class AssistantRequest(BaseModel):
    text: str
    location: Optional[Dict[str, float]] = None

class AssistantResponse(BaseModel):
    tool: Optional[str]
    response: str
    speakable_text: str
    destination: Optional[str] = None
    action_required: Optional[str] = None

@router.post("/process", response_model=AssistantResponse)
async def process_command(request: AssistantRequest, user_id: str = Depends(get_current_user)):
    """Process a voice command from the user."""
    if not request.text or not request.text.strip():
        raise HTTPException(status_code=400, detail="No text provided")
    
    # Generate AI response with fallback
    result = await generate_openai_response(user_id, request.text)
    
    return AssistantResponse(
        tool=result.get("tool"),
        response=result.get("response", ""),
        speakable_text=result.get("speakable_text", ""),
        destination=result.get("destination"),
        action_required=result.get("tool"),
    )

@router.post("/clear-memory")
async def clear_memory(user_id: str = Depends(get_current_user)):
    """Clear conversation memory for the user."""
    conversation = get_conversation(user_id)
    conversation.clear()
    return {"success": True, "message": "Conversation memory cleared"}

@router.get("/memory")
async def get_memory(user_id: str = Depends(get_current_user)):
    """Get conversation history summary."""
    conversation = get_conversation(user_id)
    return {
        "message_count": len(conversation.messages),
        "recent_messages": conversation.messages[-6:],
    }
