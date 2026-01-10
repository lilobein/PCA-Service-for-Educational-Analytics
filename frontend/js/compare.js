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
        x: [], y: [], text: [],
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
        x: [], y: [], text: [],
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
        x: [], y: [], text: [],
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
        }
        
        if (s.year_b.exists) {
            pointsB.x.push(s.year_b.x);
            pointsB.y.push(s.year_b.y);
            pointsB.text.push(`<b>${s.name}</b><br>${yearB} год`);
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
}