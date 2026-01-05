import numpy as np

def minmax(matrix: np.ndarray) -> np.ndarray:
    result = matrix.astype(float).copy()

    for col in range(result.shape[1]):
        x = result[:, col]
        x_min = x.min()
        x_max = x.max()

        if x_max != x_min:
            result[:, col] = 2 * (x - x_min) / (x_max - x_min) - 1
        else:
            result[:, col] = 0.0

    return result

