from sqlalchemy.orm import Session
from app.models.student_features import StudentFeatures

class StudentFeaturesRepository:

    def __init__(self, db: Session):
        self.db = db

    def get_all(self):
        return self.db.query(StudentFeatures).all()

    def get_by_student_id(self, student_id: int):
        return (
            self.db.query(StudentFeatures)
            .filter(StudentFeatures.student_id == student_id)
            .first()
        )