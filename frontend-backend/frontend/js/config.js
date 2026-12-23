const RENDER_BACKEND_URL = 'https://inventory-management-2vq7.onrender.com';

const API_BASE_URL =
  window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:5000'
    : RENDER_BACKEND_URL;

window.API_BASE_URL = API_BASE_URL;
window.CONFIG = { API_BASE_URL };