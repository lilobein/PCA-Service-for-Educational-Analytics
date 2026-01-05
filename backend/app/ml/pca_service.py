import numpy as np
from sklearn.decomposition import PCA
from sqlalchemy.orm import Session

from app.models.student_features import StudentFeatures
from app.ml.preprocessing import minmax


class PCAService:

    def __init__(self, db: Session):
        self.db = db

    def get_feature_matrix(self) -> tuple[np.ndarray, list[int]]:
        records = self.db.query(StudentFeatures).all()

        student_ids = []
        feature_vectors = []

        for r in records:
            student_ids.append(r.student_id)

            feature_vectors.append([
                r.education_hours,
                r.satisfaction,
                r.attendance_percent,
                int(r.extra_education),
                r.retakes,
                int(r.family_support),
                r.motivation,
                r.stress,
                r.program_difficulty,
                int(r.scholarship),
                int(r.has_job)
            ])

        X = np.array(feature_vectors, dtype=float)

        return X, student_ids

    def compute_pca_2d(self):
        X, student_ids = self.get_feature_matrix()
        X_scaled = minmax(X)

        pca = PCA(n_components=2)
        X_pca = pca.fit_transform(X_scaled)

        return {
            "points": X_pca,
            "student_ids": student_ids,
            "explained_variance": pca.explained_variance_ratio_
        }
