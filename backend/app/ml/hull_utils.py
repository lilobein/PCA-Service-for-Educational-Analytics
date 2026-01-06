from app.ml.pca_service import PCAService
from app.ml.hull_service import HullService


class AnalysisService:

    def __init__(self, db):
        self.db = db

    def pca_with_hull(self):
        pca_service = PCAService(self.db)
        result = pca_service.compute_pca_2d()

        points = result["points"]
        student_ids = result["student_ids"]

        hull_data = HullService.compute_2d_hull(points)

        hull_students = []
        if hull_data:
            hull_students = [student_ids[i] for i in hull_data["vertices"]]

        return {
            "points": points.tolist(),
            "student_ids": student_ids,
            "hull": hull_data,
            "hull_student_ids": hull_students,
            "explained_variance": result["explained_variance"].tolist()
        }
