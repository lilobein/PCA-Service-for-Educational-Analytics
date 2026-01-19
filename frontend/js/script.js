import { 
    filterDataByGroup, 
    populateGroupFilter 
} from './groupUtils.js';


function buildApiUrl(year) {
    return `http://localhost:8000/analysis/pca-hull?year=${year}`;
}


const tooltip = document.getElementById("student-tooltip");
let tooltipVisible = false;
let originalData = null;
let currentData = null;
let detailedView = false;
const HULL_COLORS = {
    normal: {
        line: "rgba(139, 92, 246, 1)",
        fill: "rgba(139, 92, 246, 0.18)"
    },
    detailed: {
        line: "rgba(128, 128, 128, 0.7)",
        fill: "rgba(128, 128, 128, 0.1)"
    }
};

let currentYear = 2025;

async function loadData(year) {
    const response = await fetch(buildApiUrl(year));
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
}


function drawChart(data) {
    const points = data?.points || [];
    if (!points.length) return;

    const validPoints = points.filter(p => p?.x !== undefined && p?.y !== undefined);
    const traces = [];

    const boundaryPoints = [];
    const innerPoints = [];
    
    if (data.hull?.vertices?.length) {
        const boundaryIndices = new Set(data.hull.vertices);
        

        validPoints.forEach((point, index) => {
            if (boundaryIndices.has(index)) {
                boundaryPoints.push(point);
            } else {
                innerPoints.push(point);
            }
        });


        const hullPts = data.hull.vertices.map(i => validPoints[i]);
        hullPts.push(hullPts[0]);

        const hullColors = detailedView ? HULL_COLORS.detailed : HULL_COLORS.normal;

        traces.push({
            x: hullPts.map(p => p.x),
            y: hullPts.map(p => p.y),
            mode: "lines",
            fill: "toself",
            name: "Выпуклая оболочка",
            line: {
                color: hullColors.line,
                width: detailedView ? 2 : 3,
                dash: detailedView ? "dash" : "solid"
            },
            fillcolor: hullColors.fill,
            hoverinfo: "name",
            opacity: detailedView ? 0.7 : 1
        });


        if (boundaryPoints.length > 0) {
            traces.push({
                x: boundaryPoints.map(p => p.x),
                y: boundaryPoints.map(p => p.y),
                mode: "markers",
                type: "scatter",
                name: "Студенты (граница)",
                marker: getMarker("boundary", boundaryPoints, true),
                text: boundaryPoints.map(p => 
                    `<b>${p.name}</b><br>ID: ${p.student_id}`
                ),
                customdata: boundaryPoints,
                hoverinfo: "text",
                hovertemplate: "%{text}<extra></extra>"
            });
        }

        if (innerPoints.length > 0) {
            traces.push({
                x: innerPoints.map(p => p.x),
                y: innerPoints.map(p => p.y),
                mode: "markers",
                type: "scatter",
                name: "Студенты (внутри)",
                marker: getMarker("inner", innerPoints, false),
                text: innerPoints.map(p =>
                    `<b>${p.name}</b><br>ID: ${p.student_id}`
                ),
                customdata: innerPoints,
                hoverinfo: "text",
                hovertemplate: "%{text}<extra></extra>"
            });
        }

    } else {
        traces.push({
            x: validPoints.map(p => p.x),
            y: validPoints.map(p => p.y),
            mode: "markers",
            type: "scatter",
            name: "Студенты",
            marker: getMarker("inner", validPoints, true),
            text: validPoints.map(p => 
                `<b>${p.name}</b><br>ID: ${p.student_id}`
            ),
            customdata: validPoints,
            hoverinfo: "text",
            hovertemplate: "%{text}<extra></extra>"
        });
    }

    Plotly.newPlot("chart", traces, {
        title: "PCA-пространство студентов",
        hovermode: "closest",
        paper_bgcolor: "rgba(0,0,0,0)",
        plot_bgcolor: "rgba(0,0,0,0)",
        xaxis: { 
            title: "PC1",
            gridcolor: "rgba(200, 200, 200, 0.2)"
        },
        yaxis: { 
            title: "PC2",
            gridcolor: "rgba(200, 200, 200, 0.2)"
        },
        legend: {
            orientation: "h",
            y: -0.15,
            x: 0.5,
            xanchor: "center"
        },
        margin: { t: 50, r: 30, b: 80, l: 50 }
    }, {
        responsive: true,
        displayModeBar: true
    });

    const chart = document.getElementById("chart");
    chart._studentsData = data.points;
    chart.on("plotly_click", e => {
        const point = e.points?.[0];
        if (!point) return;

        if (point.data.mode === "lines") return;

        const student = point.customdata;
        if (!student) return;

        showStudentTooltip(student, e.event);
    });
}


