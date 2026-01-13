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


    def get_by_student_and_year(self, student_id: int, year: int):
        if year == 2025:
            return (
                self.db.query(StudentFeatures2025)
                .filter(StudentFeatures2025.student_id == student_id)
                .one_or_none()
            )

        if year == 2026:
            return (
                self.db.query(StudentFeatures2026)
                .filter(StudentFeatures2026.student_id == student_id)
                .one_or_none()
            )

        raise ValueError(f"Unsupported year: {year}")
    

    def get_all_by_year(self, year: int):
        model = self.MODEL_MAP.get(year)
        if not model:
            raise ValueError(f"Unsupported year: {year}")

        return self.db.query(model).all()