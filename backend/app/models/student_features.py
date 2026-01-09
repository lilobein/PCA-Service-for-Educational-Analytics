from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base

class StudentFeatures2025(Base):
    __tablename__ = "student_features_2025"

    student_id = Column(
        Integer,
        ForeignKey("students.id"),
        primary_key=True,
        nullable=False,
        unique=True
    )

    gender = Column(String)
    education_hours = Column(Integer)
    satisfaction = Column(Integer)
    attendance_percent = Column(Integer)

    extra_education = Column(Boolean)
    retakes = Column(Integer)
    family_support = Column(Boolean)

    motivation = Column(Integer)
    stress = Column(Integer)
    program_difficulty = Column(Integer)

    scholarship = Column(Boolean)
    has_job = Column(Boolean)

    student = relationship("Student", back_populates="features_2025")

class StudentFeatures2026(Base):
    __tablename__ = "student_features_2026"

    student_id = Column(
        Integer,
        ForeignKey("students.id"),
        primary_key=True,
        nullable=False,
        unique=True
    )

    gender = Column(String)
    education_hours = Column(Integer)
    satisfaction = Column(Integer)
    attendance_percent = Column(Integer)

    extra_education = Column(Boolean)
    retakes = Column(Integer)
    family_support = Column(Boolean)

    motivation = Column(Integer)
    stress = Column(Integer)
    program_difficulty = Column(Integer)

    scholarship = Column(Boolean)
    has_job = Column(Boolean)

    student = relationship("Student", back_populates="features_2026")
