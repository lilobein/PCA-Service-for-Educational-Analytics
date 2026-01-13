from app.repositories.student_repository import StudentRepository
from app.ml.hull_utils import AnalysisService
from app.repositories.student_features_repository import StudentFeaturesYearRepository

# class YearComparisonService:

#     def __init__(self, db):
#         self.analysis = AnalysisService(db)
#         self.student_repo = StudentRepository(db)

#     def compare_years(self, year_a: int, year_b: int) -> dict:
#         result_a = self.analysis.pca_with_hull(year_a)
#         result_b = self.analysis.pca_with_hull(year_b)

#         points_a = result_a["points"]
#         points_b = result_b["points"]

#         map_a = {p["student_id"]: p for p in points_a}
#         map_b = {p["student_id"]: p for p in points_b}

#         all_ids = sorted(set(map_a) | set(map_b))
#         id_name_map = self.student_repo.get_id_name_map()

#         students = []

#         for sid in all_ids:
#             in_a = sid in map_a
#             in_b = sid in map_b

#             students.append({
#                 "student_id": sid,
#                 "name": id_name_map.get(sid, "Unknown"),
#                 "features": {
#                     "satisfaction": f.satisfaction,
#                     "motivation": f.motivation,
#                     "stress": f.stress,
#                     "attendance": f.attendance_percent,
#                     "education_hours": f.education_hours,
#                     "retakes": f.retakes,
#                     "scholarship": bool(f.scholarship),
#                     "job": bool(f.has_job),
#                     "extra_education": bool(f.extra_education),
#                     "family_support": bool(f.family_support)
#                 } if f else None,
#                 "year_a": {
#                     "exists": in_a,
#                     "x": map_a[sid]["x"] if in_a else None,
#                     "y": map_a[sid]["y"] if in_a else None,
#                 },

#                 "year_b": {
#                     "exists": in_b,
#                     "x": map_b[sid]["x"] if in_b else None,
#                     "y": map_b[sid]["y"] if in_b else None,
#                 }
#             })

#         return {
#             "year_a": result_a,
#             "year_b": result_b,
#             "students": students
#         }

class YearComparisonService:

    def __init__(self, db):
        self.analysis = AnalysisService(db)
        self.student_repo = StudentRepository(db)
        self.features_repo = StudentFeaturesYearRepository(db)

    def compare_years(self, year_a: int, year_b: int) -> dict:
        result_a = self.analysis.pca_with_hull(year_a)
        result_b = self.analysis.pca_with_hull(year_b)

        map_a = {p["student_id"]: p for p in result_a["points"]}
        map_b = {p["student_id"]: p for p in result_b["points"]}

        all_ids = sorted(set(map_a) | set(map_b))
        id_name_map = self.student_repo.get_id_name_map()

        students = []

        for sid in all_ids:
            features_a = self.features_repo.get_by_student_and_year(sid, year_a)
            features_b = self.features_repo.get_by_student_and_year(sid, year_b)

            students.append({
                "student_id": sid,
                "name": id_name_map.get(sid, "Unknown"),

                "features": {
                    "year_a": self._serialize_features(features_a),
                    "year_b": self._serialize_features(features_b),
                },

                "year_a": {
                    "exists": sid in map_a,
                    "x": map_a[sid]["x"] if sid in map_a else None,
                    "y": map_a[sid]["y"] if sid in map_a else None,
                },

                "year_b": {
                    "exists": sid in map_b,
                    "x": map_b[sid]["x"] if sid in map_b else None,
                    "y": map_b[sid]["y"] if sid in map_b else None,
                }
            })

        return {
            "year_a": result_a,
            "year_b": result_b,
            "students": students
        }

    def _serialize_features(self, f):
        if not f:
            return None

        return {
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
        }