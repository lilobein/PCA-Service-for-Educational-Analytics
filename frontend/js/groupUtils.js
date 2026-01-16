export function computeConvexHull(points) {
    if (points.length < 3) return [];

    const sorted = [...points]
        .map((p, i) => ({ ...p, __index: i }))
        .sort((a, b) => a.x === b.x ? a.y - b.y : a.x - b.x);

    const cross = (o, a, b) =>
        (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

    const lower = [];
    for (const p of sorted) {
        while (lower.length >= 2 &&
            cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
            lower.pop();
        }
        lower.push(p);
    }

    const upper = [];
    for (let i = sorted.length - 1; i >= 0; i--) {
        const p = sorted[i];
        while (upper.length >= 2 &&
            cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
            upper.pop();
        }
        upper.push(p);
    }

    upper.pop();
    lower.pop();

    return lower.concat(upper).map(p => p.__index);
}

export function filterDataByGroup(data, group) {
    if (!group) return data;

    const filteredPoints = data.points.filter(p => p.group === group);
    const hullVertices = computeConvexHull(filteredPoints);

    return {
        ...data,
        points: filteredPoints,
        hull: hullVertices.length
            ? { vertices: hullVertices }
            : null
    };
}

export function populateGroupFilter(points) {
    const select = document.getElementById("group-filter");
    if (!select) return;

    select.innerHTML = `<option value="">Все группы</option>`;

    const groups = [...new Set(points.map(p => p.group).filter(Boolean))];

    groups.forEach(group => {
        const opt = document.createElement("option");
        opt.value = group;
        opt.textContent = group;
        select.appendChild(opt);
    });
}

export function filterCompareDataByGroup(data, group) {
    if (!group) return data;

    const students = data.students.filter(s => s.group === group);

    function filterYear(yearData, key) {
        const points = yearData.points.filter(p =>
            students.some(s => s.student_id === p.student_id)
        );

        const hullVertices = computeConvexHull(points);

        return {
            ...yearData,
            points,
            hull: hullVertices.length
                ? { vertices: hullVertices }
                : null
        };
    }

    return {
        ...data,
        students,
        year_a: filterYear(data.year_a, "year_a"),
        year_b: filterYear(data.year_b, "year_b")
    };
}