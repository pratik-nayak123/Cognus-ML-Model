// Address of the FastAPI backend. Change this when you deploy.
const API_URL = "http://127.0.0.1:8000";

function getToken() {
  return localStorage.getItem("cognus_token");
}

function getUser() {
  const raw = localStorage.getItem("cognus_user");
  return raw ? JSON.parse(raw) : null;
}

function saveSession(data) {
  localStorage.setItem("cognus_token", data.access_token);
  localStorage.setItem("cognus_user", JSON.stringify(data.user));
}

function clearSession() {
  localStorage.removeItem("cognus_token");
  localStorage.removeItem("cognus_user");
}

function logout() {
  clearSession();
  window.location.href = "index.html";
}

// Redirects to the dashboard if the user is already logged in.
function redirectIfLoggedIn() {
  if (getToken() && getUser()) {
    window.location.href = "dashboard.html";
  }
}

function showAlert(text, type = "danger") {
  const box = document.getElementById("alertBox");
  if (!box) return;
  box.className = `alert alert-box alert-${type}`;
  box.textContent = text;
}

function hideAlert() {
  const box = document.getElementById("alertBox");
  if (box) box.className = "alert alert-box d-none";
}

function setLoading(button, isLoading, label) {
  button.disabled = isLoading;
  button.textContent = isLoading ? "Please wait..." : label;
}

// Makes the Show / Hide button work on any password field.
function setupPasswordToggles() {
  document.querySelectorAll("[data-toggle='password']").forEach((button) => {
    button.addEventListener("click", () => {
      const input = button.parentElement.querySelector("input");
      const showing = input.type === "text";
      input.type = showing ? "password" : "text";
      button.textContent = showing ? "Show" : "Hide";
      button.setAttribute("aria-label", showing ? "Show password" : "Hide password");
    });
  });
}

async function apiRequest(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch (error) {
    throw new Error("Cannot reach the server. Please make sure the backend is running.");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detail = data.detail;
    let message = "Something went wrong. Please try again.";
    if (typeof detail === "string") {
      message = detail;
    } else if (Array.isArray(detail) && detail.length) {
      message = "Please check the form and try again.";
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return data;
}

setupPasswordToggles();