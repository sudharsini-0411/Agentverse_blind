"""Conversation Router - Chat history, message management."""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from middleware.auth import get_current_user
from utils.database import get_db

router = APIRouter()

class Message(BaseModel):
    role: str
    content: str
    timestamp: Optional[str] = None

class ConversationResponse(BaseModel):
    messages: List[Message]
    total_count: int

@router.get("/history", response_model=ConversationResponse)
async def get_conversation_history(
    limit: int = 20,
    user_id: str = Depends(get_current_user),
):
    """Get conversation history for the user."""
    db = get_db()
    if not db:
        return ConversationResponse(messages=[], total_count=0)
    
    cursor = db.conversations.find(
        {"user_id": user_id}
    ).sort("timestamp", -1).limit(limit)
    
    messages = []
    async for doc in cursor:
        messages.append(Message(
            role=doc.get("role", "user"),
            content=doc.get("content", ""),
            timestamp=doc.get("timestamp", ""),
        ))
    
    return ConversationResponse(
        messages=list(reversed(messages)),
        total_count=len(messages),
    )

@router.delete("/history")
async def clear_conversation_history(user_id: str = Depends(get_current_user)):
    """Clear all conversation history for the user."""
    db = get_db()
    if db:
        await db.conversations.delete_many({"user_id": user_id})
    return {"success": True, "message": "Conversation history cleared"}
