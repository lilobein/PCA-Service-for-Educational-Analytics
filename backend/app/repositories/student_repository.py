from sqlalchemy.orm import Session
from app.models.students import Student

class StudentRepository:

    def __init__(self, db: Session):
        self.db = db

    def get_all(self):
        return self.db.query(Student).all()
    
    
    def get_id_name_group_map(self) -> dict[int, dict]:
        return {
            s.id: {
                "name": s.full_name,
                "group": s.group_num
            }
            for s in self.db.query(Student).all()
        }


    def get_all_with_features(self):
        return (
            self.db.query(Student)
            .filter(Student.features != None)
            .all()
        )
    
    def get_by_ids(self, ids: list[int]) -> list[Student]:
        return (
            self.db.query(Student)
            .filter(Student.id.in_(ids))
            .all()
        )
    
    def get_id_name_map(self) -> dict[int, str]:
        students = self.db.query(Student).all()
        return {s.id: s.full_name for s in students}
