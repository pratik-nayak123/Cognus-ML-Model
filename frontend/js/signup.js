redirectIfLoggedIn();

const signupForm = document.getElementById("signupForm");
const submitBtn = document.getElementById("submitBtn");

signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideAlert();

  if (!signupForm.checkValidity()) {
    showAlert("Please fill in every field. Password needs at least 6 characters.", "warning");
    return;
  }

  const role = document.querySelector("input[name='role']:checked").value;

  const body = {
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim(),
    password: document.getElementById("password").value,
    role: role,
  };

  setLoading(submitBtn, true, "Create account");

  try {
    const data = await apiRequest("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify(body),
    });
    saveSession(data);
    window.location.href = "dashboard.html";
  } catch (error) {
    showAlert(error.message, "danger");
    setLoading(submitBtn, false, "Create account");
  }
});