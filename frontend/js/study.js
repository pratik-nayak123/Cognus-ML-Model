// ---------- Settings ----------
const IDLE_AFTER_MS = 60 * 1000; // no activity for 60 seconds counts as idle

const DIFFICULTY = [
  { value: 1, label: "Very easy" },
  { value: 2, label: "Easy" },
  { value: 3, label: "Okay" },
  { value: 4, label: "Hard" },
  { value: 5, label: "Very hard" },
];

const STATUS_LOOK = {
  ready: { text: "Not started", css: "status-ready" },
  focus: { text: "Focused", css: "status-focus" },
  idle: { text: "Idle", css: "status-warn" },
  paused: { text: "Paused", css: "status-paused" },
};

// ---------- Page elements ----------
const el = {
  topic: document.getElementById("topic"),
  timer: document.getElementById("timer"),
  pill: document.getElementById("statusPill"),
  pillText: document.getElementById("statusText"),
  startBtn: document.getElementById("startBtn"),
  pauseBtn: document.getElementById("pauseBtn"),
  endBtn: document.getElementById("endBtn"),
  idleTime: document.getElementById("idleTime"),
  tabCount: document.getElementById("tabCount"),
  difficulty: document.getElementById("difficultyRow"),
  result: document.getElementById("resultPanel"),
  resultBody: document.getElementById("resultBody"),
  recent: document.getElementById("recentList"),
};

// ---------- State ----------
let lastActivity = Date.now();
let state = freshState();

function freshState() {
  return {
    status: "ready",   // ready | running | paused | ended
    activeSec: 0,
    idleSec: 0,
    tabSwitches: 0,
    difficulty: null,
  };
}

// ---------- Helpers ----------
function pad(n) {
  return String(n).padStart(2, "0");
}

function formatTime(seconds) {
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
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

function setPill(mode) {
  const look = STATUS_LOOK[mode];
  el.pill.className = `status-pill ${look.css}`;
  el.pillText.textContent = look.text;
}

function updateMetrics() {
  el.timer.textContent = formatTime(state.activeSec);
  el.idleTime.textContent = formatTime(state.idleSec);
  el.tabCount.textContent = state.tabSwitches;
}

// ---------- Difficulty rating ----------
function renderDifficulty() {
  el.difficulty.innerHTML = "";

  DIFFICULTY.forEach((d) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `diff-btn ${state.difficulty === d.value ? "active" : ""}`;
    btn.innerHTML = `${d.value}<small>${d.label}</small>`;
    btn.addEventListener("click", () => {
      state.difficulty = d.value;
      renderDifficulty();
    });
    el.difficulty.appendChild(btn);
  });
}

// ---------- Session controls ----------
function startSession() {
  if (state.status === "ready") {
    if (el.topic.value.trim().length < 2) {
      showAlert("Enter what you are studying before you start.", "warning");
      return;
    }
    el.topic.disabled = true;
  }

  hideAlert();
  el.result.hidden = true;

  state.status = "running";
  lastActivity = Date.now();

  setPill("focus");
  el.startBtn.disabled = true;
  el.startBtn.textContent = "Start";
  el.pauseBtn.disabled = false;
  el.endBtn.disabled = false;
}

function pauseSession() {
  state.status = "paused";
  setPill("paused");

  el.startBtn.disabled = false;
  el.startBtn.textContent = "Resume";
  el.pauseBtn.disabled = true;
}

