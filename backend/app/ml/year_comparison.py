from app.repositories.student_repository import StudentRepository
from app.ml.hull_utils import AnalysisService

class YearComparisonService:

    def __init__(self, db):
        self.analysis = AnalysisService(db)
        self.student_repo = StudentRepository(db)

    def compare_years(self, year_a: int, year_b: int) -> dict:
        result_a = self.analysis.pca_with_hull(year_a)
        result_b = self.analysis.pca_with_hull(year_b)

        points_a = result_a["points"]
        points_b = result_b["points"]

        map_a = {p["student_id"]: p for p in points_a}
        map_b = {p["student_id"]: p for p in points_b}

        all_ids = sorted(set(map_a) | set(map_b))
        id_name_map = self.student_repo.get_id_name_map()

        students = []

        for sid in all_ids:
            in_a = sid in map_a
            in_b = sid in map_b

            students.append({
                "student_id": sid,
                "name": id_name_map.get(sid, "Unknown"),

                "year_a": {
                    "exists": in_a,
                    "x": map_a[sid]["x"] if in_a else None,
                    "y": map_a[sid]["y"] if in_a else None,
                },

                "year_b": {
                    "exists": in_b,
                    "x": map_b[sid]["x"] if in_b else None,
                    "y": map_b[sid]["y"] if in_b else None,
                }
            })

        return {
            "year_a": result_a,
            "year_b": result_b,
            "students": students
        }
