"""Authentication Router - Register, Login, Google OAuth, Profile Management."""
from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer
from datetime import datetime
from utils.database import get_db
from utils.security import get_password_hash, verify_password, create_access_token, decode_access_token
from models.user import UserCreate, UserLogin, UserResponse, TokenResponse, EmergencyContact
from middleware.auth import get_current_user

router = APIRouter()

@router.post("/register", response_model=TokenResponse)
async def register(user: UserCreate):
    db = get_db()
    if not db:
        raise HTTPException(status_code=503, detail="Database not connected")
    
    existing = await db.users.find_one({"email": user.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_doc = {
        "email": user.email,
        "name": user.name,
        "phone": user.phone,
        "impairment_type": user.impairment_type.value,
        "blood_type": "O+",
        "emergency_medical_info": "",
        "home_address": "",
        "work_address": "",
        "hashed_password": get_password_hash(user.password),
        "emergency_contacts": [],
        "paired_devices": [],
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
    }
    
    result = await db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)
    
    access_token = create_access_token({"sub": user_id})
    
    return TokenResponse(
        access_token=access_token,
        user=UserResponse(
            id=user_id,
            email=user.email,
            name=user.name,
            phone=user.phone,
            impairment_type=user.impairment_type.value,
        ),
    )

@router.post("/login", response_model=TokenResponse)
async def login(user: UserLogin):
    db = get_db()
    if not db:
        raise HTTPException(status_code=503, detail="Database not connected")
    
    user_doc = await db.users.find_one({"email": user.email})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    if not verify_password(user.password, user_doc["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    user_id = str(user_doc["_id"])
    access_token = create_access_token({"sub": user_id})
    
    return TokenResponse(
        access_token=access_token,
        user=UserResponse(
            id=user_id,
            email=user_doc["email"],
            name=user_doc["name"],
            phone=user_doc["phone"],
            impairment_type=user_doc["impairment_type"],
        ),
    )

@router.get("/profile", response_model=UserResponse)
async def get_profile(user_id: str = Depends(get_current_user)):
    db = get_db()
    user_doc = await db.users.find_one({"_id": user_id})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    
    return UserResponse(
        id=str(user_doc["_id"]),
        email=user_doc["email"],
        name=user_doc["name"],
        phone=user_doc["phone"],
        impairment_type=user_doc["impairment_type"],
        blood_type=user_doc.get("blood_type", "O+"),
        emergency_medical_info=user_doc.get("emergency_medical_info", ""),
        home_address=user_doc.get("home_address", ""),
        work_address=user_doc.get("work_address", ""),
        emergency_contacts=[EmergencyContact(**c) for c in user_doc.get("emergency_contacts", [])],
        created_at=user_doc["created_at"],
    )

@router.put("/profile/emergency-contacts")
async def update_emergency_contacts(
    contacts: list,
    user_id: str = Depends(get_current_user),
):
    db = get_db()
    await db.users.update_one(
        {"_id": user_id},
        {"$set": {"emergency_contacts": contacts, "updated_at": datetime.utcnow()}},
    )
    return {"success": True, "contacts": contacts}