async function endSession() {
  const topic = el.topic.value.trim();

  if (state.status === "ready") {
    showAlert("Start a session first.", "warning");
    return;
  }
  if (topic.length < 2) {
    showAlert("Enter the topic you studied.", "warning");
    return;
  }
  if (!state.difficulty) {
    showAlert("Pick how hard it felt (1 to 5) before you end the session.", "warning");
    return;
  }

  const previousStatus = state.status;
  state.status = "ended";
  el.startBtn.disabled = true;
  el.pauseBtn.disabled = true;
  el.endBtn.disabled = true;

  const payload = {
    topic: topic,
    active_seconds: state.activeSec,
    idle_seconds: state.idleSec,
    tab_switches: state.tabSwitches,
    questions_answered: 0,
    wrong_answers: 0,
    retries: 0,
    difficulty: state.difficulty,
  };

  try {
    const saved = await apiRequest("/api/activity/sessions", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    hideAlert();
    showResult(saved);
    resetForNewSession();
    loadRecent();
  } catch (error) {
    // Keep the session open so the student can try again.
    state.status = previousStatus;
    el.startBtn.disabled = previousStatus === "running";
    el.pauseBtn.disabled = previousStatus !== "running";
    el.endBtn.disabled = false;
    showAlert(error.message);
  }
}

function showResult(s) {
  el.result.hidden = false;
  el.resultBody.innerHTML = `
    <div class="result-grid">
      <div class="metric"><span>Active</span><strong>${Math.round(s.active_seconds / 60)} min</strong></div>
      <div class="metric"><span>Idle</span><strong>${Math.round(s.idle_seconds / 60)} min</strong></div>
      <div class="metric"><span>Tab switches</span><strong>${s.tab_switches}</strong></div>
      <div class="metric"><span>Difficulty</span><strong>${s.difficulty}/5</strong></div>
    </div>
    <p class="text-muted small mt-3 mb-0">Your session has been saved.</p>`;
}

function resetForNewSession() {
  state = freshState();
  el.topic.value = "";
  el.topic.disabled = false;

  el.startBtn.disabled = false;
  el.startBtn.textContent = "Start";
  el.pauseBtn.disabled = true;
  el.endBtn.disabled = true;

  setPill("ready");
  renderDifficulty();
  updateMetrics();
}

// ---------- Recent sessions ----------
async function loadRecent() {
  try {
    const data = await apiRequest("/api/activity/sessions/me");

    if (!data.sessions.length) {
      el.recent.innerHTML = `<p class="text-muted small mb-0">No sessions yet. Your first one will appear here.</p>`;
      return;
    }

    el.recent.innerHTML = data.sessions
      .slice(0, 6)
      .map((s) => `
        <div class="recent-item">
          <div>
            <strong>${escapeHtml(s.topic)}</strong>
            <div class="small text-muted">
              ${formatDate(s.created_at)} · ${Math.round(s.active_seconds / 60)} min · difficulty ${s.difficulty}/5
            </div>
          </div>
          <span class="acc-badge">${Math.round(s.active_seconds / 60)}m</span>
        </div>`)
      .join("");
  } catch (error) {
    el.recent.innerHTML = `<p class="text-muted small mb-0">Could not load recent sessions.</p>`;
  }
}

// ---------- Timer: counts active and idle time once per second ----------
setInterval(() => {
  if (state.status !== "running") return;

  const isIdle = Date.now() - lastActivity >= IDLE_AFTER_MS;

  if (isIdle) {
    state.idleSec++;
    setPill("idle");
  } else {
    state.activeSec++;
    setPill("focus");
  }
  updateMetrics();
}, 1000);

// ---------- Activity detection ----------
["mousemove", "keydown", "click", "scroll", "touchstart"].forEach((name) => {
  document.addEventListener(name, () => {
    lastActivity = Date.now();
  }, { passive: true });
});

// Counts each time the student leaves this tab while studying.
document.addEventListener("visibilitychange", () => {
  if (document.hidden && state.status === "running") {
    state.tabSwitches++;
    updateMetrics();
  }
});

// Warns before closing the page during a session.
window.addEventListener("beforeunload", (event) => {
  if (state.status === "running" || state.status === "paused") {
    event.preventDefault();
    event.returnValue = "";
  }
});

// ---------- Wire up buttons and start ----------
el.startBtn.addEventListener("click", startSession);
el.pauseBtn.addEventListener("click", pauseSession);
el.endBtn.addEventListener("click", endSession);
document.getElementById("logoutBtn").addEventListener("click", logout);

if (!getToken() || !getUser()) {
  window.location.href = "index.html";
} else {
  resetForNewSession();
  loadRecent();
}