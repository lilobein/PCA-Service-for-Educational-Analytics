from sqlalchemy import Column, Integer, String
from app.core.database import Base
from sqlalchemy.orm import relationship

class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String)
    group_num = Column(String)

    features = relationship(
        "StudentFeatures",
        back_populates="student",
        uselist=False,
        cascade="all, delete"
    )
    
