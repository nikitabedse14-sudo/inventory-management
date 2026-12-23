const isLocal =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1";

// Replace this with your actual Render backend URL (no trailing slash)
const RENDER_API_URL =" https://inventory-management-2vq7.onrender.com";

export const API_BASE_URL = isLocal
  ? "http://localhost:5000"
  : RENDER_API_URL;

// Fallback for non-module scripts
window.API_BASE_URL = API_BASE_URL;