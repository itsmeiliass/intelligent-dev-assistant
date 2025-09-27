# app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv
from app.database import init_db

# Load environment variables
load_dotenv()

# Import routers
from app.routers import auth, history  # auth + history
from app.routers import github, analysis, docs, tests, refactor, advanced

# Initialize FastAPI
app = FastAPI(
    title="Intelligent Development Assistant API",
    description="API for AI-powered code analysis, documentation, and test generation.",
    version="2.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health check endpoints
@app.get("/")
async def root():
    return {"message": "Intelligent Development Assistant API is running!"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

# Include routers with proper prefixes
app.include_router(github.router, prefix="/api/github", tags=["GitHub"])
app.include_router(analysis.router, prefix="/api/analysis", tags=["Analysis"])
app.include_router(docs.router, prefix="/api/docs", tags=["Documentation"])
app.include_router(tests.router, prefix="/api/tests", tags=["Tests"])
app.include_router(refactor.router, prefix="/api/refactor", tags=["Refactoring"])
app.include_router(advanced.router, prefix="/api/advanced", tags=["Advanced Analysis"])
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])

# ⚡ Fixed history router to avoid double prefix
app.include_router(history.router, prefix="/api", tags=["History"])  # Now /api/history endpoints work

# Features endpoint
@app.get("/api/features")
async def get_features():
    return {
        "version": "2.0",
        "features": [
            {"name": "GitHub Integration", "path": "/api/github", "tags": ["GitHub"]},
            {"name": "Code Analysis", "path": "/api/analysis", "tags": ["Analysis"]},
            {"name": "Documentation Generation", "path": "/api/docs", "tags": ["Documentation"]},
            {"name": "Test Generation", "path": "/api/tests", "tags": ["Tests"]},
            {"name": "Code Refactoring", "path": "/api/refactor", "tags": ["Refactoring"]},
            {"name": "Advanced Analysis", "path": "/api/advanced", "tags": ["Advanced Analysis"]},
            {"name": "User History", "path": "/api/history", "tags": ["History"]}
        ]
    }

# Metrics endpoint
@app.get("/api/metrics")
async def get_metrics():
    return {
        "active_services": 6,
        "supported_languages": ["Python"],
        "ai_integration": "StarCoder2 Fine-tuned",
        "analysis_types": ["Basic", "Advanced", "Pattern", "Quality"],
        "performance": "High"
    }

# Initialize database
init_db()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
