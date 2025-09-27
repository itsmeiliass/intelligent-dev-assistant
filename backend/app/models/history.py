from sqlalchemy import Column, Integer, String, DateTime, Text
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime
import json

Base = declarative_base()

class AnalysisHistory(Base):
    __tablename__ = "analysis_history"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True)
    analysis_type = Column(String(50))
    code_snippet = Column(Text)
    result_summary = Column(String(255))
    full_result = Column(Text)  # Store as Text (JSON string)
    created_at = Column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        # Handle both string and dict formats for backward compatibility
        full_result = self.full_result
        if isinstance(full_result, str):
            try:
                full_result = json.loads(full_result)
            except json.JSONDecodeError:
                full_result = {}
        elif not isinstance(full_result, dict):
            full_result = {}
            
        return {
            "id": self.id,
            "analysis_type": self.analysis_type,
            "code_snippet": self.code_snippet,
            "result_summary": self.result_summary,
            "full_result": full_result,
            "created_at": self.created_at.isoformat(),
            "user_id": self.user_id
        }