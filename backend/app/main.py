import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.db.database import engine, Base
from app.api import auth, clients, cases, hearings, drafts, documents

import sys

# Initialize database tables if not running tests
if "pytest" not in sys.modules:
    Base.metadata.create_all(bind=engine)
    
    # Auto-seed if the database is empty
    from app.db.database import SessionLocal
    from app.db.models import User
    from app.db.seed import seed_db
    
    db = SessionLocal()
    try:
        if db.query(User).count() == 0:
            print("Database is empty. Auto-seeding default credentials...")
            seed_db()
            print("Auto-seeding complete.")
    except Exception as e:
        print(f"Auto-seed check skipped or failed: {e}")
    finally:
        db.close()



app = FastAPI(
    title="LegalFlow AI API",
    description="Backend API for LegalFlow AI management and document generation platform.",
    version="1.0.0"
)

# Mount static folder to serve files uploaded locally
static_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "static")
os.makedirs(static_dir, exist_ok=True)
app.mount("/static", StaticFiles(directory=static_dir), name="static")


# Set up CORS middleware to allow the frontend to access it
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(clients.router, prefix="/api/clients", tags=["Clients"])
app.include_router(cases.router, prefix="/api/cases", tags=["Cases"])
app.include_router(hearings.router, prefix="/api/hearings", tags=["Hearings"])
app.include_router(drafts.router, prefix="/api/drafts", tags=["AI Drafts"])
app.include_router(documents.router, prefix="/api/documents", tags=["Documents"])

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "LegalFlow AI Backend"}
