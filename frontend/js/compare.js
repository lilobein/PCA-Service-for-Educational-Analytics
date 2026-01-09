const API_COMPARE = "http://localhost:8000/analysis/compare-years";

document.getElementById("compare-run").addEventListener("click", async () => {
    const yearA = document.getElementById("year-a").value;
    const yearB = document.getElementById("year-b").value;

    if (yearA === yearB) {
        alert("Выберите разные года");
        return;
    }

    try {
        const response = await fetch(
            `${API_COMPARE}?year_a=${yearA}&year_b=${yearB}`
        );

        if (!response.ok) {
            alert("Ошибка сервера при сравнении");
            return;
        }

        const data = await response.json();

        if (!data.comparisons || !Array.isArray(data.comparisons)) {
            alert("Некорректный формат данных");
            console.error(data);
            return;
        }

        drawComparisonChart(data);
    } catch (error) {
        console.error("Ошибка при выполнении запроса:", error);
        alert("Произошла ошибка при загрузке данных");
    }
});

function drawComparisonChart(data) {
    const traces = [];

    data.comparisons.forEach(item => {
        const studentName = item.name;
        
        traces.push({
            x: [item.from.x, item.to.x],
            y: [item.from.y, item.to.y],
            mode: "lines+markers",
            type: "scatter",
            line: {
                width: 2,
                color: "#60a5fa"
            },
            marker: {
                size: 10,
                color: ["#f472b6", "#34d399"]
            },
            text: [
                `ID: ${item.student_id}<br>Имя: ${studentName}<br>Год: ${item.from.year}<br>X: ${item.from.x.toFixed(3)}<br>Y: ${item.from.y.toFixed(3)}`,

                `ID: ${item.student_id}<br>Имя: ${studentName}<br>Год: ${item.to.year}<br>X: ${item.to.x.toFixed(3)}<br>Y: ${item.to.y.toFixed(3)}`
            ],
            hoverinfo: "text",
            hoverlabel: {
                bgcolor: "white",
                font: {
                    color: "black",
                    size: 12,
                    family: "Arial"
                },
                bordercolor: "#60a5fa"
            },
            showlegend: false
        });
    });

    Plotly.newPlot("compare-chart", traces, {
        title: "Движение студентов в PCA-пространстве",
        paper_bgcolor: "rgba(0,0,0,0)",
        plot_bgcolor: "rgba(0,0,0,0)",
        hovermode: "closest",
        xaxis: {
            title: "PC1",
            gridcolor: "#e0e0e0"
        },
        yaxis: {
            title: "PC2",
            gridcolor: "#e0e0e0"
        }
    }, { responsive: true });
}