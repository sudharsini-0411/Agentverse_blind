"""
VisionAssist AI - FastAPI Backend Server
Complete production-ready API for AI-powered accessibility assistant.
"""
import os
import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv

from utils.database import connect_db, close_db
from routers import auth, vision, assistant, navigation, emergency, conversation

load_dotenv()

app = FastAPI(
    title="VisionAssist AI API",
    description="AI-powered accessibility assistant for visually impaired users",
    version="1.0.0",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup event
@app.on_event("startup")
async def startup():
    await connect_db()

# Shutdown event
@app.on_event("shutdown")
async def shutdown():
    await close_db()

# Health check
@app.get("/api/health")
async def health():
    return {
        "status": "ok",
        "service": "VisionAssist AI",
        "version": "1.0.0",
    }

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(vision.router, prefix="/api/vision", tags=["Computer Vision"])
app.include_router(assistant.router, prefix="/api/assistant", tags=["AI Assistant"])
app.include_router(navigation.router, prefix="/api/navigation", tags=["Navigation"])
app.include_router(emergency.router, prefix="/api/emergency", tags=["Emergency"])
app.include_router(conversation.router, prefix="/api/conversation", tags=["Conversation"])

# Serve React frontend in production
FRONTEND_DIST = os.path.join(os.path.dirname(__file__), "..", "dist")
if os.path.exists(FRONTEND_DIST):
    app.mount("/", StaticFiles(directory=FRONTEND_DIST, html=True), name="frontend")

if __name__ == "__main__":
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("main:app", host=host, port=port, reload=True)
