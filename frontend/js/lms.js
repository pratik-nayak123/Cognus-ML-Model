let lastCreatedKey = "";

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

// ---------- Student: their platform activity ----------

function renderActivity(events) {
  const box = document.getElementById("activityList");

  if (!events.length) {
    box.innerHTML = `<p class="text-muted small mb-0">No activity from your college platform yet. Once it sends a study session, it will appear here.</p>`;
    return;
  }

  box.innerHTML = events
    .map((e) => `
      <div class="platform-item">
        <div>
          <strong>${escapeHtml(e.topic)}</strong>
          <div class="small text-muted">
            ${formatDate(e.created_at)} · ${e.active_minutes} min active · ${e.idle_minutes} min idle · difficulty ${e.difficulty}/5
          </div>
        </div>
        <span class="source-pill">${escapeHtml(e.platform)}</span>
      </div>`)
    .join("");
}

function renderTopics(topics) {
  const box = document.getElementById("topicChips");

  if (!topics.length) {
    box.innerHTML = `<p class="text-muted small mb-0">Topics will appear here.</p>`;
    return;
  }

  box.innerHTML = topics.map((t) => `<span class="topic-chip">${escapeHtml(t)}</span>`).join("");
}

async function loadActivity() {
  try {
    const data = await apiRequest("/api/lms/me");
    const s = data.summary;

    setText("statPlatforms", s.platforms.length);
    setText("statEvents", s.events);
    setText("statMinutes", s.minutes);

    renderActivity(data.events);
    renderTopics(s.topics);
  } catch (error) {
    if (error.status === 401) {
      logout();
      return;
    }
    showAlert(error.message);
  }
}

// ---------- Teacher: keys ----------

function renderKeys(keys) {
  const body = document.getElementById("keyRows");

  if (!keys.length) {
    body.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">No keys yet. Create one in Step 1.</td></tr>`;
    return;
  }

  body.innerHTML = keys
    .map((k) => `
      <tr>
        <td class="fw-semibold">${escapeHtml(k.name)}</td>
        <td><code>${escapeHtml(k.prefix)}…</code></td>
        <td class="small text-muted">${formatDate(k.last_used_at)}</td>
        <td>${k.revoked
          ? `<span class="badge-soft-red">Revoked</span>`
          : `<span class="badge-soft-green">Active</span>`}</td>
        <td class="text-end">${k.revoked
          ? ""
          : `<button class="btn btn-outline-danger btn-sm" data-revoke="${k.id}">Revoke</button>`}</td>
      </tr>`)
    .join("");
}

async function loadKeys() {
  try {
    const data = await apiRequest("/api/lms/keys");
    renderKeys(data.keys);
  } catch (error) {
    document.getElementById("keyRows").innerHTML =
      `<tr><td colspan="5" class="text-muted small py-3">${escapeHtml(error.message)}</td></tr>`;
  }
}

async function handleCreateKey(event) {
  event.preventDefault();
  hideAlert();

  const nameInput = document.getElementById("keyName");
  const button = document.getElementById("createKeyBtn");
  const name = nameInput.value.trim();

  if (name.length < 2) {
    showAlert("Give the platform a name, for example 'College LMS'.", "warning");
    return;
  }

  setLoading(button, true, "Create key");

  try {
    const data = await apiRequest("/api/lms/keys", {
      method: "POST",
      body: JSON.stringify({ name }),
    });

    lastCreatedKey = data.key;
    document.getElementById("newKeyValue").value = data.key;
    document.getElementById("copyKeyBtn").textContent = "Copy";
    document.getElementById("newKeyBox").hidden = false;

    // Fill the test form so Step 2 works without copying.
    document.getElementById("testKey").value = data.key;

    nameInput.value = "";
    loadKeys();
  } catch (error) {
    showAlert(error.message);
  } finally {
    setLoading(button, false, "Create key");
  }
}

