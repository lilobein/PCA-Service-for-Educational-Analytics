import numpy as np
from scipy.spatial import ConvexHull


class HullService:

    @staticmethod
    def compute_2d_hull(points: np.ndarray):

        if len(points) < 3:
            return None

        hull = ConvexHull(points)

        return {
            "vertices": hull.vertices.tolist(),
            "simplices": hull.simplices.tolist()
        }
