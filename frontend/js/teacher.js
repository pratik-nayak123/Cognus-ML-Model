let allStudents = [];
let studentModal = null;
let alertView = "open";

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
  if (!iso) return "Never";
  // The server sends UTC time without the "Z", so add it to show the right local time.
  const date = new Date(iso.endsWith("Z") ? iso : iso + "Z");
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function initials(name) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function difficultyChip(value) {
  const css = value >= 4 ? "diff-hard" : "diff-ok";
  return `<span class="${css}">${value}/5</span>`;
}

function riskBadge(level, percent) {
  if (!level) {
    return `<span class="risk-badge risk-none">Not checked</span>`;
  }
  const colour = { Low: "risk-badge-low", Medium: "risk-badge-medium", High: "risk-badge-high" }[level] || "risk-none";
  return `<span class="risk-badge ${colour}">${escapeHtml(level)} · ${percent}%</span>`;
}

// ---------- Students ----------

function renderStats(students) {
  const minutes = students.reduce((sum, s) => sum + s.total_active_minutes, 0);
  const hard = students.filter((s) => s.average_difficulty !== null && s.average_difficulty >= 4).length;

  setText("statStudents", students.length);
  setText("statMinutes", minutes);
  setText("statHard", hard);
}

function renderTable(list) {
  const body = document.getElementById("studentRows");

  if (!list.length) {
    body.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">No students match your search.</td></tr>`;
    return;
  }

  body.innerHTML = list
    .map((s) => `
      <tr>
        <td>
          <div class="d-flex align-items-center gap-3">
            <span class="mini-avatar">${escapeHtml(initials(s.name))}</span>
            <div>
              <div class="fw-semibold">${escapeHtml(s.name)}</div>
              <div class="small text-muted">${escapeHtml(s.email)}</div>
            </div>
          </div>
        </td>
        <td>${s.total_sessions}</td>
        <td>${s.total_active_minutes}</td>
        <td>${s.average_difficulty === null ? "—" : difficultyChip(s.average_difficulty)}</td>
        <td class="small text-muted">${s.last_active ? formatDate(s.last_active) : "No sessions yet"}</td>
        <td>${riskBadge(s.latest_risk, s.latest_probability)}</td>
        <td class="text-end"><button class="btn btn-soft btn-sm" data-id="${s.id}">View</button></td>
      </tr>`)
    .join("");

  body.querySelectorAll("button[data-id]").forEach((btn) => {
    btn.addEventListener("click", () => openStudent(Number(btn.dataset.id)));
  });
}

function renderSessions(list) {
  const box = document.getElementById("modalSessions");

  if (!list.length) {
    box.innerHTML = `<p class="text-muted small mb-0">No study sessions yet.</p>`;
    return;
  }

  box.innerHTML = list
    .map((s) => `
      <div class="session-row">
        <div>
          <strong>${escapeHtml(s.topic)}</strong>
          <div class="small text-muted">
            ${formatDate(s.created_at)} · ${Math.round(s.active_seconds / 60)} min active · ${Math.round(s.idle_seconds / 60)} min idle
          </div>
        </div>
        ${difficultyChip(s.difficulty)}
      </div>`)
    .join("");
}

async function openStudent(id) {
  setText("modalName", "Loading...");
  setText("modalEmail", "");
  document.getElementById("modalSessions").innerHTML = "";
  if (studentModal) studentModal.show();

  try {
    const data = await apiRequest(`/api/teacher/students/${id}/sessions`);

    setText("modalName", data.student.name);
    setText("modalEmail", data.student.email);
    setText("mSessions", data.summary.total_sessions);
    setText("mMinutes", data.summary.total_active_minutes);
    setText("mDifficulty", data.summary.total_sessions ? `${data.summary.average_difficulty}/5` : "—");
    renderSessions(data.sessions);
  } catch (error) {
    setText("modalName", "Could not load student");
    document.getElementById("modalSessions").innerHTML =
      `<p class="text-muted small mb-0">${escapeHtml(error.message)}</p>`;
  }
}

async function loadStudents() {
  try {
    const data = await apiRequest("/api/teacher/students");
    allStudents = data.students;

    const hasStudents = allStudents.length > 0;
    document.getElementById("tableCard").hidden = !hasStudents;
    document.getElementById("emptyState").hidden = hasStudents;

    renderStats(allStudents);
    renderTable(allStudents);
  } catch (error) {
    if (error.status === 401) {
      logout();
      return;
    }
    showAlert(error.message);
  }
}

// ---------- High-risk alerts ----------

function renderAlerts(list) {
  const box = document.getElementById("alertList");

  if (!list.length) {
    box.innerHTML = `<p class="text-muted small mb-0">${
      alertView === "open"
        ? "No open alerts. Students with a High risk check will appear here."
        : "No reviewed alerts yet."
    }</p>`;
    return;
  }

  box.innerHTML = list
    .map((a) => `
      <div class="alert-item">
        <div class="d-flex align-items-center gap-3">
          <span class="mini-avatar">${escapeHtml(initials(a.name))}</span>
          <div>
            <div class="fw-semibold">${escapeHtml(a.name)}</div>
            <div class="small text-muted">${escapeHtml(a.email)} · ${formatDate(a.created_at)}</div>
          </div>
        </div>
        <div class="d-flex align-items-center gap-2">
          ${riskBadge(a.risk_level, a.probability)}
          ${a.status === "open"
            ? `<button class="btn btn-soft btn-sm" data-review="${a.id}">Mark reviewed</button>`
            : `<span class="small text-muted">Reviewed ${a.reviewed_at ? formatDate(a.reviewed_at) : ""}</span>`}
        </div>
      </div>`)
    .join("");
}

async function loadAlerts() {
  try {
    const data = await apiRequest(`/api/teacher/alerts?status=${alertView}`);
    setText("statAlerts", data.open_count);
    renderAlerts(data.alerts);
  } catch (error) {
    if (error.status === 401) {
      logout();
      return;
    }
    document.getElementById("alertList").innerHTML =
      `<p class="text-muted small mb-0">${escapeHtml(error.message)}</p>`;
  }
}

async function markReviewed(id, button) {
  button.disabled = true;
  try {
    await apiRequest(`/api/teacher/alerts/${id}/review`, { method: "POST" });
    loadAlerts();
  } catch (error) {
    showAlert(error.message);
    button.disabled = false;
  }
}

// ---------- Start ----------

function init() {
  if (!getToken() || !getUser()) {
    window.location.href = "index.html";
    return;
  }

  const user = getUser();
  setText("avatar", initials(user.name));
  document.getElementById("logoutBtn").addEventListener("click", logout);

  if (user.role !== "teacher") {
    document.getElementById("accessDenied").hidden = false;
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 3000);
    return;
  }

  // Show the page first, so it never stays blank even if something below fails.
  document.getElementById("teacherContent").hidden = false;

  try {
    studentModal = new bootstrap.Modal(document.getElementById("studentModal"));
  } catch (error) {
    studentModal = null;
  }

  document.getElementById("searchInput").addEventListener("input", (event) => {
    const term = event.target.value.trim().toLowerCase();
    const filtered = allStudents.filter(
      (s) => s.name.toLowerCase().includes(term) || s.email.toLowerCase().includes(term)
    );
    renderTable(filtered);
  });

  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => {
      alertView = button.dataset.view;
      document.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("active", b === button));
      loadAlerts();
    });
  });

  document.getElementById("alertList").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-review]");
    if (button) markReviewed(Number(button.dataset.review), button);
  });

  loadStudents();
  loadAlerts();
}

init();