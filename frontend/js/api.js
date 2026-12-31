// Address of the FastAPI backend. Change this when you deploy.
const API_URL = "http://127.0.0.1:8000";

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

// ---------- Sidebar: the same menu on every app page ----------

const NAV_ITEMS = [
  { href: "dashboard.html", icon: "bi-grid-1x2", label: "Dashboard" },
  { href: "study.html", icon: "bi-stopwatch", label: "Study session" },
  { href: "learning-check.html", icon: "bi-activity", label: "Learning check" },
  { href: "progress.html", icon: "bi-graph-up", label: "Progress" },
  { href: "feedback.html", icon: "bi-chat-dots", label: "Feedback" },
];

// Only teachers see this item.
const TEACHER_ITEM = { href: "teacher.html", icon: "bi-people", label: "Teacher view" };

const SOON_ITEMS = [
  { icon: "bi-bell", label: "High-risk alerts" },
  { icon: "bi-plug", label: "LMS API" },
];

function renderSidebar(user) {
  const aside = document.getElementById("sidebar");
  if (!aside) return false;

  const current = window.location.pathname.split("/").pop() || "dashboard.html";
  const isTeacher = user && user.role === "teacher";
  const menu = isTeacher ? [...NAV_ITEMS, TEACHER_ITEM] : NAV_ITEMS;

  const menuHtml = menu
    .map((item) => `
      <a href="${item.href}" class="nav-item-app ${item.href === current ? "active" : ""}">
        <i class="bi ${item.icon}"></i>${item.label}
      </a>`)
    .join("");

  const soonHtml = SOON_ITEMS
    .map((item) => `
      <span class="nav-item-app disabled">
        <i class="bi ${item.icon}"></i>${item.label} <span class="nav-tag">Soon</span>
      </span>`)
    .join("");

  aside.innerHTML = `
    <div class="sidebar-brand">
      <span class="brand-mark">C</span>
      <span>Cognus</span>
    </div>

    <div class="nav-label">Menu</div>
    ${menuHtml}

    <div class="nav-label">Coming soon</div>
    ${soonHtml}

    <div class="sidebar-foot">Study smarter and avoid overload.</div>`;

  return true;
}

// Used only on a page with a hand-written sidebar: removes the teacher link for students.
function hideTeacherLinksForStudents() {
  const user = getUser();
  if (!user || user.role === "teacher") return;

  document.querySelectorAll(".sidebar .nav-item-app").forEach((item) => {
    if (item.textContent.trim().toLowerCase().startsWith("teacher view")) {
      item.remove();
    }
  });
}

function setupSidebar() {
  if (!renderSidebar(getUser())) {
    hideTeacherLinksForStudents();
  }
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
setupSidebar();