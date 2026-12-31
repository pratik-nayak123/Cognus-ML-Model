const COLORS = {
  brand: "#4f46e5",
  cyan: "#06b6d4",
  amber: "#f59e0b",
  grid: "#f1f5f9",
};

const TOPIC_COLORS = [COLORS.brand, COLORS.cyan, "#8b5cf6", "#10b981", COLORS.amber, "#ec4899"];

let charts = [];
let currentDays = 14;

function setText(id, value) {
  const node = document.getElementById(id);
  if (node) node.textContent = value;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function destroyCharts() {
  charts.forEach((chart) => chart.destroy());
  charts = [];
}

function buildCharts(series, topics) {
  destroyCharts();

  const baseOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
  };

  const xAxis = {
    grid: { display: false },
    ticks: { maxRotation: 0, autoSkip: true },
  };

  // Minutes per day
  charts.push(new Chart(document.getElementById("minutesChart"), {
    type: "bar",
    data: {
      labels: series.labels,
      datasets: [{
        label: "Minutes",
        data: series.minutes,
        backgroundColor: COLORS.brand,
        borderRadius: 6,
        maxBarThickness: 26,
      }],
    },
    options: {
      ...baseOptions,
      scales: {
        y: { beginAtZero: true, grid: { color: COLORS.grid } },
        x: xAxis,
      },
    },
  }));

  // Difficulty trend
  charts.push(new Chart(document.getElementById("difficultyChart"), {
    type: "line",
    data: {
      labels: series.labels,
      datasets: [{
        label: "Difficulty",
        data: series.difficulty,
        borderColor: COLORS.amber,
        backgroundColor: "rgba(245, 158, 11, 0.15)",
        fill: true,
        tension: 0.35,
        spanGaps: true,
        pointRadius: 3,
      }],
    },
    options: {
      ...baseOptions,
      scales: {
        y: { min: 1, max: 5, ticks: { stepSize: 1 }, grid: { color: COLORS.grid } },
        x: xAxis,
      },
    },
  }));

  // Time by topic
  charts.push(new Chart(document.getElementById("topicChart"), {
    type: "bar",
    data: {
      labels: topics.map((t) => t.topic),
      datasets: [{
        label: "Minutes",
        data: topics.map((t) => t.minutes),
        backgroundColor: topics.map((_, i) => TOPIC_COLORS[i % TOPIC_COLORS.length]),
        borderRadius: 6,
      }],
    },
    options: {
      ...baseOptions,
      indexAxis: "y",
      scales: {
        x: { beginAtZero: true, grid: { color: COLORS.grid } },
        y: { grid: { display: false } },
      },
    },
  }));
}

function renderStats(totals) {
  setText("statSessions", totals.sessions);
  setText("statMinutes", totals.minutes);
  setText(
    "statDifficulty",
    totals.avg_difficulty === null ? "—" : `${totals.avg_difficulty}/5`
  );
  setText("statIdle", `${totals.idle_percent}%`);
}

function renderStruggling(items) {
  const box = document.getElementById("strugglingList");

  if (!items.length) {
    box.innerHTML = `<p class="text-muted small mb-0">No hard topics yet. Honest difficulty ratings make this list useful.</p>`;
    return;
  }

  box.innerHTML = items
    .map((t) => `
      <div class="struggle-item">
        <div>
          <strong>${escapeHtml(t.topic)}</strong>
          <div class="small text-muted">${t.minutes} min studied</div>
        </div>
        <span class="diff-chip">${t.avg_difficulty}/5</span>
      </div>`)
    .join("");
}

async function loadProgress() {
  const emptyBox = document.getElementById("emptyState");
  const content = document.getElementById("progressContent");
  const timezoneOffset = new Date().getTimezoneOffset();

  try {
    const data = await apiRequest(
      `/api/analytics/progress?days=${currentDays}&tz_offset=${timezoneOffset}`
    );

    setText("rangeText", `Last ${currentDays} days`);
    setText("emptyDays", currentDays);

    if (data.totals.sessions === 0) {
      content.hidden = true;
      emptyBox.hidden = false;
      destroyCharts();
      return;
    }

    emptyBox.hidden = true;
    content.hidden = false;

    renderStats(data.totals);
    buildCharts(data.series, data.topics);
    renderStruggling(data.struggling);
  } catch (error) {
    showAlert(error.message);
  }
}

// ---------- Range buttons (7, 14, 30 days) ----------
document.querySelectorAll("[data-days]").forEach((button) => {
  button.addEventListener("click", () => {
    currentDays = Number(button.dataset.days);
    document.querySelectorAll("[data-days]").forEach((b) => {
      b.classList.toggle("active", b === button);
    });
    loadProgress();
  });
});

// ---------- Start ----------
document.getElementById("logoutBtn").addEventListener("click", logout);

if (!getToken() || !getUser()) {
  window.location.href = "index.html";
} else {
  apiRequest("/api/auth/me")
    .then((user) => {
      setText("avatar", user.name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase());
    })
    .catch(() => {});
  loadProgress();
}