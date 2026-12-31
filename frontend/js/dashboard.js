const FEATURES = [
  { icon: "bi bi-person-check", name: "Sign up and log in", desc: "Secure accounts for students and teachers.", live: true, role: "all", href: null },
  { icon: "bi bi-file-earmark-text", name: "Smart Content Breakdown", desc: "Split long notes into short, focused sections.", live: true, role: "all", href: "learning-check.html" },
  { icon: "bi bi-activity", name: "Overload Detection", desc: "See whether you are at low, medium or high risk.", live: true, role: "all", href: "learning-check.html" },
  { icon: "bi bi-compass", name: "Learning Assistance", desc: "Shorter sessions, simpler explanations and break tips.", live: true, role: "all", href: "learning-check.html" },
  { icon: "bi bi-bullseye", name: "Study Recommendations", desc: "Know which topic to study next, with resources.", live: true, role: "all", href: "learning-check.html" },
  { icon: "bi bi-award", name: "Skill Development", desc: "Track academics, competitions and real-world learning.", live: true, role: "all", href: "learning-check.html" },
  { icon: "bi bi-graph-up", name: "Progress Analytics", desc: "Charts of your progress and where you struggle.", live: true, role: "all", href: "progress.html" },
  { icon: "bi bi-chat-dots", name: "Feedback", desc: "Tell us what works and what could be better.", live: true, role: "all", href: "feedback.html" },
  { icon: "bi bi-people", name: "Teacher Dashboard", desc: "See every student's activity and difficulty in one table.", live: true, role: "teacher", href: "teacher.html" },
  { icon: "bi bi-bell", name: "High-Risk Alerts", desc: "Get notified when a student needs support.", live: false, role: "teacher", href: null },
  { icon: "bi bi-stopwatch", name: "Activity Tracking", desc: "Time, focus, idle time and difficulty for each session.", live: true, role: "all", href: "study.html" },
  { icon: "bi bi-plug", name: "LMS Integration", desc: "Connect Cognus with other learning platforms.", live: false, role: "all", href: null },
];

function setText(id, value) {
  const node = document.getElementById(id);
  if (node) node.textContent = value;
}

function renderFeatures(role) {
  const grid = document.getElementById("featureGrid");
  if (!grid) return;
  grid.innerHTML = "";

  FEATURES
    .filter((feature) => feature.role === "all" || feature.role === role)
    .forEach((feature) => {
      const card = `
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

      const col = document.createElement("div");
      col.className = "col-md-6 col-xl-4";
      col.innerHTML = feature.href
        ? `<a href="${feature.href}" class="text-decoration-none text-reset d-block h-100">${card}</a>`
        : card;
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

// Shows the risk from the student's most recent learning check.
async function loadRisk() {
  try {
    const data = await apiRequest("/api/learning/history");
    const latest = data.items[0];

    if (!latest) {
      setText("statRisk", "Not checked");
      setText("riskHint", "Run a learning check to see your risk.");
      return;
    }

    const percent = Math.round(latest.overload_probability * 100);
    const when = new Date(latest.created_at.endsWith("Z") ? latest.created_at : latest.created_at + "Z")
      .toLocaleDateString("en-IN", { day: "numeric", month: "short" });

    setText("statRisk", latest.risk_level);
    setText("riskHint", `${percent}% chance of overload · checked ${when}`);
  } catch (error) {
    // Keep the default text if the check history cannot be loaded.
  }
}

async function init() {
  const cached = getUser();

  if (!getToken() || !cached) {
    window.location.href = "index.html";
    return;
  }

  fillHeader(cached);
  renderFeatures(cached.role);
  document.getElementById("logoutBtn").addEventListener("click", logout);

  try {
    const user = await apiRequest("/api/auth/me");
    fillHeader(user);
    renderFeatures(user.role);
  } catch (error) {
    if (error.status === 401) {
      logout();
      return;
    }
  }

  loadStats();
  loadRisk();
}

init();