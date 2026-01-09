from sqlalchemy.orm import Session
from app.models.student_features import StudentFeatures2025
from app.models.student_features import StudentFeatures2026


class StudentFeaturesYearRepository:

    MODEL_MAP = {
        2025: StudentFeatures2025,
        2026: StudentFeatures2026,
    }

    def __init__(self, db: Session):
        self.db = db

    def get_all_by_year(self, year: int):
        model = self.MODEL_MAP.get(year)
        if not model:
            raise ValueError(f"Unsupported year: {year}")

        return self.db.query(model).all()