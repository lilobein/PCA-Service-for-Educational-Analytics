import numpy as np

from app.ml.pca_service import PCAService
from app.ml.hull_service import HullService
from app.repositories.student_features_repository import StudentFeaturesYearRepository
from app.repositories.student_repository import StudentRepository


class AnalysisService:

    def __init__(self, db):
        self.features_repo = StudentFeaturesYearRepository(db)
        self.student_repo = StudentRepository(db)
        self.pca_service = PCAService()

    def pca_with_hull(self, year: int) -> dict:
        features = self.features_repo.get_all_by_year(year)
        id_name_map = self.student_repo.get_id_name_map()
        id_map = self.student_repo.get_id_name_group_map()
        features_map = {f.student_id: f for f in features}
        pca_result = self.pca_service.compute_pca_2d(features, year)

        points = pca_result["points"]
        pc3_values = pca_result["pc3"]
        student_ids = pca_result["student_ids"]
        enriched_points = []

        for i, (x, y) in enumerate(points):
            pc3 = pc3_values[i]
            student_id = student_ids[i]
            f = features_map.get(student_id)

            enriched_points.append({
                "student_id": student_id,
                "name": id_name_map.get(student_id, "Unknown"),
                "group": id_map[student_id]["group"],
                "x": float(x),
                "y": float(y),
                "pc3": float(pc3),
                "features": {
                    "satisfaction": f.satisfaction,
                    "motivation": f.motivation,
                    "stress": f.stress,
                    "attendance": f.attendance_percent,
                    "education_hours": f.education_hours,
                    "retakes": f.retakes,
                    "scholarship": bool(f.scholarship),
                    "job": bool(f.has_job),
                    "extra_education": bool(f.extra_education),
                    "family_support": bool(f.family_support),
                } if f else None
            })

        hull = None
        hull_students = []

        if len(enriched_points) >= 3:
            coords = np.array([[p["x"], p["y"]] for p in enriched_points])
            hull = HullService.compute_2d_hull(coords)

            if hull:
                hull_students = [enriched_points[i] for i in hull["vertices"]]

        return {
            "year": year,
            "points": enriched_points,
            "hull": hull,
            "hull_students": hull_students,
            "explained_variance": pca_result["explained_variance"]
        }
