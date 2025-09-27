from sqlalchemy.orm import Session
from app.models.history import AnalysisHistory
import json

class HistoryService:
    def __init__(self, db: Session):
        self.db = db

    def get_user_history(self, user_id: int, limit: int = 20):
        return self.db.query(AnalysisHistory).filter(
            AnalysisHistory.user_id == user_id
        ).order_by(AnalysisHistory.created_at.desc()).limit(limit).all()

    def save_analysis(self, user_id: int, analysis_type: str, code_snippet: str, result: dict):
        # Create a summary from the result
        result_summary = self._create_summary(analysis_type, result)
        
        # Convert result to JSON string for storage
        result_json = json.dumps(result)
        
        history_item = AnalysisHistory(
            user_id=user_id,
            analysis_type=analysis_type,
            code_snippet=code_snippet,
            result_summary=result_summary,
            full_result=result_json  # Store as JSON string
        )
        
        self.db.add(history_item)
        self.db.commit()
        self.db.refresh(history_item)
        return history_item

    def _create_summary(self, analysis_type: str, result: dict) -> str:
        if analysis_type == 'docs':
            docstring = result.get('docstring', '')
            return f"Documentation: {docstring[:100]}..." if docstring else "Documentation generated"
        elif analysis_type == 'tests':
            test_cases = result.get('test_cases', [])
            return f"Tests: {len(test_cases)} test cases generated"
        elif analysis_type == 'analysis':
            summary = result.get('summary', '')
            return f"Analysis: {summary[:100]}..." if summary else "Code analysis completed"
        elif analysis_type == 'refactor':
            refactored_code = result.get('refactored_code', '')
            return f"Refactored: {refactored_code[:100]}..." if refactored_code else "Code refactored"
        elif analysis_type == 'explain':
            explanation = result.get('explanation', '')
            return f"Explanation: {explanation[:100]}..." if explanation else "Code explained"
        else:
            return f"{analysis_type.capitalize()} completed"

    def clear_history(self, user_id: int):
        self.db.query(AnalysisHistory).filter(
            AnalysisHistory.user_id == user_id
        ).delete()
        self.db.commit()