let activePoints = [];


// export function highlightStudent(chart, studentId) {
//     resetHighlight(chart);

//     const updates = [];

//     chart.data.forEach((trace, traceIndex) => {
//         if (!trace.customdata) return;

//         trace.customdata.forEach((sid, pointIndex) => {
//             if (sid === studentId) {
//                 updates.push({ traceIndex, pointIndex });
//             }
//         });
//     });

//     activePoints = updates;

//     updates.forEach(({ traceIndex, pointIndex }) => {
//         Plotly.restyle(chart, {
//             "marker.size": 18,
//             "marker.line.width": 3,
//             "marker.line.color": "#ef4444"
//         }, [traceIndex], [pointIndex]);
//     });
// }

export function highlightStudent(chart, studentId) {
    chart.data.forEach((trace, traceIndex) => {
        if (!trace.customdata) return;

        const selected = [];

        trace.customdata.forEach((sid, i) => {
            if (sid === studentId) selected.push(i);
        });

        Plotly.restyle(chart, {
            selectedpoints: [selected.length ? selected : []]
        }, [traceIndex]);
    });
}

export function resetHighlight(chart) {
    if (!chart) return;

    chart.data.forEach((_, traceIndex) => {
        Plotly.restyle(chart, {
            selectedpoints: [[]]
        }, [traceIndex]);
    });
}


// export function resetHighlight(chart) {
//     if (!chart || activePoints.length === 0) return;

//     activePoints.forEach(({ traceIndex, pointIndex }) => {
//         Plotly.restyle(chart, {
//             "marker.size": 10,
//             "marker.line.width": 1,
//             "marker.line.color": "white"
//         }, [traceIndex], [pointIndex]);
//     });

//     activePoints = [];
// }