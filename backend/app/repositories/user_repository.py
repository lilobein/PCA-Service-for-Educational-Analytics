from sqlalchemy.orm import Session
from app.models.users import User

class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_login(self, login: str) -> User | None:
        return self.db.query(User).filter(User.login == login).first()

    def create(self, login: str, password: str) -> User:
        user = User(login=login, password=password)
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user