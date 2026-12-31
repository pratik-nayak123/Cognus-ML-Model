const FIELDS = [
  { key: "STUDY_HOURS", label: "Hours studied today", min: 0, max: 12, step: 0.5, value: 4 },
  { key: "LEARNING_MATERIALS", label: "Learning materials open", min: 0, max: 20, step: 1, value: 5 },
  { key: "PENDING_TASKS", label: "Pending tasks", min: 0, max: 15, step: 1, value: 3 },
  { key: "LEARNING_DIFFICULTY", label: "How hard the material feels", min: 1, max: 5, step: 1, value: 3 },
  { key: "MENTAL_EFFORT", label: "Mental effort needed", min: 1, max: 5, step: 1, value: 3 },
  { key: "DAILY_STRESS", label: "Stress level today", min: 1, max: 5, step: 1, value: 3 },
  { key: "PRIORITIZATION_DIFFICULTY", label: "Difficulty deciding what to do first", min: 1, max: 5, step: 1, value: 3 },
];

const RISK_CLASS = { Low: "risk-low", Medium: "risk-medium", High: "risk-high" };

const sliderBox = document.getElementById("sliderBox");
const topicsInput = document.getElementById("topics");
const materialInput = document.getElementById("material");
const materialCount = document.getElementById("materialCount");
const checkBtn = document.getElementById("checkBtn");
const resultPanel = document.getElementById("resultPanel");
const resultBody = document.getElementById("resultBody");
const historyList = document.getElementById("historyList");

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

function renderSliders() {
  sliderBox.innerHTML = "";

  FIELDS.forEach((field) => {
    const wrap = document.createElement("div");
    wrap.className = "slider-item";
    wrap.innerHTML = `
      <div class="slider-head">
        <label for="s_${field.key}">${field.label}</label>
        <span class="slider-value" id="v_${field.key}">${field.value}</span>
      </div>
      <input type="range" class="form-range" id="s_${field.key}"
        min="${field.min}" max="${field.max}" step="${field.step}" value="${field.value}">`;
    sliderBox.appendChild(wrap);

    const input = wrap.querySelector("input");
    input.addEventListener("input", () => {
      document.getElementById(`v_${field.key}`).textContent = input.value;
    });
  });
}

function updateMaterialCount() {
  materialCount.textContent = `${materialInput.value.length} / 20000`;
}

function renderResult(d) {
  const pct = Math.round(d.overload_probability * 100);
  const riskClass = RISK_CLASS[d.risk_level] || "risk-medium";

  const list = (items) =>
    `<ul class="res-list">${items.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`;

  const sectionsHtml = d.sections.length
    ? `<h3 class="res-title">Study sections</h3>` +
      d.sections.map((s) => `
        <div class="section-card">
          <h4>${escapeHtml(s.heading)}</h4>
          <p>${escapeHtml(s.content)}</p>
          <div>${s.skill_tags.map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join("")}</div>
        </div>`).join("")
    : "";

  const topicsHtml = d.topic_resources.length
    ? `<h3 class="res-title">Learn these next</h3>` +
      d.topic_resources.map((t) => `
        <div class="topic-block">
          <strong>${escapeHtml(t.topic)}</strong>
          ${t.resources.length
            ? t.resources.map((r) => `
                <div class="small mt-1">
                  <a class="resource-link" href="${escapeHtml(r.url)}" target="_blank" rel="noopener">${escapeHtml(r.name)}</a>
                  <span class="text-muted"> · ${escapeHtml(r.type)}</span>
                </div>`).join("")
            : `<div class="small text-muted mt-1">No resources added for this topic yet.</div>`}
        </div>`).join("")
    : "";

  resultBody.innerHTML = `
    <div class="risk-header ${riskClass}">
      <div>
        <div class="small text-uppercase fw-semibold opacity-75">Overload risk</div>
        <div class="risk-title">${escapeHtml(d.risk_level)}</div>
      </div>
      <div class="risk-pct">${pct}%</div>
    </div>
    <div class="prob-bar"><span style="width: ${pct}%"></span></div>
    <div class="small text-muted">Chance of overload based on your answers.</div>

    <h3 class="res-title">Next steps</h3>
    ${list(d.next_steps)}

    <h3 class="res-title">Recommendations</h3>
    ${list(d.recommendations)}

    ${sectionsHtml}
    ${topicsHtml}`;

  resultPanel.hidden = false;
  resultPanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function loadHistory() {
  try {
    const data = await apiRequest("/api/learning/history");

    if (!data.items.length) {
      historyList.innerHTML = `<p class="text-muted small mb-0">Your checks will appear here.</p>`;
      return;
    }

    historyList.innerHTML = data.items
      .map((item) => {
        const css = RISK_CLASS[item.risk_level] || "risk-medium";
        return `
          <div class="recent-item">
            <div>
              <strong>${escapeHtml(item.risk_level)} risk</strong>
              <div class="small text-muted">${formatDate(item.created_at)}</div>
            </div>
            <span class="acc-badge">${Math.round(item.overload_probability * 100)}%</span>
          </div>`;
      })
      .join("");
  } catch (error) {
    historyList.innerHTML = `<p class="text-muted small mb-0">Could not load recent checks.</p>`;
  }
}

async function runCheck() {
  hideAlert();

  const topics = topicsInput.value
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  if (!topics.length && !materialInput.value.trim()) {
    showAlert("Add at least one topic or paste some study material.", "warning");
    return;
  }

  const body = {};
  FIELDS.forEach((field) => {
    body[field.key] = Number(document.getElementById(`s_${field.key}`).value);
  });
  body.topics = topics;
  body.study_material = materialInput.value;

  setLoading(checkBtn, true, "Check my learning load");

  try {
    const data = await apiRequest("/api/learning/check", {
      method: "POST",
      body: JSON.stringify(body),
    });
    renderResult(data);
    loadHistory();
  } catch (error) {
    showAlert(error.message);
  } finally {
    setLoading(checkBtn, false, "Check my learning load");
  }
}

function init() {
  if (!getToken() || !getUser()) {
    window.location.href = "index.html";
    return;
  }

  const user = getUser();
  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  document.getElementById("avatar").textContent = initials;
  document.getElementById("logoutBtn").addEventListener("click", logout);

  if (user.role !== "student") {
    const teacherLink = document.getElementById("teacherLink");
    if (teacherLink) teacherLink.remove();
  }

  renderSliders();
  materialInput.addEventListener("input", updateMaterialCount);
  checkBtn.addEventListener("click", runCheck);
  loadHistory();
}

init();