const API_URL = "http://localhost:8000/analysis/pca-hull";

async function loadData() {
    const response = await fetch(API_URL);
    return await response.json();
}

function drawChart(data) {
    console.log("Данные получены:", data);
    
    const points = data.points;
    const studentIds = data.student_ids;
    const hull = data.hull;


    const scatterTrace = {
        x: points.map(p => p[0]),
        y: points.map(p => p[1]),
        mode: 'markers',
        type: 'scatter',
        name: 'Студенты',
        text: studentIds.map(id => `Студент ID: ${id}`),
        hoverinfo: 'text',
        hoverlabel: {
            bgcolor: 'rgba(0,0,0,0.8)',
            font: {
                family: 'Arial',
                size: 14,
                color: '#ffffff'
            },
            bordercolor: '#ffffff'
        },
        marker: {
            size: 10,
            color: '#a855f7',
            opacity: 0.9,
            line: {
                width: 1,
                color: '#ffffffff'
            }
        }
    };

    const traces = [scatterTrace];

    if (hull) {
        const hullPoints = hull.vertices.map(i => points[i]);
        hullPoints.push(hullPoints[0]);

        traces.push({
            x: hullPoints.map(p => p[0]),
            y: hullPoints.map(p => p[1]),
            mode: 'lines',
            type: 'scatter',
            name: 'Граница (выпуклая оболочка)',
            line: {
                color: '#ed55ceff',
                width: 3,
                shape: 'linear'
            }
        });
    }

    const layout = {
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        xaxis: {
            title: 'PC1',
            color: '#9ca3af',
            gridcolor: 'rgba(168,85,247,0.1)',
            zerolinecolor: 'rgba(168,85,247,0.3)'
        },
        yaxis: {
            title: 'PC2',
            color: '#9ca3af',
            gridcolor: 'rgba(168,85,247,0.1)',
            zerolinecolor: 'rgba(168,85,247,0.3)'
        },
        legend: {
            orientation: 'h',
            y: -0.2,
            font: { color: '#e5e7eb' }
        },
        margin: { t: 20 }
    };

    Plotly.newPlot('chart', traces, layout, {
        responsive: true,
        displaylogo: false
    });
}


loadData().then(drawChart).catch(err => console.error("Ошибка:", err));