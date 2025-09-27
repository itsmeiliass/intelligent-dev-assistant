from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.history_service import HistoryService
from app.services.auth_service import get_current_user
from app.models.user import User
from app.models.history import AnalysisHistory
from pydantic import BaseModel
import json

router = APIRouter(prefix="/history", tags=["History"])

# Request model for saving history
class SaveHistoryRequest(BaseModel):
    analysis_type: str
    code_snippet: str
    result: dict

@router.get("")
async def get_user_history(
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get user's analysis history"""
    try:
        history_service = HistoryService(db)
        history = history_service.get_user_history(current_user.id, limit)
        
        return {
            "history": [item.to_dict() for item in history],
            "total": len(history)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving history: {str(e)}")

@router.post("/save")
async def save_to_history(
    request: SaveHistoryRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Save analysis to history"""
    try:
        history_service = HistoryService(db)
        history_item = history_service.save_analysis(
            current_user.id, 
            request.analysis_type, 
            request.code_snippet, 
            request.result
        )
        
        return {"message": "Saved to history", "id": history_item.id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error saving to history: {str(e)}")

@router.delete("")
async def clear_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Clear user's history"""
    try:
        history_service = HistoryService(db)
        history_service.clear_history(current_user.id)
        return {"message": "History cleared successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error clearing history: {str(e)}")

@router.get("/{history_id}")
async def get_history_item(
    history_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific history item"""
    try:
        item = db.query(AnalysisHistory).filter(
            AnalysisHistory.id == history_id,
            AnalysisHistory.user_id == current_user.id
        ).first()
        
        if not item:
            raise HTTPException(status_code=404, detail="History item not found")
        
        return item.to_dict()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving history item: {str(e)}")