function showStudentTooltip(student, evt) {
    evt.stopPropagation();

    tooltip.innerHTML = `
        <h3>${student.name}</h3>
        <ul>
            <li><span class="label">Удовлетворённость:</span> ${student.features.satisfaction}</li>
            <li><span class="label">Мотивация:</span> ${student.features.motivation}</li>
            <li><span class="label">Стресс:</span> ${student.features.stress}</li>
            <li><span class="label">Посещаемость:</span> ${student.features.attendance}%</li>
            <li><span class="label">Стипендия:</span> ${student.features.scholarship ? "Да" : "Нет"}</li>
            <li><span class="label">Работа:</span> ${student.features.job ? "Да" : "Нет"}</li>
        </ul>
    `;

    tooltip.style.left = evt.clientX + 18 + "px";
    tooltip.style.top = evt.clientY + 18 + "px";
    tooltip.classList.remove("hidden");

    tooltipVisible = true;

}

function hideStudentTooltip() {
    tooltip.classList.add("hidden");
    tooltipVisible = false;
}


document.getElementById("year-filter").addEventListener("change", async e => {
    currentYear = e.target.value;
    resetUIState();

    try {
        const data = await loadData(currentYear);
        originalData = data;
        currentData = data;

        populateGroupFilter(data.points);
        drawChart(data);
    } catch (err) {
        console.error("Ошибка загрузки:", err);
    }
});


document.addEventListener("mousedown", e => {
    if (!tooltipVisible) return;
    if (!tooltip.contains(e.target)) {
        hideStudentTooltip();
    }
});

document.getElementById("compare-btn").addEventListener("click", () => {
    window.location.href = "/compare.html";
});

const groupSelect = document.getElementById("group-filter");

groupSelect.addEventListener("change", e => {
    currentData = filterDataByGroup(originalData, e.target.value);
    drawChart(currentData);
});


function getMarker(type, points, showScale = false) {
    if (!detailedView) {
        return {
            size: 10,
            color: type === "boundary" ? "#2dd4bf" : "#8b5cf6",
            line: { width: 1, color: "white" }
        };
    }

    return {
        size: 10,
        color: points.map(p => p.pc3 ?? 0),
        colorscale: "Viridis",
        showscale: showScale,
        colorbar: showScale ? { title: "PC3" } : undefined,
        line: { width: 1, color: "white" }
    };
}

document.getElementById("detail-toggle").addEventListener("click", () => {
    detailedView = !detailedView;

    const button = document.getElementById("detail-toggle");
    const info = document.getElementById("detail-info");

    button.textContent = detailedView
        ? "Обычное представление"
        : "Детальное представление";

    info.classList.toggle("hidden", !detailedView);

    drawChart(currentData);
});

document.getElementById("download-chart").addEventListener("click", async () => {
    const chart = document.getElementById("chart");

    await Plotly.toImage(chart, {
        format: "png",
        width: 1200,
        height: 800,
        scale: 2
    }).then(dataUrl => {
        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = "pca_students.png";
        link.click();
    });
});

function resetUIState() {
    hideStudentTooltip();
    detailedView = false;
    document.getElementById("detail-toggle").textContent = "Детальное представление";
    document.getElementById("group-filter").value = "";
    document.getElementById("detail-info")?.classList.add("hidden");
}

loadData(currentYear)
    .then(data => {
        originalData = data;
        currentData = data;
        populateGroupFilter(data.points);
        drawChart(data);
    })
    .catch(err => console.error("Ошибка загрузки:", err));