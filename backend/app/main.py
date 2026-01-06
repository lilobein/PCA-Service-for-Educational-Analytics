from fastapi import FastAPI, Depends
from app.core.database import SessionLocal
from app.repositories.student_repository import StudentRepository
from app.repositories.student_features_repository import  StudentFeaturesRepository
from app.ml.pca_service import PCAService
from app.ml.hull_utils import AnalysisService

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/students")
def read_students(db=Depends(get_db)):
    repo = StudentRepository(db)
    return repo.get_all()


@app.get("/studentsf")
def read_studentsf(db=Depends(get_db)):
    repo = StudentFeaturesRepository(db)
    return repo.get_all()


@app.get("/debug/students-features")
def debug_students_features(db=Depends(get_db)):
    students = StudentRepository(db).get_all_with_features()

    result = []

    for student in students:
        features = student.features

        result.append({
            "student_id": student.id,
            "name": student.full_name,
            "group": student.group_num,

            "study_hours": features.education_hours,
            "motivation": features.motivation,
            "stress": features.stress,
            "attendance": features.attendance_percent,
            "scholarship": features.scholarship,
            "job": features.has_job
        })

    return result


@app.get("/pca/test")
def test_pca(db=Depends(get_db)):
    service = PCAService(db)
    result = service.compute_pca_2d()

    return {
        "points_shape": result["points"].shape,
        "explained_variance": result["explained_variance"].tolist()
    }

@app.get("/analysis/pca-hull")
def pca_with_hull(db=Depends(get_db)):
    service = AnalysisService(db)
    return service.pca_with_hull()