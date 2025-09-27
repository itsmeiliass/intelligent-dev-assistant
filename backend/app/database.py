# app/database.py
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models.user import Base
from app.models.history import Base as HistoryBase
import os

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:123@localhost:5433/ida_db")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    Base.metadata.create_all(bind=engine)
    HistoryBase.metadata.create_all(bind=engine)  # Add this line