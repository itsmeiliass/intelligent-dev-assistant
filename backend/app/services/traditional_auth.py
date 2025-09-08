# app/services/traditional_auth.py
from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models.user import User
from app.services.auth_service import get_password_hash, verify_password, create_access_token
from datetime import datetime, timedelta
import re

def validate_email(email: str) -> bool:
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def validate_password(password: str) -> tuple[bool, str]:
    """Validate password strength"""
    if len(password) < 8:
        return False, "Password must be at least 8 characters long"
    if not any(char.isdigit() for char in password):
        return False, "Password must contain at least one number"
    if not any(char.isupper() for char in password):
        return False, "Password must contain at least one uppercase letter"
    if not any(char.islower() for char in password):
        return False, "Password must contain at least one lowercase letter"
    return True, ""

async def register_user(
    db: Session, 
    email: str, 
    password: str, 
    username: str, 
    name: str = None
) -> dict:
    """Register a new user with email and password"""
    
    # Validate inputs
    if not validate_email(email):
        raise HTTPException(status_code=400, detail="Invalid email format")
    
    is_valid, message = validate_password(password)
    if not is_valid:
        raise HTTPException(status_code=400, detail=message)
    
    # Check if user already exists
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    
    if db.query(User).filter(User.username == username).first():
        raise HTTPException(status_code=400, detail="Username already taken")
    
    # Create new user
    hashed_password = get_password_hash(password)
    user = User(
        email=email,
        username=username,
        password_hash=hashed_password,
        name=name,
        is_verified=False  # Would need email verification in production
    )
    
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Create access token
    token_data = {"sub": user.public_id, "username": user.username}
    access_token = create_access_token(token_data)
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user.to_dict()
    }

async def login_user(db: Session, email: str, password: str) -> dict:
    """Login user with email and password"""
    
    # Find user by email
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=400, detail="Invalid email or password")
    
    # Check if user has password auth (not just GitHub)
    if not user.password_hash:
        raise HTTPException(status_code=400, detail="Please use GitHub login or reset password")
    
    # Verify password
    if not verify_password(password, user.password_hash):
        raise HTTPException(status_code=400, detail="Invalid email or password")
    
    # Create access token
    token_data = {"sub": user.public_id, "username": user.username}
    access_token = create_access_token(token_data)
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user.to_dict()
    }

async def update_password(db: Session, user: User, current_password: str, new_password: str) -> bool:
    """Update user password"""
    
    if not verify_password(current_password, user.password_hash):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    
    is_valid, message = validate_password(new_password)
    if not is_valid:
        raise HTTPException(status_code=400, detail=message)
    
    user.password_hash = get_password_hash(new_password)
    db.commit()
    
    return True