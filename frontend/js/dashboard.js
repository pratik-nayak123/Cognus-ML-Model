// Quick actions for each role. LMS API is for students only.
const QUICK_ACTIONS = [
  { icon: "bi-stopwatch", title: "Study session", desc: "Track focus, breaks and how hard it felt.", href: "study.html", roles: ["student", "teacher"] },
  { icon: "bi-activity", title: "Learning check", desc: "See your overload risk and next steps.", href: "learning-check.html", roles: ["student", "teacher"] },
  { icon: "bi-graph-up", title: "Progress", desc: "Charts of your minutes, difficulty and topics.", href: "progress.html", roles: ["student", "teacher"] },
  { icon: "bi-chat-dots", title: "Feedback", desc: "Tell us what works and what could be better.", href: "feedback.html", roles: ["student", "teacher"] },
  { icon: "bi-plug", title: "LMS API", desc: "How your college platform connects to Cognus.", href: "lms.html", roles: ["student"] },
  { icon: "bi-people", title: "Teacher view", desc: "See every student's activity and alerts.", href: "teacher.html", roles: ["teacher"] },
];

function setText(id, value) {
  const node = document.getElementById(id);
  if (node) node.textContent = value;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(iso) {
  // The server sends UTC time without the "Z", so add it to show the right local time.
  const date = new Date(iso.endsWith("Z") ? iso : iso + "Z");
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function renderQuickActions(role) {
  const grid = document.getElementById("quickGrid");
  if (!grid) return;

  grid.innerHTML = QUICK_ACTIONS
    .filter((action) => action.roles.includes(role))
    .map((action) => `
      <div class="col-sm-6 col-xl-3">
        <a href="${action.href}" class="quick-tile">
          <span class="quick-icon"><i class="bi ${action.icon}"></i></span>
          <h3>${action.title}</h3>
          <p>${action.desc}</p>
        </a>
      </div>`)
    .join("");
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

    const list = document.getElementById("recentList");
    if (!data.sessions.length) {
      list.innerHTML = `<p class="text-muted small mb-0">No sessions yet. Start one to see it here.</p>`;
      return;
    }

    list.innerHTML = data.sessions
      .slice(0, 5)
      .map((item) => `
        <div class="recent-item">
          <div>
            <strong>${escapeHtml(item.topic)}</strong>
            <div class="small text-muted">
              ${formatDate(item.created_at)} · ${Math.round(item.active_seconds / 60)} min · difficulty ${item.difficulty}/5
            </div>
          </div>
          <span class="acc-badge">${Math.round(item.active_seconds / 60)}m</span>
        </div>`)
      .join("");
  } catch (error) {
    // Keep the default values if the stats cannot be loaded.
  }
}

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
  renderQuickActions(cached.role);
  document.getElementById("logoutBtn").addEventListener("click", logout);

  try {
    const user = await apiRequest("/api/auth/me");
    fillHeader(user);
    renderQuickActions(user.role);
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