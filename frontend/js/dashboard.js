const FEATURES = [
  { icon: "🔐", name: "Sign up and log in", desc: "Your account and secure login.", live: true },
  { icon: "📄", name: "Smart Content Breakdown", desc: "Split long study material into short, focused parts.", live: false },
  { icon: "📊", name: "Overload Detection", desc: "See whether you are at low, medium or high risk.", live: false },
  { icon: "🧭", name: "Learning Assistance", desc: "Shorter sessions, simpler explanations and break tips.", live: false },
  { icon: "🎯", name: "Study Recommendations", desc: "Know which topic to study next, with resources.", live: false },
  { icon: "🏅", name: "Skill Development", desc: "Track academics, competitions and real-world learning.", live: false },
  { icon: "📈", name: "Progress Analytics", desc: "Charts of your progress and where you struggle.", live: false },
  { icon: "💬", name: "Feedback", desc: "Tell us what works and what could be better.", live: false },
  { icon: "🏫", name: "Teacher Dashboard", desc: "See each student's risk level in one table.", live: false },
  { icon: "🚨", name: "High-Risk Alerts", desc: "Get notified when a student needs support.", live: false },
  { icon: "⏱️", name: "Activity Tracking", desc: "Record time spent, mistakes and retries.", live: false },
  { icon: "🔗", name: "LMS Integration", desc: "Connect Cognus with other learning platforms.", live: false },
];

function renderFeatures() {
  const grid = document.getElementById("featureGrid");
  grid.innerHTML = "";

  FEATURES.forEach((feature) => {
    const col = document.createElement("div");
    col.className = "col-md-6 col-xl-4";
    col.innerHTML = `
      <div class="feature-card">
        <div class="d-flex justify-content-between align-items-start">
          <div class="feature-icon">${feature.icon}</div>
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

  document.getElementById("greeting").textContent = `Welcome, ${firstName}`;
  document.getElementById("avatar").textContent = initials;
  document.getElementById("rolePill").textContent = roleText;
  document.getElementById("statRole").textContent = roleText;
  document.getElementById("todayText").textContent = new Date().toLocaleDateString(
    "en-IN",
    { weekday: "long", day: "numeric", month: "long", year: "numeric" }
  );
}

async function init() {
  if (!getToken() || !getUser()) {
    window.location.href = "index.html";
    return;
  }

  fillHeader(getUser());
  renderFeatures();
  document.getElementById("logoutBtn").addEventListener("click", logout);

  // Confirms the saved login is still valid on the server.
  try {
    const user = await apiRequest("/api/auth/me");
    fillHeader(user);
  } catch (error) {
    if (error.status === 401) {
      logout();
    }
  }
}

init();