const API_BASE =
  window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : "https://your-render-backend.onrender.com";

function saveAuth(data) {
  localStorage.setItem("token", data.token);
  localStorage.setItem("authUser", JSON.stringify(data.user));
  if (data.user && data.user.role) {
    localStorage.setItem("authRole", String(data.user.role).toLowerCase());
  }
}

function getAuthUser() {
  try {
    return JSON.parse(localStorage.getItem("authUser") || "null");
  } catch {
    return null;
  }
}

function getToken() {
  return localStorage.getItem("token") || "";
}

function authHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${getToken()}`
  };
}

function logoutToLogin() {
  localStorage.removeItem("token");
  localStorage.removeItem("authUser");
  localStorage.removeItem("authRole");
  window.location.href = "./login.html";
}
