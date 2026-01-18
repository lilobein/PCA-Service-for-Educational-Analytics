import numpy as np
from sklearn.decomposition import PCA


class PCAService:

    def __init__(self):
        self._cache = {}

    @staticmethod
    def minmax_minus_one_one(X: np.ndarray) -> np.ndarray:
        X_scaled = np.zeros_like(X, dtype=float)

        for i in range(X.shape[1]):
            col = X[:, i]
            col_min = col.min()
            col_max = col.max()

            if col_max != col_min:
                X_scaled[:, i] = 2 * (col - col_min) / (col_max - col_min) - 1
            else:
                X_scaled[:, i] = 0.0

        return X_scaled

    # def compute_pca_2d(self, records):
    #     student_ids = []
    #     numeric_features = []
    #     binary_features = []

    #     for r in records:
    #         student_ids.append(r.student_id)

    #         numeric_features.append([
    #             r.satisfaction,
    #             r.motivation,
    #             r.stress,
    #             r.program_difficulty,
    #             r.education_hours,
    #             r.attendance_percent,
    #             r.retakes
    #         ])

    #         binary_features.append([
    #             1 if r.gender == "F" else 0,
    #             int(r.extra_education),
    #             int(r.family_support),
    #             int(r.scholarship),
    #             int(r.has_job)
    #         ])

    #     X_numeric = np.array(numeric_features, dtype=float)
    #     X_binary = np.array(binary_features, dtype=float)

    #     X_numeric_scaled = self.minmax_minus_one_one(X_numeric)
    #     X = np.hstack([X_numeric_scaled, X_binary])

    #     pca = PCA(n_components=3)
    #     X_pca = pca.fit_transform(X)

    #     return {
    #         "points": X_pca[:, :2].tolist(),
    #         "pc3": X_pca[:, 2].tolist(),
    #         "student_ids": student_ids,
    #         "explained_variance": pca.explained_variance_ratio_.tolist()
    #     }

    def compute_pca_2d(self, records, year: int):
        if year in self._cache:
            return self._cache[year]

        # --- текущая логика ---
        student_ids = []
        numeric_features = []
        binary_features = []

        for r in records:
            student_ids.append(r.student_id)
            numeric_features.append([
                r.satisfaction,
                r.motivation,
                r.stress,
                r.program_difficulty,
                r.education_hours,
                r.attendance_percent,
                r.retakes
            ])
            binary_features.append([
                1 if r.gender == "F" else 0,
                int(r.extra_education),
                int(r.family_support),
                int(r.scholarship),
                int(r.has_job)
            ])

        X_numeric = np.array(numeric_features, dtype=float)
        X_binary = np.array(binary_features, dtype=float)
        X_numeric_scaled = self.minmax_minus_one_one(X_numeric)
        X = np.hstack([X_numeric_scaled, X_binary])

        pca = PCA(n_components=3)
        X_pca = pca.fit_transform(X)

        result = {
            "points": X_pca[:, :2].tolist(),
            "pc3": X_pca[:, 2].tolist(),
            "student_ids": student_ids,
            "explained_variance": pca.explained_variance_ratio_.tolist()
        }

        self._cache[year] = result
        return result
