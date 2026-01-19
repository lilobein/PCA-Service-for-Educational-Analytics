const API = "http://localhost:8000/api/auth";

async function register() {
    const login = document.getElementById("login").value;
    const password = document.getElementById("password").value;

    const res = await fetch(`${API}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login, password })
    });

    if (res.ok) {
        window.location.href = "/login.html";
    } else {
        const error = await res.json();
        alert(error.message || "Ошибка регистрации");
    }
}

async function login() {
    const login = document.getElementById("login").value;
    const password = document.getElementById("password").value;

    const res = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login, password })
    });

    const data = await res.json();
    localStorage.setItem("token", data.access_token);
    window.location.href = "/index.html";
}