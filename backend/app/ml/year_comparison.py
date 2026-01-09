from app.repositories.student_features_repository import StudentFeaturesYearRepository
from app.ml.pca_service import PCAService
from app.repositories.student_repository import StudentRepository


class YearComparisonService:

    def __init__(self, db):
        self.repo = StudentFeaturesYearRepository(db)
        self.pca_service = PCAService()
        self.student_repo = StudentRepository(db)

    def compare_years(self, year_a: int, year_b: int) -> dict:
        data_a = self.repo.get_all_by_year(year_a)
        data_b = self.repo.get_all_by_year(year_b)

        map_a = {r.student_id: r for r in data_a}
        map_b = {r.student_id: r for r in data_b}

        id_name_map = self.student_repo.get_id_name_map()

        common_ids = sorted(set(map_a) & set(map_b))

        records = []
        meta = []

        for sid in common_ids:
            records.append(map_a[sid])
            meta.append((sid, year_a))

            records.append(map_b[sid])
            meta.append((sid, year_b))

        pca = self.pca_service.compute_pca_2d(records)

        points = pca["points"]

        result = {}

        for (student_id, year), (x, y) in zip(meta, points):
            result.setdefault(student_id, {})
            result[student_id][year] = {
                "x": float(x),
                "y": float(y)
            }

        comparisons = []

        for student_id, years in result.items():
            comparisons.append({
                "student_id": student_id,
                "name": id_name_map.get(student_id, "Unknown"),
                "from": {
                    "year": year_a,
                    **years[year_a]
                },
                "to": {
                    "year": year_b,
                    **years[year_b]
                }
            })

        return {
            "comparisons": comparisons,
            "explained_variance": pca["explained_variance"]
        }
