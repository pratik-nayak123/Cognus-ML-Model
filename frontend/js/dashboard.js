const FEATURES = [
  { icon: "bi bi-person-check", name: "Sign up and log in", desc: "Secure accounts for students and teachers.", live: true },
  { icon: "bi bi-file-earmark-text", name: "Smart Content Breakdown", desc: "Split long notes into short, focused sections.", live: false },
  { icon: "bi bi-activity", name: "Overload Detection", desc: "See whether you are at low, medium or high risk.", live: false },
  { icon: "bi bi-compass", name: "Learning Assistance", desc: "Shorter sessions, simpler explanations and break tips.", live: false },
  { icon: "bi bi-bullseye", name: "Study Recommendations", desc: "Know which topic to study next, with resources.", live: false },
  { icon: "bi bi-award", name: "Skill Development", desc: "Track academics, competitions and real-world learning.", live: false },
  { icon: "bi bi-graph-up", name: "Progress Analytics", desc: "Charts of your progress and where you struggle.", live: true },
  { icon: "bi bi-chat-dots", name: "Feedback", desc: "Tell us what works and what could be better.", live: true },
  { icon: "bi bi-people", name: "Teacher Dashboard", desc: "See every student's activity and difficulty in one table.", live: true },
  { icon: "bi bi-bell", name: "High-Risk Alerts", desc: "Get notified when a student needs support.", live: false },
  { icon: "bi bi-stopwatch", name: "Activity Tracking", desc: "Time, focus, idle time and difficulty for each session.", live: true },
  { icon: "bi bi-plug", name: "LMS Integration", desc: "Connect Cognus with other learning platforms.", live: false },
];

function setText(id, value) {
  const node = document.getElementById(id);
  if (node) node.textContent = value;
}

function renderFeatures() {
  const grid = document.getElementById("featureGrid");
  grid.innerHTML = "";

  FEATURES.forEach((feature) => {
    const col = document.createElement("div");
    col.className = "col-md-6 col-xl-4";
    col.innerHTML = `
      <div class="feature-card">
        <div class="d-flex justify-content-between align-items-start">
          <div class="feature-icon"><i class="${feature.icon}"></i></div>
          <span class="${feature.live ? "status-live" : "status-soon"}">
            ${feature.live ? "Live" : "Coming soon"}
          </span>
        </div>
        <h3>${feature.name}</h3>
        <p>${feature.desc}</p>
      </div>`;
    grid.appendChild(col);
  });
}

function fillHeader(user) {
  const firstName = user.name.split(" ")[0];
  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const roleText = user.role === "teacher" ? "Teacher" : "Student";

  setText("greeting", `Welcome back, ${firstName}`);
  setText("avatar", initials);
  setText("rolePill", roleText);
  setText("todayText", new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }));
}

async function loadStats() {
  try {
    const data = await apiRequest("/api/activity/sessions/me");
    const s = data.summary;

    setText("statSessions", s.total_sessions);
    setText("statMinutes", s.total_active_minutes);
    setText("statDifficulty", s.total_sessions ? `${s.average_difficulty}/5` : "—");
  } catch (error) {
    // Keep the default values if the stats cannot be loaded.
  }
}

async function init() {
  if (!getToken() || !getUser()) {
    window.location.href = "index.html";
    return;
  }

  const cached = getUser();
  fillHeader(cached);
  renderFeatures();
  document.getElementById("logoutBtn").addEventListener("click", logout);

  // Only teachers see the Teacher view link.
  if (cached.role !== "teacher") {
    const teacherLink = document.getElementById("teacherLink");
    if (teacherLink) teacherLink.remove();
  }

  try {
    const user = await apiRequest("/api/auth/me");
    fillHeader(user);
  } catch (error) {
    if (error.status === 401) {
      logout();
      return;
    }
  }

  loadStats();
}

init();