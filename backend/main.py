from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import init_db

# Import routers
from auth.routes import router as auth_router
from skills.routes import router as skills_router
from exchange_requests.routes import router as requests_router
from trust.routes import router as trust_router
from feedback.routes import router as feedback_router
from chat.routes import router as chat_router
from location.routes import router as location_router
from admin.routes import router as admin_router

# Create FastAPI app
app = FastAPI(
    title="Hyperlocal Skill Exchange Platform",
    description="A trust-based skill bartering platform with real-time chat and location discovery",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router)
app.include_router(skills_router)
app.include_router(requests_router)
app.include_router(trust_router)
app.include_router(feedback_router)
app.include_router(chat_router)
app.include_router(location_router)
app.include_router(admin_router)


@app.on_event("startup")
async def startup_event():
    """Initialize database on startup"""
    try:
        # Test MongoDB connection
        from database import client
        client.admin.command('ping')
        print("✅ MongoDB connected successfully")
        
        # Initialize database indexes
        init_db()
        print("✅ Database initialized")
        print("🚀 Server started successfully")
    except Exception as e:
        print(f"❌ MongoDB connection failed: {e}")
        print("⚠️ Please ensure MongoDB is running on mongodb://localhost:27017")
        print("   Or update MONGODB_URL in .env file")


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Welcome to Hyperlocal Skill Exchange Platform",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
