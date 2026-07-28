from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

class ImpairmentType(str, Enum):
    VISUALLY_IMPAIRED = "visually-impaired"
    HEARING_IMPAIRED = "hearing-impaired"
    DEAFBLIND = "deafblind"
    ELDERLY_CARE = "elderly-care"

class EmergencyContact(BaseModel):
    name: str
    relation: str
    phone: str
    is_primary: bool = False

class PairedDevice(BaseModel):
    name: str
    device_type: str  # smart-cane, haptic-band, earbuds, smart-glasses
    connected: bool = False
    battery_level: int = 0

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    phone: str
    impairment_type: ImpairmentType = ImpairmentType.VISUALLY_IMPAIRED

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    phone: str
    impairment_type: str
    blood_type: str = "O+"
    emergency_medical_info: str = ""
    home_address: str = ""
    work_address: str = ""
    emergency_contacts: List[EmergencyContact] = []
    paired_devices: List[PairedDevice] = []
    created_at: datetime

class UserInDB(BaseModel):
    id: str
    email: str
    name: str
    phone: str
    impairment_type: str
    blood_type: str
    emergency_medical_info: str
    home_address: str
    work_address: str
    hashed_password: str
    emergency_contacts: List[dict] = []
    paired_devices: List[dict] = []
    created_at: datetime
    updated_at: datetime

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
