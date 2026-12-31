const RATING_WORDS = ["", "Very poor", "Poor", "Okay", "Good", "Excellent"];
const CATEGORY_NAMES = { idea: "Idea", bug: "Bug", general: "General" };

const starRow = document.getElementById("starRow");
const ratingText = document.getElementById("ratingText");
const messageBox = document.getElementById("message");
const charCount = document.getElementById("charCount");
const feedbackForm = document.getElementById("feedbackForm");
const submitBtn = document.getElementById("submitBtn");
const historyList = document.getElementById("historyList");
const historyCount = document.getElementById("historyCount");

let rating = 0;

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
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function starsText(count) {
  return "★".repeat(count) + "☆".repeat(5 - count);
}

function renderStars() {
  starRow.innerHTML = "";

  for (let value = 1; value <= 5; value++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `star-btn ${value <= rating ? "on" : ""}`;
    btn.setAttribute("aria-label", `${value} star${value > 1 ? "s" : ""}`);
    btn.innerHTML = `<i class="bi ${value <= rating ? "bi-star-fill" : "bi-star"}"></i>`;
    btn.addEventListener("click", () => {
      rating = value;
      renderStars();
    });
    starRow.appendChild(btn);
  }

  ratingText.textContent = rating ? RATING_WORDS[rating] : "Tap a star to rate";
}

function updateCount() {
  charCount.textContent = `${messageBox.value.length} / 1000`;
}

function selectedCategory() {
  return document.querySelector("input[name='category']:checked").value;
}

function resetForm() {
  rating = 0;
  messageBox.value = "";
  document.querySelector("input[name='category'][value='general']").checked = true;
  renderStars();
  updateCount();
}

async function loadHistory() {
  try {
    const data = await apiRequest("/api/feedback/me");

    historyCount.textContent = data.total ? `${data.total} sent` : "";

    if (!data.items.length) {
      historyList.innerHTML = `<p class="text-muted small mb-0">You have not sent any feedback yet.</p>`;
      return;
    }

    historyList.innerHTML = data.items
      .map((item) => `
        <div class="history-item">
          <div class="history-meta">
            <span class="mini-stars">${starsText(item.rating)}</span>
            <span class="cat-badge">${CATEGORY_NAMES[item.category] || item.category}</span>
          </div>
          <p class="history-msg">${escapeHtml(item.message)}</p>
          <div class="history-date">${formatDate(item.created_at)}</div>
        </div>`)
      .join("");
  } catch (error) {
    historyList.innerHTML = `<p class="text-muted small mb-0">Could not load your feedback.</p>`;
  }
}

feedbackForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideAlert();

  const message = messageBox.value.trim();

  if (!rating) {
    showAlert("Please pick a star rating first.", "warning");
    return;
  }
  if (message.length < 5) {
    showAlert("Please write at least 5 characters so we can understand your feedback.", "warning");
    return;
  }

  setLoading(submitBtn, true, "Send feedback");

  try {
    await apiRequest("/api/feedback", {
      method: "POST",
      body: JSON.stringify({
        category: selectedCategory(),
        rating: rating,
        message: message,
      }),
    });

    showAlert("Thank you! Your feedback has been sent.", "success");
    resetForm();
    loadHistory();
  } catch (error) {
    showAlert(error.message);
  } finally {
    setLoading(submitBtn, false, "Send feedback");
    submitBtn.innerHTML = `<i class="bi bi-send me-1"></i> Send feedback`;
  }
});

messageBox.addEventListener("input", updateCount);
document.getElementById("logoutBtn").addEventListener("click", logout);

if (!getToken() || !getUser()) {
  window.location.href = "index.html";
} else {
  renderStars();
  updateCount();
  loadHistory();
}