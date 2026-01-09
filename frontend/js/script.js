const API_URL = "http://localhost:8000/analysis/pca-hull";

async function loadData() {
    const response = await fetch(API_URL);
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
}

function drawChart(data) {
    console.log("Данные получены:", data);

    const points = data?.points || [];
    
    if (points.length === 0) {
        console.error("Нет данных для отрисовки");
        return;
    }

    const validPoints = points.filter(p => p && p.x !== undefined && p.y !== undefined);
    
    const traces = [];

    const hull = data?.hull;
    if (hull && hull.vertices && Array.isArray(hull.vertices) && hull.vertices.length > 0) {
        try {
            const hullPoints = hull.vertices
                .filter(i => i >= 0 && i < validPoints.length)
                .map(i => validPoints[i]);
            
            if (hullPoints.length > 0) {
                hullPoints.push(hullPoints[0]);

                traces.push({
                    x: hullPoints.map(p => p.x),
                    y: hullPoints.map(p => p.y),
                    mode: 'lines',
                    type: 'scatter',
                    name: 'Выпуклая оболочка',
                    line: {
                        color: '#f472b6',
                        width: 3
                    },
                    fill: 'toself',
                    fillcolor: 'rgba(244, 114, 182, 0.1)',
    
                    hoverinfo: 'none',
                    hoveron: 'points',
                    opacity: 0.7, 
                    showlegend: true
                });
            }
        } catch (error) {
            console.warn("Не удалось построить оболочку:", error);
        }
    }
    
    const scatterTrace = {
        x: validPoints.map(p => p.x),
        y: validPoints.map(p => p.y),
        mode: 'markers',
        type: 'scatter',
        name: 'Студенты',
        text: validPoints.map(p => 
            `<b>${p.name || 'Без имени'}</b><br>ID: ${p.student_id || 'N/A'}`
        ),
        hoverinfo: 'text',
        hoverlabel: {
            bgcolor: 'white',
            font: {
                color: 'black',
                size: 9
            },
            bordercolor: '#284c4dff'
        },
        marker: {
            size: 12,
            color: '#8be8daff',
            opacity: 0.4,
            line: {
                width: 2,
                color: '#75e0d9ff'
            }
        },

        hoveron: 'points',
        selected: {
            marker: {
                opacity: 1,
                size: 14,
                color: '#dc2626'
            }
        },
        unselected: {
            marker: {
                opacity: 0.9
            }
        }
    };

    traces.push(scatterTrace);

    const layout = {
        title: 'PCA - Визуализация студентов',
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        xaxis: {
            title: `PC1 (${(data?.explained_variance?.[0] * 100 || 0).toFixed(1)}%)`,
            gridcolor: 'rgba(125,211,252,0.2)',
            zerolinecolor: 'rgba(125,211,252,0.4)',
            zerolinewidth: 1
        },
        yaxis: {
            title: `PC2 (${(data?.explained_variance?.[1] * 100 || 0).toFixed(1)}%)`,
            gridcolor: 'rgba(244,114,182,0.2)',
            zerolinecolor: 'rgba(244,114,182,0.4)',
            zerolinewidth: 1
        },
        legend: {
            orientation: 'h',
            y: -0.2,
            x: 0.5,
            xanchor: 'center'
        },
        hovermode: 'closest',
        hoverdistance: 20,
        margin: { t: 50, r: 30, b: 50, l: 50 },
        scattermode: 'overlay'
    };

    Plotly.newPlot('chart', traces, layout, {
        responsive: true,
        displaylogo: false,
        displayModeBar: true,
        modeBarButtonsToRemove: ['lasso2d', 'select2d']
    });

    const chart = document.getElementById('chart');

    chart.on('plotly_click', function (event) {
        const pointIndex = event.points[0].pointIndex;
        const student = data.points[pointIndex];

        showStudentTooltip(student, event.event);
    });

    chart.on('plotly_doubleclick', function () {
        hideStudentTooltip();
    });

    setTimeout(() => {
        const chartDiv = document.getElementById('chart');
        if (chartDiv) {
            const fills = chartDiv.querySelectorAll('.js-fill');
            fills.forEach(fill => {
                fill.style.pointerEvents = 'none';
            });
        }
    }, 100);
}

const tooltip = document.getElementById("student-tooltip");

function showStudentTooltip(student, mouseEvent) {
    tooltip.style.left = (mouseEvent.clientX + 15) + 'px';
    tooltip.style.top = (mouseEvent.clientY + 15) + 'px';
    tooltip.style.position = 'fixed';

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
    tooltip.classList.remove("hidden");
}

function hideStudentTooltip() {
    tooltip.classList.add("hidden");
}


document.getElementById("compare-btn").addEventListener("click", () => {
    window.location.href = "/compare.html";
});


loadData()
    .then(drawChart)
    .catch(err => {
        console.error("Ошибка загрузки данных:", err)});



