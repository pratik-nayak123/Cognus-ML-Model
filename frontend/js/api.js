// Local backend for development. Online backend for the live site.
const LOCAL_API = "http://127.0.0.1:8000";
const LIVE_API = "https://cognus-api.onrender.com"; // change to your Render address

const API_URL =
  location.hostname === "localhost" || location.hostname === "127.0.0.1"
    ? LOCAL_API
    : LIVE_API;

function getToken() {
  return localStorage.getItem("cognus_token");
}

function getUser() {
  try {
    const raw = localStorage.getItem("cognus_user");
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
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

// ---------- Sidebar: written once here, used by every page ----------

// Shown to students and teachers.
const MENU_ITEMS = [
  { href: "dashboard.html", icon: "bi-grid-1x2", label: "Dashboard" },
  { href: "study.html", icon: "bi-stopwatch", label: "Study session" },
  { href: "learning-check.html", icon: "bi-activity", label: "Learning check" },
  { href: "progress.html", icon: "bi-graph-up", label: "Progress" },
  { href: "feedback.html", icon: "bi-chat-dots", label: "Feedback" },
  { href: "lms.html", icon: "bi-plug", label: "LMS API" },
];

// Teachers only.
const TEACHER_MENU = [
  { href: "teacher.html", icon: "bi-people", label: "Teacher view" },
];

function renderSidebar() {
  const aside = document.getElementById("sidebar");
  if (!aside) return;

  const user = getUser();
  const isTeacher = !!user && user.role === "teacher";

  // The current page comes from the file name in the address bar.
  const current = window.location.pathname.split("/").pop() || "dashboard.html";

  const menuLink = (item) => `
    <a href="${item.href}" class="nav-item-app${item.href === current ? " active" : ""}">
      <i class="bi ${item.icon}"></i>${item.label}
    </a>`;

  const teacherSection = isTeacher
    ? `<div class="nav-label">Teacher</div>${TEACHER_MENU.map(menuLink).join("")}`
    : "";

  aside.innerHTML = `
    <div class="sidebar-brand">
      <span class="brand-mark">C</span>
      <span>Cognus</span>
    </div>

    <div class="nav-label">Menu</div>
    ${MENU_ITEMS.map(menuLink).join("")}

    ${teacherSection}

    <div class="sidebar-foot">Study smarter and avoid overload.</div>`;
}

// ---------- Requests to the backend ----------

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
renderSidebar();