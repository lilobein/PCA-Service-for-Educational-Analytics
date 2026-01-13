const API_COMPARE = "http://localhost:8000/analysis/compare-years";

const chartWrapper = document.querySelector(".chart-wrapper");
const message = document.getElementById("compare-message");


document.getElementById("compare-run").addEventListener("click", async () => {
    const yearA = document.getElementById("year-a").value;
    const yearB = document.getElementById("year-b").value;

    if (!yearA || !yearB || yearA === yearB) {
        message.textContent = "Пожалуйста, выберите два разных года";
        return;
    }

    try {
        const response = await fetch(
            `${API_COMPARE}?year_a=${yearA}&year_b=${yearB}`
        );

        const data = await response.json();

        message.style.display = "none";
        chartWrapper.classList.remove("hidden");

        drawComparisonChart(data);

    } catch (error) {
        console.error(error);
        message.textContent = "Ошибка загрузки данных";
    }
});

function drawComparisonChart(data) {
    const traces = [];

    const yearA = data.year_a.year;
    const yearB = data.year_b.year;
    const newestYear = Math.max(yearA, yearB);

    function addHull(hull, points, year) {
        if (!hull) return;

        const hullPts = hull.vertices.map(i => points[i]);
        hullPts.push(hullPts[0]);

        const isNewest = year === newestYear;

        traces.push({
            x: hullPts.map(p => p.x),
            y: hullPts.map(p => p.y),
            mode: "lines",
            fill: "toself",
            name: `Оболочка ${year}`,
            line: {
                color: isNewest ? "rgba(139,92,246,1)" : "rgba(45,212,191,0.7)",
                width: isNewest ? 4 : 2
            },
            fillcolor: isNewest
                ? "rgba(139,92,246,0.15)"
                : "rgba(45,212,191,0.12)",
            hoverinfo: "name"
        });
    }

    addHull(data.year_a.hull, data.year_a.points, yearA);
    addHull(data.year_b.hull, data.year_b.points, yearB);

    const pointsA = {
        x: [], y: [], text: [], customdata: [],
        mode: "markers",
        type: "scatter",
        name: `${yearA}`,
        marker: { 
            size: 10, 
            color: "#2dd4bf",
            line: {
                width: 1,
                color: "white"
            }
        },
        hoverinfo: "text",
        hovertemplate: "%{text}<extra></extra>"
    };

    const pointsB = {
        x: [], y: [], text: [], customdata: [],
        mode: "markers",
        type: "scatter",
        name: `${yearB}`,
        marker: { 
            size: 10, 
            color: "#8b5cf6",
            line: {
                width: 1,
                color: "white"
            }
        },
        hoverinfo: "text",
        hovertemplate: "%{text}<extra></extra>"
    };

    const missing = {
        x: [], y: [], text: [], customdata: [],
        mode: "markers",
        type: "scatter",
        name: "Отсутствует",
        marker: { 
            size: 12, 
            color: "#ef4444", 
            symbol: "x",
            line: {
                width: 1.5,
                color: "white"
            }
        },
        hoverinfo: "text",
        hovertemplate: "%{text}<extra></extra>"
    };


    data.students.forEach(s => {
        if (s.year_a.exists) {
            pointsA.x.push(s.year_a.x);
            pointsA.y.push(s.year_a.y);
            pointsA.text.push(`<b>${s.name}</b><br>${yearA} год`);
            pointsA.customdata.push(s.student_id);
        }
        
        if (s.year_b.exists) {
            pointsB.x.push(s.year_b.x);
            pointsB.y.push(s.year_b.y);
            pointsB.text.push(`<b>${s.name}</b><br>${yearB} год`);
            pointsB.customdata.push(s.student_id);
        }
        

        if (s.year_a.exists !== s.year_b.exists) {
            const p = s.year_a.exists ? s.year_a : s.year_b;
            
            missing.x.push(p.x);
            missing.y.push(p.y);
            
            let statusText = "";
            if (!s.year_a.exists) {
                statusText = `Нет в ${yearA}`;
            } else if (!s.year_b.exists) {
                statusText = `Нет в ${yearB}`;
            }
            
            missing.text.push(`<b>${s.name}</b><br>${statusText}`);
            missing.customdata.push(s.student_id);
        }
    });


    if (pointsA.x.length > 0) traces.push(pointsA);
    if (pointsB.x.length > 0) traces.push(pointsB);
    if (missing.x.length > 0) traces.push(missing);

    Plotly.newPlot("compare-chart", traces, {
    title: `Сравнение ${yearA} и ${yearB} годов`,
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

    const chart = document.getElementById("compare-chart");
    chart._studentTraces = traces;
    chart._studentsData = data.students;

    chart.on("plotly_click", e => {
        const sid = e.points[0].customdata;
        const student = data.students.find(s => s.student_id === sid);

        if (!student) return;

        highlightStudent(sid);
        showComparisonTooltips(student, e.event);
    });

}

function renderFeatures(f, year) {
    if (!f) {
        return `<p class="muted">${year}: нет данных</p>`;
    }

    return `
        <h4>${year}</h4>
        <ul>
            <li>Удовлетворённость: ${f.satisfaction}</li>
            <li>Мотивация: ${f.motivation}</li>
            <li>Стресс: ${f.stress}</li>
            <li>Посещаемость: ${f.attendance}%</li>
            <li>Стипендия: ${f.scholarship ? "Да" : "Нет"}</li>
            <li>Работа: ${f.job ? "Да" : "Нет"}</li>
        </ul>
    `;
}

function showComparisonTooltips(student, evt) {
    document.querySelectorAll(".student-tooltip").forEach(t => t.remove());

    const chart = document.getElementById('compare-chart');
    const plotLayout = chart.layout;

    function createTooltip(pointX, pointY, year, features, offsetX) {
        const plotArea = chart.getBoundingClientRect();
        const xAxis = plotLayout.xaxis;
        const yAxis = plotLayout.yaxis;
        
        const xRange = xAxis.range[1] - xAxis.range[0];
        const yRange = yAxis.range[1] - yAxis.range[0];
        
        const plotWidth = plotArea.width - plotLayout.margin.l - plotLayout.margin.r;
        const plotHeight = plotArea.height - plotLayout.margin.t - plotLayout.margin.b;
        
        const xPercent = (pointX - xAxis.range[0]) / xRange;
        const yPercent = (pointY - yAxis.range[0]) / yRange;
        
        const xPixel = plotArea.left + plotLayout.margin.l + (xPercent * plotWidth);
        const yPixel = plotArea.top + plotLayout.margin.t + ((1 - yPercent) * plotHeight);
        
        const t = document
             .getElementById("student-tooltip-template")
             .content.firstElementChild
             .cloneNode(true);

        t.classList.remove("hidden");
        t.classList.add("student-tooltip");


        const nameColor = year === "2025" ? "#2dd4bf" : "#8b5cf6";

        t.innerHTML = `
            <h3 style="color: ${nameColor};">${student.name}</h3>
            ${renderFeatures(features, year)}
        `;


        t.innerHTML = `
            <h3>${student.name}</h3>
            ${renderFeatures(features, year)}
        `;

        t.style.left = xPixel + offsetX + "px";
        t.style.top = yPixel + "px";

        document.body.appendChild(t);
    }

    if (student.year_a.exists) {
        createTooltip(
            student.year_a.x,
            student.year_a.y,
            "2025",
            student.features.year_a,
            -220
        );
    }

    if (student.year_b.exists) {
        createTooltip(
            student.year_b.x,
            student.year_b.y,
            "2026",
            student.features.year_b,
            40
        );
    }
    
}


function highlightStudent(studentId) {
    const chart = document.getElementById("compare-chart");

    chart._studentTraces.forEach((trace, traceIndex) => {
        if (!trace.customdata) return;

        const sizes = [];
        const opacity = [];
        const lineWidth = [];

        trace.customdata.forEach(id => {
            if (id === studentId) {
                sizes.push(16);
                opacity.push(1);
                lineWidth.push(3);
            } else {
                sizes.push(8);
                opacity.push(0.2);
                lineWidth.push(0);
            }
        });

        Plotly.restyle(chart, {
            "marker.size": [sizes],
            "marker.opacity": [opacity],
            "marker.line.width": [lineWidth]
        }, [traceIndex]);
    });
}

function resetHighlight() {
    const chart = document.getElementById("compare-chart");
    if (!chart) return;
    

    const currentData = chart.data;
    if (!currentData) return;
    
    for (let i = 0; i < currentData.length; i++) {
        Plotly.restyle(chart, {
            "marker.size": 10,
            "marker.opacity": 1,
            "marker.line.width": 1
        }, [i]);
    }
}

document.addEventListener("mousedown", e => {
    if (!e.target.closest('.student-tooltip')) {
        document.querySelectorAll(".student-tooltip").forEach(t => t.remove());
        resetHighlight();
    }
});
