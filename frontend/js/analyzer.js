export const ANALYSIS_CODES = {
    DISTANCE_SPIKE: "DISTANCE_SPIKE",
    NO_CHANGE: "NO_CHANGE"
};

const DISTANCE_THRESHOLD = 2.5;

export function analyzeStudentChange(student) {
    if (
        student.year_a.exists &&
        student.year_b.exists
    ) {
        const dx = student.year_a.x - student.year_b.x;
        const dy = student.year_a.y - student.year_b.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > DISTANCE_THRESHOLD) {
            return {
                code: ANALYSIS_CODES.DISTANCE_SPIKE,
                meta: { distance }
            };
        }
    }

    return {
        code: ANALYSIS_CODES.NO_CHANGE
    };
}