from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import user, asset
from app.core.db import init_db, SessionLocal
from app.models.user import User

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    init_db()
    # Seed default admin user if not present
    db = SessionLocal()
    try:
        if not db.query(User).filter(User.username == "admin").first():
            db.add(User(username="admin", password="test", department="IT", role="admin"))
            db.commit()
    finally:
        db.close()

app.include_router(user.router)
app.include_router(asset.router)

@app.get("/")
def read_root():
    return {"message": "Hello, Urban Infra Management!"}
