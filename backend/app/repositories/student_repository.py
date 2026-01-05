from sqlalchemy.orm import Session
from app.models.students import Student

class StudentRepository:

    def __init__(self, db: Session):
        self.db = db

    def get_all(self):
        return self.db.query(Student).all()
    
    def get_all_with_features(self):
        return (
            self.db.query(Student)
            .filter(Student.features != None)
            .all()
        )
