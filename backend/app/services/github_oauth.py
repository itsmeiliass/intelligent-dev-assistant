# app/services/github_oauth.py
import requests
from app.models.user import User
from app.services.auth_service import create_access_token
from fastapi import HTTPException
import os

GITHUB_CLIENT_ID = os.getenv("GITHUB_CLIENT_ID")
GITHUB_CLIENT_SECRET = os.getenv("GITHUB_CLIENT_SECRET")
GITHUB_REDIRECT_URI = os.getenv("GITHUB_REDIRECT_URI", "http://localhost:8000/api/auth/github/callback")


async def get_github_access_token(code: str):
    url = "https://github.com/login/oauth/access_token"
    data = {
        "client_id": GITHUB_CLIENT_ID,
        "client_secret": GITHUB_CLIENT_SECRET,
        "code": code,
        "redirect_uri": GITHUB_REDIRECT_URI
    }
    headers = {"Accept": "application/json"}
    
    print("🔍 Sending token request to GitHub with data:", data)
    
    try:
        response = requests.post(url, data=data, headers=headers)
        result = response.json()
        print("🔍 GitHub token exchange response:", result)
        print("🔍 Response status code:", response.status_code)
        print("🔍 Response headers:", response.headers)
        
        if response.status_code != 200:
            raise HTTPException(
                status_code=400,
                detail=f"GitHub returned status {response.status_code}: {response.text}"
            )
        
        if "error" in result:
            raise HTTPException(
                status_code=400,
                detail=f"GitHub OAuth error: {result.get('error_description', result['error'])}"
            )
        
        access_token = result.get("access_token")
        if not access_token:
            raise HTTPException(
                status_code=400,
                detail="No access token received from GitHub"
            )
        
        return access_token
        
    except requests.RequestException as e:
        print("❌ Request failed:", str(e))
        raise HTTPException(
            status_code=400,
            detail=f"Failed to communicate with GitHub: {str(e)}"
        )


async def get_github_user_info(access_token: str):
    headers = {"Authorization": f"token {access_token}"}  # ✅ GitHub expects "token"
    
    # Fetch main user info
    response = requests.get("https://api.github.com/user", headers=headers)
    user_data = response.json()
    print("👤 GitHub user response:", user_data)  # Debug log
    
    if "id" not in user_data:
        raise HTTPException(
            status_code=400,
            detail="Failed to fetch GitHub user info"
        )
    
    # Fetch emails
    email_response = requests.get("https://api.github.com/user/emails", headers=headers)
    emails = email_response.json()
    print("📧 GitHub emails response:", emails)  # Debug log
    
    primary_email = next((email["email"] for email in emails if email.get("primary")), None)
    
    return {
        "github_id": str(user_data["id"]),
        "username": user_data["login"],
        "email": primary_email,
        "name": user_data.get("name"),
        "avatar_url": user_data.get("avatar_url")
    }


async def github_oauth_callback(code: str, db):
    access_token = await get_github_access_token(code)
    if not access_token:
        raise HTTPException(status_code=400, detail="Failed to obtain GitHub access token")
    
    user_info = await get_github_user_info(access_token)
    
    # Find or create user
    user = db.query(User).filter(User.github_id == user_info["github_id"]).first()
    
    if not user:
        user = User(
            github_id=user_info["github_id"],
            email=user_info["email"],
            username=user_info["username"],
            name=user_info["name"],
            avatar_url=user_info["avatar_url"]
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    
    # Create JWT token for your app
    token_data = {"sub": user.public_id, "username": user.username}
    access_token = create_access_token(token_data)
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user.to_dict()
    }