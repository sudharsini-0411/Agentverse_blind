"""Emergency Router - SOS alerts, emergency contact management."""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from middleware.auth import get_current_user
from services.emergency_service import trigger_emergency_sos, format_emergency_response
from utils.database import get_db

router = APIRouter()

class SOSRequest(BaseModel):
    location: Dict[str, float]
    user_message: Optional[str] = None

class SOSResponse(BaseModel):
    activated: bool
    message: str
    location: str
    contacts_notified: int
    contacts: str
    instructions: List[str]

@router.post("/sos", response_model=SOSResponse)
async def emergency_sos(request: SOSRequest, user_id: str = Depends(get_current_user)):
    """Trigger emergency SOS protocol."""
    db = get_db()
    user_doc = await db.users.find_one({"_id": user_id})
    
    user_name = user_doc.get("name", "Unknown User") if user_doc else "Unknown User"
    user_phone = user_doc.get("phone", "") if user_doc else ""
    emergency_contacts = user_doc.get("emergency_contacts", []) if user_doc else []
    
    # Trigger SOS via SMS/notifications
    sos_result = trigger_emergency_sos(
        user_name=user_name,
        user_phone=user_phone,
        location=request.location,
        emergency_contacts=emergency_contacts,
    )
    
    # Format response
    response = format_emergency_response(
        user_name=user_name,
        location=request.location,
        emergency_contacts=emergency_contacts,
    )
    
    return SOSResponse(**response)

@router.get("/contacts")
async def get_emergency_contacts(user_id: str = Depends(get_current_user)):
    """Get emergency contacts for the user."""
    db = get_db()
    user_doc = await db.users.find_one({"_id": user_id})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    return {"contacts": user_doc.get("emergency_contacts", [])}
