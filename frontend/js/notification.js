export function showWarningNearPoint(x, y, text) {
    const el = document.createElement("div");
    el.className = "student-warning";

    el.innerHTML = `
         <b>Внимание</b><br>${text}
    `;

    el.style.left = x + 20 + "px";
    el.style.top = y - 10 + "px";

    document.body.appendChild(el);

    return el;
}