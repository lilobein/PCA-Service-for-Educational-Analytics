export function highlightStudent(chart, studentId) {
    if (!chart || !chart._studentTraces) return;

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

export function resetHighlight(chart) {
    if (!chart || !chart._studentTraces) return;
    
    chart._studentTraces.forEach((trace, traceIndex) => {
        if (!trace.customdata) return;
        
        Plotly.restyle(chart, {
            "marker.size": [10],
            "marker.opacity": [1],
            "marker.line.width": [1]
        }, [traceIndex]);
    });
}