async function handleRevokeKey(id) {
  if (!confirm("Revoke this key? The platform using it will stop sending data right away.")) {
    return;
  }

  hideAlert();

  try {
    await apiRequest(`/api/lms/keys/${id}/revoke`, { method: "POST" });
    loadKeys();
  } catch (error) {
    showAlert(error.message);
  }
}

async function copyKey() {
  const input = document.getElementById("newKeyValue");
  const button = document.getElementById("copyKeyBtn");

  try {
    await navigator.clipboard.writeText(input.value);
  } catch (error) {
    input.select();
    document.execCommand("copy");
  }
  button.textContent = "Copied";
}

// ---------- Teacher: Step 2 test ----------

function showTestResult(type, text) {
  const box = document.getElementById("testResult");
  box.className = `test-result alert alert-${type} mt-4 mb-0`;
  box.textContent = text;
}

async function checkKey() {
  const key = document.getElementById("testKey").value.trim();

  if (!key) {
    showTestResult("warning", "Paste your API key first, or create one in Step 1.");
    return;
  }

  try {
    const data = await apiRequest("/api/lms/ping", {
      headers: { "X-API-Key": key },
    });
    showTestResult("success", `The key works. Platform: ${data.key_name}.`);
  } catch (error) {
    showTestResult("danger", error.message);
  }
}

async function sendTestSession() {
  const key = document.getElementById("testKey").value.trim();
  const email = document.getElementById("testEmail").value.trim();
  const topic = document.getElementById("testTopic").value.trim();
  const minutes = Number(document.getElementById("testMinutes").value);
  const difficulty = Number(document.getElementById("testDifficulty").value);
  const button = document.getElementById("sendTestBtn");

  if (!key) {
    showTestResult("warning", "Paste your API key first, or create one in Step 1.");
    return;
  }
  if (!email.includes("@")) {
    showTestResult("warning", "Enter the email of a student account.");
    return;
  }
  if (topic.length < 2) {
    showTestResult("warning", "Enter a topic with at least 2 letters.");
    return;
  }
  if (!(minutes >= 1 && minutes <= 1440) || !(difficulty >= 1 && difficulty <= 5)) {
    showTestResult("warning", "Minutes must be 1 to 1440, and difficulty must be 1 to 5.");
    return;
  }

  setLoading(button, true, "Send test study session");

  try {
    const data = await apiRequest("/api/lms/events", {
      method: "POST",
      headers: { "X-API-Key": key },
      body: JSON.stringify({
        events: [{
          student_email: email,
          topic: topic,
          active_seconds: minutes * 60,
          idle_seconds: 60,
          tab_switches: 0,
          difficulty: difficulty,
        }],
      }),
    });

    if (data.accepted > 0) {
      showTestResult(
        "success",
        `Sent. Cognus saved it for ${email}. Log in as that student and open LMS API to see it.`
      );
      loadKeys();
    } else {
      const reason = data.skipped.length ? data.skipped[0].reason : "Nothing was saved.";
      showTestResult("warning", `Not saved: ${reason}`);
    }
  } catch (error) {
    showTestResult("danger", error.message);
  } finally {
    setLoading(button, false, "Send test study session");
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

  if (user.role === "teacher") {
    document.getElementById("teacherView").hidden = false;

    document.getElementById("keyForm").addEventListener("submit", handleCreateKey);
    document.getElementById("copyKeyBtn").addEventListener("click", copyKey);
    document.getElementById("checkKeyBtn").addEventListener("click", checkKey);
    document.getElementById("sendTestBtn").addEventListener("click", sendTestSession);

    document.getElementById("keyRows").addEventListener("click", (event) => {
      const button = event.target.closest("button[data-revoke]");
      if (button) handleRevokeKey(Number(button.dataset.revoke));
    });

    loadKeys();
  } else {
    document.getElementById("studentView").hidden = false;
    loadActivity();
  }
}

init();