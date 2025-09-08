# app/routers/auth.py
from fastapi import APIRouter, Depends, HTTPException, Request, Body
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.github_oauth import github_oauth_callback
from app.services.traditional_auth import register_user, login_user, update_password
from app.models.user import User
from app.services.auth_service import decode_access_token
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

router = APIRouter()

GITHUB_CLIENT_ID = os.getenv("GITHUB_CLIENT_ID")
GITHUB_CLIENT_SECRET = os.getenv("GITHUB_CLIENT_SECRET")
GITHUB_REDIRECT_URI = os.getenv("GITHUB_REDIRECT_URI")


# ---------------------------
# GitHub OAuth Routes
# ---------------------------

@router.get("/github")
async def login_with_github():
    # Check if environment variables are set
    if not GITHUB_CLIENT_ID or GITHUB_CLIENT_ID == "None":
        raise HTTPException(
            status_code=500,
            detail="GitHub OAuth not configured. Please set GITHUB_CLIENT_ID in your .env file"
        )

    if not GITHUB_CLIENT_SECRET or GITHUB_CLIENT_SECRET == "None":
        raise HTTPException(
            status_code=500,
            detail="GitHub OAuth not configured. Please set GITHUB_CLIENT_SECRET in your .env file"
        )

    github_auth_url = (
        f"https://github.com/login/oauth/authorize"
        f"?client_id={GITHUB_CLIENT_ID}"
        f"&scope=user:email"
    )

    print("🔑 GitHub OAuth Configuration:")
    print(f"   Client ID: {GITHUB_CLIENT_ID}")
    print(f"   Client Secret: {'*' * len(GITHUB_CLIENT_SECRET) if GITHUB_CLIENT_SECRET else 'NOT SET'}")
    print(f"   Redirect URI: {GITHUB_REDIRECT_URI}")

    return RedirectResponse(github_auth_url)


@router.get("/config-check")
async def check_config():
    """Check if GitHub OAuth is properly configured"""
    return {
        "configured": bool(GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET),
        "client_id_set": bool(GITHUB_CLIENT_ID),
        "client_secret_set": bool(GITHUB_CLIENT_SECRET),
        "redirect_uri": GITHUB_REDIRECT_URI
    }


@router.get("/github/callback")
async def github_callback(code: str, db: Session = Depends(get_db)):
    try:
        # Check configuration first
        if not GITHUB_CLIENT_ID or not GITHUB_CLIENT_SECRET:
            raise HTTPException(
                status_code=500,
                detail="GitHub OAuth not configured. Please check your .env file"
            )

        result = await github_oauth_callback(code, db)
        if not result:
            raise HTTPException(status_code=400, detail="Authentication failed")

        # Redirect to frontend with token
        frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
        return RedirectResponse(
            f"{frontend_url}/auth/callback?"
            f"token={result['access_token']}&"
            f"user={result['user']}"
        )

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/me")
async def get_current_user(request: Request, db: Session = Depends(get_db)):
    token = request.headers.get("Authorization")
    if not token or not token.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")

    token = token.replace("Bearer ", "")
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")

    user = db.query(User).filter(User.public_id == payload.get("sub")).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return user.to_dict()


# ---------------------------
# Traditional Auth Routes
# ---------------------------

@router.post("/register")
async def register(
    email: str = Body(..., embed=True),
    password: str = Body(..., embed=True),
    username: str = Body(..., embed=True),
    name: str = Body(None, embed=True),
    db: Session = Depends(get_db)
):
    """Register with email and password"""
    try:
        result = await register_user(db, email, password, username, name)
        return result
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/login")
async def login(
    email: str = Body(..., embed=True),
    password: str = Body(..., embed=True),
    db: Session = Depends(get_db)
):
    """Login with email and password"""
    try:
        result = await login_user(db, email, password)
        return result
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/change-password")
async def change_password(
    current_password: str = Body(..., embed=True),
    new_password: str = Body(..., embed=True),
    request: Request = None,
    db: Session = Depends(get_db)
):
    """Change user password"""
    try:
        # Get current user from token
        token = request.headers.get("Authorization")
        if not token or not token.startswith("Bearer "):
            raise HTTPException(status_code=401, detail="Not authenticated")

        token = token.replace("Bearer ", "")
        payload = decode_access_token(token)
        if not payload:
            raise HTTPException(status_code=401, detail="Invalid token")

        user = db.query(User).filter(User.public_id == payload.get("sub")).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        await update_password(db, user, current_password, new_password)
        return {"message": "Password updated successfully"}

    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/reset-password-request")
async def reset_password_request(
    email: str = Body(..., embed=True),
    db: Session = Depends(get_db)
):
    """Request password reset (would send email in production)"""
    user = db.query(User).filter(User.email == email).first()
    if user:
        # In production: send email with reset token
        return {"message": "If the email exists, a reset link has been sent"}
    return {"message": "If the email exists, a reset link has been sent"}


@router.post("/reset-password")
async def reset_password(
    token: str = Body(..., embed=True),
    new_password: str = Body(..., embed=True),
    db: Session = Depends(get_db)
):
    """Reset password with token (simplified for demo)"""
    # In production: validate reset token and update password
    return {"message": "Password reset functionality would be implemented here"}
