const API_URL = "http://localhost:8000/analysis/pca-hull";

async function loadData() {
    const response = await fetch(API_URL);
    return await response.json();
}

function drawChart(data) {
    const points = data.points;
    const studentIds = data.student_ids;
    const hull = data.hull;


    const scatterTrace = {
        x: points.map(p => p[0]),
        y: points.map(p => p[1]),
        mode: 'markers',
        type: 'scatter',
        name: 'Студенты',
        text: studentIds.map(id => `ID студента: ${id}`),
        hoverinfo: 'text',
        marker: {
            size: 10,
            color: 'blue'
        }
    };

    const traces = [scatterTrace];


    if (hull) {
        const hullPoints = hull.vertices.map(i => points[i]);

        hullPoints.push(hullPoints[0]);

        const hullTrace = {
            x: hullPoints.map(p => p[0]),
            y: hullPoints.map(p => p[1]),
            mode: 'lines',
            type: 'scatter',
            name: 'Выпуклая оболочка',
            line: {
                color: 'red',
                width: 2
            }
        };

        traces.push(hullTrace);
    }

    const layout = {
        xaxis: {
            title: 'PC1'
        },
        yaxis: {
            title: 'PC2'
        },
        hovermode: 'closest',
        margin: {
            t: 30
        }
    };

    Plotly.newPlot('chart', traces, layout);
}

loadData()
    .then(drawChart)
    .catch(err => {
        console.error(err);
        alert("Ошибка загрузки данных");
    });

