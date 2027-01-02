// Local backend for development. Online backend for the live site.
const LOCAL_API = "http://127.0.0.1:8000";
const LIVE_API = "https://cognus-api.onrender.com"; // change to your Render address

const API_URL =
  location.hostname === "localhost" || location.hostname === "127.0.0.1"
    ? LOCAL_API
    : LIVE_API;

function getToken() {
  return localStorage.getItem("cognus_token");
}

function getUser() {
  try {
    const raw = localStorage.getItem("cognus_user");
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

function saveSession(data) {
  localStorage.setItem("cognus_token", data.access_token);
  localStorage.setItem("cognus_user", JSON.stringify(data.user));
}

function clearSession() {
  localStorage.removeItem("cognus_token");
  localStorage.removeItem("cognus_user");
}

function logout() {
  clearSession();
  window.location.href = "index.html";
}

function redirectIfLoggedIn() {
  if (getToken() && getUser()) {
    window.location.href = "dashboard.html";
  }
}

function showAlert(text, type = "danger") {
  const box = document.getElementById("alertBox");
  if (!box) return;
  box.className = `alert alert-box alert-${type}`;
  box.textContent = text;
}

function hideAlert() {
  const box = document.getElementById("alertBox");
  if (box) box.className = "alert alert-box d-none";
}

function setLoading(button, isLoading, label) {
  button.disabled = isLoading;
  button.textContent = isLoading ? "Please wait..." : label;
}

function setupPasswordToggles() {
  document.querySelectorAll("[data-toggle='password']").forEach((button) => {
    button.addEventListener("click", () => {
      const input = button.parentElement.querySelector("input");
      const showing = input.type === "text";
      input.type = showing ? "password" : "text";
      button.textContent = showing ? "Show" : "Hide";
      button.setAttribute("aria-label", showing ? "Show password" : "Hide password");
    });
  });
}

// ---------- Sidebar: written once here, used by every page ----------

const MENU_ITEMS = [
  { href: "dashboard.html", icon: "bi-grid-1x2", label: "Dashboard" },
  { href: "study.html", icon: "bi-stopwatch", label: "Study session" },
  { href: "learning-check.html", icon: "bi-activity", label: "Learning check" },
  { href: "progress.html", icon: "bi-graph-up", label: "Progress" },
  { href: "feedback.html", icon: "bi-chat-dots", label: "Feedback" },
  { href: "lms.html", icon: "bi-plug", label: "LMS API" },
];

const TEACHER_MENU = [
  { href: "teacher.html", icon: "bi-people", label: "Teacher view" },
];

function renderSidebar() {
  const aside = document.getElementById("sidebar");
  if (!aside) return;

  const user = getUser();
  const isTeacher = !!user && user.role === "teacher";
  const current = window.location.pathname.split("/").pop() || "dashboard.html";

  const menuLink = (item) => `
    <a href="${item.href}" class="nav-item-app${item.href === current ? " active" : ""}">
      <i class="bi ${item.icon}"></i>${item.label}
    </a>`;

  const teacherSection = isTeacher
    ? `<div class="nav-label">Teacher</div>${TEACHER_MENU.map(menuLink).join("")}`
    : "";

  aside.innerHTML = `
    <div class="sidebar-brand">
      <span class="brand-mark">C</span>
      <span>Cognus</span>
    </div>

    <div class="nav-label">Menu</div>
    ${MENU_ITEMS.map(menuLink).join("")}

    ${teacherSection}

    <div class="sidebar-foot">Study smarter and avoid overload.</div>`;
}

// ---------- Requests to the backend ----------

async function apiRequest(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch (error) {
    throw new Error("Cannot reach the server. Please make sure the backend is running.");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detail = data.detail;
    let message = "Something went wrong. Please try again.";
    if (typeof detail === "string") {
      message = detail;
    } else if (Array.isArray(detail) && detail.length) {
      message = "Please check the form and try again.";
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return data;
}

// ---------- Language: English, Hindi and Odia on every page ----------

const LANG_KEY = "cognus_lang";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "or", label: "ଓଡ଼ିଆ" },
];

let currentLang = "en";

const RISK_HI = { Low: "कम", Medium: "मध्यम", High: "उच्च" };
const RISK_OR = { Low: "ନିମ୍ନ", Medium: "ମଧ୍ୟମ", High: "ଉଚ୍ଚ" };

// English text on the pages -> Hindi and Odia. The key must match the English text exactly.
const STRINGS = {
  // Navigation and common buttons
  "Menu": { hi: "मेनू", or: "ମେନୁ" },
  "Teacher": { hi: "शिक्षक", or: "ଶିକ୍ଷକ" },
  "Dashboard": { hi: "डैशबोर्ड", or: "ଡ୍ୟାସବୋର୍ଡ" },
  "Study session": { hi: "अध्ययन सत्र", or: "ଅଧ୍ୟୟନ ସେସନ୍" },
  "Learning check": { hi: "सीखने की जाँच", or: "ଶିକ୍ଷା ଯାଞ୍ଚ" },
  "Progress": { hi: "प्रगति", or: "ଅଗ୍ରଗତି" },
  "Feedback": { hi: "प्रतिक्रिया", or: "ମତାମତ" },
  "Teacher view": { hi: "शिक्षक दृश्य", or: "ଶିକ୍ଷକ ଦୃଶ୍ୟ" },
  "LMS API": { hi: "LMS API", or: "LMS API" },
  "Study smarter and avoid overload.": { hi: "बेहतर पढ़ें, अधिक बोझ से बचें।", or: "ଭଲ ଭାବେ ପଢ଼ନ୍ତୁ, ଅତ୍ୟଧିକ ଚାପରୁ ଦୂରେଇ ରୁହନ୍ତୁ।" },
  "Log out": { hi: "लॉग आउट", or: "ଲଗ୍ ଆଉଟ୍" },
  "Log in": { hi: "लॉग इन करें", or: "ଲଗ୍ ଇନ୍ କରନ୍ତୁ" },
  "Sign up": { hi: "साइन अप करें", or: "ସାଇନ୍ ଅପ୍ କରନ୍ତୁ" },
  "Create account": { hi: "खाता बनाएँ", or: "ଖାତା ତିଆରି କରନ୍ତୁ" },
  "Create a free account": { hi: "मुफ़्त खाता बनाएँ", or: "ମାଗଣା ଖାତା ତିଆରି କରନ୍ତୁ" },
  "Please wait...": { hi: "कृपया प्रतीक्षा करें...", or: "ଦୟାକରି ଅପେକ୍ଷା କରନ୍ତୁ..." },
  "Loading...": { hi: "लोड हो रहा है...", or: "ଲୋଡ୍ ହେଉଛି..." },
  "Show": { hi: "दिखाएँ", or: "ଦେଖାନ୍ତୁ" },
  "Hide": { hi: "छिपाएँ", or: "ଲୁଚାନ୍ତୁ" },
  "Go to dashboard": { hi: "डैशबोर्ड पर जाएँ", or: "ଡ୍ୟାସବୋର୍ଡକୁ ଯାଆନ୍ତୁ" },
  "Copy": { hi: "कॉपी करें", or: "କପି କରନ୍ତୁ" },
  "Copied": { hi: "कॉपी हो गया", or: "କପି ହୋଇଛି" },
  "Revoke": { hi: "रद्द करें", or: "ରଦ୍ଦ କରନ୍ତୁ" },
  "Revoked": { hi: "रद्द", or: "ରଦ୍ଦ" },
  "Active": { hi: "सक्रिय", or: "ସକ୍ରିୟ" },
  "Never": { hi: "कभी नहीं", or: "କେବେ ନୁହେଁ" },
  "Open": { hi: "खुला", or: "ଖୋଲା" },
  "Reviewed": { hi: "समीक्षित", or: "ସମୀକ୍ଷିତ" },
  "View": { hi: "देखें", or: "ଦେଖନ୍ତୁ" },
  "Mark reviewed": { hi: "समीक्षित चिह्नित करें", or: "ସମୀକ୍ଷିତ ଚିହ୍ନଟ କରନ୍ତୁ" },

  // Login and sign up
  "Welcome back": { hi: "फिर से स्वागत है", or: "ପୁନର୍ବାର ସ୍ୱାଗତ" },
  "Log in to continue to your dashboard.": { hi: "अपने डैशबोर्ड पर जाने के लिए लॉग इन करें।", or: "ଆପଣଙ୍କ ଡ୍ୟାସବୋର୍ଡକୁ ଯିବା ପାଇଁ ଲଗ୍ ଇନ୍ କରନ୍ତୁ।" },
  "Email address": { hi: "ईमेल पता", or: "ଇମେଲ୍ ଠିକଣା" },
  "Password": { hi: "पासवर्ड", or: "ପାସୱାର୍ଡ" },
  "Enter your password": { hi: "अपना पासवर्ड लिखें", or: "ଆପଣଙ୍କ ପାସୱାର୍ଡ ଲେଖନ୍ତୁ" },
  "New to Cognus?": { hi: "Cognus में नए हैं?", or: "Cognus କୁ ନୂଆ କି?" },
  "Already have an account?": { hi: "पहले से खाता है?", or: "ପୂର୍ବରୁ ଖାତା ଅଛି କି?" },
  "Get started": { hi: "शुरू करें", or: "ଆରମ୍ଭ କରନ୍ତୁ" },
  "It only takes a minute.": { hi: "इसमें बस एक मिनट लगता है।", or: "ଏଥିପାଇଁ କେବଳ ଏକ ମିନିଟ୍ ଲାଗେ।" },
  "Full name": { hi: "पूरा नाम", or: "ପୂରା ନାମ" },
  "Your full name": { hi: "आपका पूरा नाम", or: "ଆପଣଙ୍କ ପୂରା ନାମ" },
  "At least 6 characters": { hi: "कम से कम 6 अक्षर", or: "ଅତିକମରେ ୬ ଅକ୍ଷର" },
  "I am a": { hi: "मैं हूँ", or: "ମୁଁ ଜଣେ" },
  "Student": { hi: "छात्र", or: "ଛାତ୍ର" },
  "Study smarter": { hi: "बेहतर पढ़ाई", or: "ଭଲ ପଢ଼ାଶୁଣା" },
  "Monitor your class": { hi: "अपनी कक्षा पर नज़र रखें", or: "ଆପଣଙ୍କ ଶ୍ରେଣୀ ଉପରେ ନଜର ରଖନ୍ତୁ" },
  "Create your account": { hi: "अपना खाता बनाएँ", or: "ଆପଣଙ୍କ ଖାତା ତିଆରି କରନ୍ତୁ" },
  "Fill in the details below to get started.": { hi: "शुरू करने के लिए नीचे दी गई जानकारी भरें।", or: "ଆରମ୍ଭ କରିବା ପାଇଁ ତଳେ ଥିବା ବିବରଣୀ ଭରନ୍ତୁ।" },
  "Learn smarter.": { hi: "बेहतर सीखें।", or: "ଭଲ ଭାବେ ଶିଖନ୍ତୁ।" },
  "Never get overloaded.": { hi: "कभी अधिक बोझ न लें।", or: "କେବେ ଅତ୍ୟଧିକ ଚାପ ନେଇ ନ ଥାଆନ୍ତୁ।" },
  "Cognus watches how you study, spots information overload early, and helps you choose what to learn next.": {
    hi: "Cognus देखता है कि आप कैसे पढ़ते हैं, जानकारी के बोझ को जल्दी पहचानता है, और आगे क्या सीखें यह चुनने में मदद करता है।",
    or: "Cognus ଆପଣ କିପରି ପଢ଼ନ୍ତି ଦେଖେ, ସୂଚନାର ଅତ୍ୟଧିକ ଚାପ ଶୀଘ୍ର ଚିହ୍ନଟ କରେ, ଏବଂ ପରବର୍ତ୍ତୀ କ'ଣ ଶିଖିବେ ବାଛିବାରେ ସାହାଯ୍ୟ କରେ।",
  },
  "Know your risk level": { hi: "अपना जोखिम स्तर जानें", or: "ଆପଣଙ୍କ ଝୁମ୍ବା ସ୍ତର ଜାଣନ୍ତୁ" },
  "Low, medium or high overload, updated as you study.": { hi: "कम, मध्यम या अधिक बोझ, पढ़ाई के साथ अपडेट होता है।", or: "ନିମ୍ନ, ମଧ୍ୟମ ବା ଅତ୍ୟଧିକ ଚାପ, ପଢ଼ାଶୁଣା ସହ ଅପଡେଟ୍ ହୁଏ।" },
  "Break down long material": { hi: "लंबी सामग्री को तोड़ें", or: "ଲମ୍ବା ସାମଗ୍ରୀକୁ ଭାଙ୍ଗନ୍ତୁ" },
  "Turn long notes into short, focused sections.": { hi: "लंबे नोट्स को छोटे, केंद्रित भागों में बदलें।", or: "ଲମ୍ବା ନୋଟ୍କୁ ଛୋଟ, କେନ୍ଦ୍ରିତ ବିଭାଗରେ ବଦଳାନ୍ତୁ।" },
  "Learn what matters next": { hi: "आगे क्या ज़रूरी है, सीखें", or: "ପରବର୍ତ୍ତୀ ଜରୁରୀ କଥା ଶିଖନ୍ତୁ" },
  "Personal suggestions and resources for every topic.": { hi: "हर विषय के लिए व्यक्तिगत सुझाव और संसाधन।", or: "ପ୍ରତ୍ୟେକ ବିଷୟ ପାଇଁ ବ୍ୟକ୍ତିଗତ ପରାମର୍ଶ ଓ ସମ୍ବଳ।" },
  "Start studying": { hi: "पढ़ाई शुरू करें", or: "ପଢ଼ିବା ଆରମ୍ଭ କରନ୍ତୁ" },
  "without the overwhelm.": { hi: "बिना घबराए।", or: "ଚିନ୍ତା ବିନା।" },
  "Create your free account in under a minute. Students get personal learning support, and teachers see how their class is doing.": {
    hi: "एक मिनट से कम में मुफ़्त खाता बनाएँ। छात्रों को व्यक्तिगत सहायता मिलती है, और शिक्षक देखते हैं उनकी कक्षा कैसी चल रही है।",
    or: "ଏକ ମିନିଟ୍ରୁ କମ୍ରେ ମାଗଣା ଖାତା ତିଆରି କରନ୍ତୁ। ଛାତ୍ରମାନେ ବ୍ୟକ୍ତିଗତ ସହାୟତା ପାଆନ୍ତି, ଏବଂ ଶିକ୍ଷକମାନେ ସେମାନଙ୍କ ଶ୍ରେଣୀର ସ୍ଥିତି ଦେଖନ୍ତି।",
  },
  "Free to start": { hi: "मुफ़्त शुरुआत", or: "ମାଗଣା ଆରମ୍ଭ" },
  "No card needed. Just your name and email.": { hi: "कार्ड की ज़रूरत नहीं। बस नाम और ईमेल।", or: "କାର୍ଡ ଦରକାର ନାହିଁ। କେବଳ ନାମ ଓ ଇମେଲ୍।" },
  "Private by design": { hi: "डिज़ाइन से निजी", or: "ଡିଜାଇନ୍ ଦ୍ୱାରା ବ୍ୟକ୍ତିଗତ" },
  "Your study data stays linked only to your account.": { hi: "आपका अध्ययन डेटा केवल आपके खाते से जुड़ा रहता है।", or: "ଆପଣଙ୍କ ଅଧ୍ୟୟନ ତଥ୍ୟ କେବଳ ଆପଣଙ୍କ ଖାତା ସହ ଯୋଡ଼ା ରହେ।" },
  "Wrong email or password.": { hi: "गलत ईमेल या पासवर्ड।", or: "ଭୁଲ୍ ଇମେଲ୍ କିମ୍ବା ପାସୱାର୍ଡ।" },
  "This email is already registered. Try logging in.": { hi: "यह ईमेल पहले से पंजीकृत है। लॉग इन करके देखें।", or: "ଏହି ଇମେଲ୍ ପୂର୍ବରୁ ପଞ୍ଜୀକୃତ। ଲଗ୍ ଇନ୍ କରି ଦେଖନ୍ତୁ।" },
  "Cannot reach the server. Please make sure the backend is running.": {
    hi: "सर्वर तक नहीं पहुँच सके। कृपया जाँचें कि बैकएंड चल रहा है।",
    or: "ସର୍ଭର ସହ ସଂଯୋଗ ହୋଇପାରିଲା ନାହିଁ। ବ୍ୟାକଏଣ୍ଡ ଚାଲୁ ଅଛି କି ନାହିଁ ଯାଞ୍ଚ କରନ୍ତୁ।",
  },
  "Please check the form and try again.": { hi: "फ़ॉर्म जाँचकर फिर से प्रयास करें।", or: "ଫର୍ମ ଯାଞ୍ଚ କରି ପୁନଃ ଚେଷ୍ଟା କରନ୍ତୁ।" },
  "Something went wrong. Please try again.": { hi: "कुछ गड़बड़ हो गई। कृपया फिर से प्रयास करें।", or: "କିଛି ଭୁଲ୍ ହୋଇଛି। ଦୟାକରି ପୁନଃ ଚେଷ୍ଟା କରନ୍ତୁ।" },
  "Please enter a valid email and password.": { hi: "कृपया सही ईमेल और पासवर्ड लिखें।", or: "ଦୟାକରି ସଠିକ୍ ଇମେଲ୍ ଓ ପାସୱାର୍ଡ ଲେଖନ୍ତୁ।" },
  "Please fill in every field. Password needs at least 6 characters.": {
    hi: "कृपया हर खाना भरें। पासवर्ड कम से कम 6 अक्षर का होना चाहिए।",
    or: "ଦୟାକରି ସମସ୍ତ ଘର ଭରନ୍ତୁ। ପାସୱାର୍ଡ ଅତିକମରେ ୬ ଅକ୍ଷରର ହେବା ଜରୁରୀ।",
  },

  // Dashboard
  "Welcome": { hi: "स्वागत है", or: "ସ୍ୱାଗତ" },
  "Here is your learning space. Pick up where you left off.": { hi: "यह आपका सीखने का स्थान है। जहाँ छोड़ा था, वहीं से शुरू करें।", or: "ଏହା ଆପଣଙ୍କ ଶିକ୍ଷା ସ୍ଥାନ। ଯେଉଁଠୁ ଛାଡ଼ିଥିଲେ ସେଠାରୁ ଆରମ୍ଭ କରନ୍ତୁ।" },
  "Start a study session": { hi: "अध्ययन सत्र शुरू करें", or: "ଅଧ୍ୟୟନ ସେସନ୍ ଆରମ୍ଭ କରନ୍ତୁ" },
  "Overload risk": { hi: "अधिक बोझ का जोखिम", or: "ଅତ୍ୟଧିକ ଚାପ ଝୁମ୍ବା" },
  "Not checked": { hi: "जाँचा नहीं गया", or: "ଯାଞ୍ଚ ହୋଇନି" },
  "Run a learning check to see your risk.": { hi: "अपना जोखिम देखने के लिए सीखने की जाँच करें।", or: "ଆପଣଙ୍କ ଝୁମ୍ବା ଦେଖିବାକୁ ଶିକ୍ଷା ଯାଞ୍ଚ କରନ୍ତୁ।" },
  "Study sessions": { hi: "अध्ययन सत्र", or: "ଅଧ୍ୟୟନ ସେସନ୍" },
  "Minutes studied": { hi: "पढ़े गए मिनट", or: "ପଢ଼ାଯାଇଥିବା ମିନିଟ୍" },
  "Average difficulty": { hi: "औसत कठिनाई", or: "ହାରାହାରି କଷ୍ଟ" },
  "Quick actions": { hi: "त्वरित कार्य", or: "ଶୀଘ୍ର କାର୍ଯ୍ୟ" },
  "Recent sessions": { hi: "हाल के सत्र", or: "ସାମ୍ପ୍ରତିକ ସେସନ୍" },
  "View progress": { hi: "प्रगति देखें", or: "ଅଗ୍ରଗତି ଦେଖନ୍ତୁ" },
  "Track focus, breaks and how hard it felt.": { hi: "एकाग्रता, विश्राम और कठिनाई का ट्रैक रखें।", or: "ଏକାଗ୍ରତା, ବିରତି ଓ କଷ୍ଟର ଟ୍ରାକ୍ ରଖନ୍ତୁ।" },
  "See your overload risk and next steps.": { hi: "अपना अधिक बोझ जोखिम और अगले कदम देखें।", or: "ଆପଣଙ୍କ ଅତ୍ୟଧିକ ଚାପ ଝୁମ୍ବା ଓ ପରବର୍ତ୍ତୀ ପଦକ୍ଷେପ ଦେଖନ୍ତୁ।" },
  "Charts of your minutes, difficulty and topics.": { hi: "आपके मिनट, कठिनाई और विषयों के चार्ट।", or: "ଆପଣଙ୍କ ମିନିଟ୍, କଷ୍ଟ ଓ ବିଷୟର ଚାର୍ଟ।" },
  "Tell us what works and what could be better.": { hi: "हमें बताएँ क्या अच्छा है और क्या बेहतर हो सकता है।", or: "ଆମକୁ କହନ୍ତୁ କ'ଣ ଭଲ ଅଛି ଓ କ'ଣ ଆହୁରି ଭଲ ହୋଇପାରେ।" },
  "How your college platform connects to Cognus.": { hi: "आपका कॉलेज प्लेटफ़ॉर्म Cognus से कैसे जुड़ता है।", or: "ଆପଣଙ୍କ କଲେଜ ପ୍ଲାଟଫର୍ମ Cognus ସହ କିପରି ଯୋଡ଼ା ହୁଏ।" },
  "See every student's activity and alerts.": { hi: "हर छात्र की गतिविधि और अलर्ट देखें।", or: "ପ୍ରତ୍ୟେକ ଛାତ୍ରଙ୍କ କାର୍ଯ୍ୟକଳାପ ଓ ଆଲର୍ଟ ଦେଖନ୍ତୁ।" },
  "No sessions yet. Start one to see it here.": { hi: "अभी कोई सत्र नहीं। एक शुरू करें और यहाँ देखें।", or: "ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ସେସନ୍ ନାହିଁ। ଗୋଟିଏ ଆରମ୍ଭ କରନ୍ତୁ ଓ ଏଠାରେ ଦେଖନ୍ତୁ।" },

  // Study session
  "Track your focus and breaks, then rate how hard it felt.": { hi: "एकाग्रता और विश्राम का ट्रैक रखें, फिर बताएँ कठिनाई कैसी थी।", or: "ଏକାଗ୍ରତା ଓ ବିରତିର ଟ୍ରାକ୍ ରଖନ୍ତୁ, ତା'ପରେ କଷ୍ଟ କେମିତି ଥିଲା କହନ୍ତୁ।" },
  "Not started": { hi: "शुरू नहीं हुआ", or: "ଆରମ୍ଭ ହୋଇନି" },
  "What are you studying?": { hi: "आप क्या पढ़ रहे हैं?", or: "ଆପଣ କ'ଣ ପଢ଼ୁଛନ୍ତି?" },
  "e.g. Python loops": { hi: "उदा. Python लूप", or: "ଉଦା. Python ଲୁପ୍" },
  "Active study time": { hi: "सक्रिय अध्ययन समय", or: "ସକ୍ରିୟ ଅଧ୍ୟୟନ ସମୟ" },
  "Start": { hi: "शुरू करें", or: "ଆରମ୍ଭ" },
  "Pause": { hi: "रोकें", or: "ବିରାମ" },
  "End session": { hi: "सत्र समाप्त करें", or: "ସେସନ୍ ଶେଷ କରନ୍ତୁ" },
  "Idle time": { hi: "निष्क्रिय समय", or: "ନିଷ୍କ୍ରିୟ ସମୟ" },
  "Tab switches": { hi: "टैब बदलना", or: "ଟ୍ୟାବ୍ ବଦଳ" },
  "How hard was it?": { hi: "यह कितना कठिन था?", or: "ଏହା କେତେ କଷ୍ଟକର ଥିଲା?" },
  "Rate it before you end the session.": { hi: "सत्र समाप्त करने से पहले रेटिंग दें।", or: "ସେସନ୍ ଶେଷ କରିବା ପୂର୍ବରୁ ମୂଲ୍ୟାଙ୍କନ କରନ୍ତୁ।" },
  "Session saved": { hi: "सत्र सहेजा गया", or: "ସେସନ୍ ସେଭ୍ ହେଲା" },
  "Your session has been saved.": { hi: "आपका सत्र सहेज लिया गया है।", or: "ଆପଣଙ୍କ ସେସନ୍ ସେଭ୍ ହୋଇଛି।" },
  "Idle": { hi: "निष्क्रिय", or: "ନିଷ୍କ୍ରିୟ" },
  "Difficulty": { hi: "कठिनाई", or: "କଷ୍ଟ" },
  "Focused": { hi: "एकाग्र", or: "ଏକାଗ୍ର" },
  "Paused": { hi: "रुका हुआ", or: "ବିରତ" },
  "Resume": { hi: "फिर शुरू करें", or: "ପୁନଃ ଆରମ୍ଭ କରନ୍ତୁ" },
  "Enter what you are studying before you start.": { hi: "शुरू करने से पहले लिखें आप क्या पढ़ रहे हैं।", or: "ଆରମ୍ଭ କରିବା ପୂର୍ବରୁ ଆପଣ କ'ଣ ପଢ଼ୁଛନ୍ତି ଲେଖନ୍ତୁ।" },
  "Pick how hard it felt (1 to 5) before you end the session.": { hi: "सत्र समाप्त करने से पहले कठिनाई चुनें (1 से 5)।", or: "ସେସନ୍ ଶେଷ କରିବା ପୂର୍ବରୁ କଷ୍ଟ ବାଛନ୍ତୁ (୧ ରୁ ୫)।" },
  "Start a session first.": { hi: "पहले सत्र शुरू करें।", or: "ପ୍ରଥମେ ସେସନ୍ ଆରମ୍ଭ କରନ୍ତୁ।" },
  "Enter the topic you studied.": { hi: "जो विषय पढ़ा, वह लिखें।", or: "ଆପଣ ପଢ଼ିଥିବା ବିଷୟ ଲେଖନ୍ତୁ।" },
  "Very easy": { hi: "बहुत आसान", or: "ବହୁତ ସହଜ" },
  "Easy": { hi: "आसान", or: "ସହଜ" },
  "Okay": { hi: "ठीक है", or: "ଠିକ୍ ଅଛି" },
  "Hard": { hi: "कठिन", or: "କଠିନ" },
  "Very hard": { hi: "बहुत कठिन", or: "ଅତି କଠିନ" },

  // Learning check
  "How is your learning load?": { hi: "आपके सीखने का बोझ कैसा है?", or: "ଆପଣଙ୍କ ଶିକ୍ଷା ଭାର କେମିତି ଅଛି?" },
  "Answer a few quick questions and paste what you are studying. Cognus will check your overload risk and suggest what to do next.": {
    hi: "कुछ सवालों के जवाब दें और जो पढ़ रहे हैं वह चिपकाएँ। Cognus आपके अधिक बोझ के जोखिम की जाँच करेगा और अगले कदम सुझाएगा।",
    or: "କିଛି ପ୍ରଶ୍ନର ଉତ୍ତର ଦିଅନ୍ତୁ ଓ ଆପଣ ଯାହା ପଢ଼ୁଛନ୍ତି ପେଷ୍ଟ କରନ୍ତୁ। Cognus ଆପଣଙ୍କ ଅତ୍ୟଧିକ ଚାପ ଝୁମ୍ବା ଯାଞ୍ଚ କରି ପରବର୍ତ୍ତୀ ପଦକ୍ଷେପ ପରାମର୍ଶ ଦେବ।",
  },
  "Your day so far": { hi: "आज अब तक का आपका दिन", or: "ଆଜି ପର୍ଯ୍ୟନ୍ତ ଆପଣଙ୍କ ଦିନ" },
  "Hours studied today": { hi: "आज पढ़े गए घंटे", or: "ଆଜି ପଢ଼ିଥିବା ଘଣ୍ଟା" },
  "Learning materials open": { hi: "खुली अध्ययन सामग्री", or: "ଖୋଲା ଶିକ୍ଷା ସାମଗ୍ରୀ" },
  "Pending tasks": { hi: "लंबित कार्य", or: "ବାକି କାମ" },
  "How hard the material feels": { hi: "सामग्री कितनी कठिन लगती है", or: "ସାମଗ୍ରୀ କେତେ କଷ୍ଟକର ଲାଗେ" },
  "Mental effort needed": { hi: "मानसिक प्रयास की ज़रूरत", or: "ମାନସିକ ପରିଶ୍ରମ ଆବଶ୍ୟକ" },
  "Stress level today": { hi: "आज का तनाव स्तर", or: "ଆଜିର ଚାପ ସ୍ତର" },
  "Difficulty deciding what to do first": { hi: "पहले क्या करें, यह तय करने में कठिनाई", or: "ପ୍ରଥମେ କ'ଣ କରିବେ ସ୍ଥିର କରିବାରେ କଷ୍ଟ" },
  "Topics (separate with commas)": { hi: "विषय (कॉमा से अलग करें)", or: "ବିଷୟ (କମା ଦ୍ୱାରା ଅଲଗା କରନ୍ତୁ)" },
  "e.g. Python loops, SQL joins": { hi: "उदा. Python लूप, SQL जॉइन", or: "ଉଦା. Python ଲୁପ୍, SQL ଜଏନ୍" },
  "Study material (optional)": { hi: "अध्ययन सामग्री (वैकल्पिक)", or: "ଅଧ୍ୟୟନ ସାମଗ୍ରୀ (ଐଚ୍ଛିକ)" },
  "Paste your notes here. Leave a blank line between paragraphs to split them into sections.": {
    hi: "अपने नोट्स यहाँ चिपकाएँ। अनुच्छेदों के बीच एक खाली पंक्ति छोड़ें ताकि वे अलग भागों में बँटें।",
    or: "ଆପଣଙ୍କ ନୋଟ୍ ଏଠାରେ ପେଷ୍ଟ କରନ୍ତୁ। ଅନୁଚ୍ଛେଦ ମଧ୍ୟରେ ଗୋଟିଏ ଖାଲି ଧାଡ଼ି ଛାଡ଼ନ୍ତୁ, ଯାହାଫଳରେ ସେଗୁଡ଼ିକ ଅଲଗା ବିଭାଗ ହୁଏ।",
  },
  "Check my learning load": { hi: "मेरा सीखने का बोझ जाँचें", or: "ମୋ ଶିକ୍ଷା ଭାର ଯାଞ୍ଚ କରନ୍ତୁ" },
  "Your result": { hi: "आपका परिणाम", or: "ଆପଣଙ୍କ ଫଳାଫଳ" },
  "Next steps": { hi: "अगले कदम", or: "ପରବର୍ତ୍ତୀ ପଦକ୍ଷେପ" },
  "Recommendations": { hi: "सिफ़ारिशें", or: "ପରାମର୍ଶ" },
  "Study sections": { hi: "अध्ययन खंड", or: "ଅଧ୍ୟୟନ ବିଭାଗ" },
  "Learn these next": { hi: "इन्हें आगे सीखें", or: "ଏଗୁଡ଼ିକ ପରେ ଶିଖନ୍ତୁ" },
  "Chance of overload based on your answers.": { hi: "आपके उत्तरों के आधार पर अधिक बोझ की संभावना।", or: "ଆପଣଙ୍କ ଉତ୍ତର ଆଧାରରେ ଅତ୍ୟଧିକ ଚାପ ସମ୍ଭାବନା।" },
  "Recent checks": { hi: "हाल की जाँच", or: "ସାମ୍ପ୍ରତିକ ଯାଞ୍ଚ" },
  "Your checks will appear here.": { hi: "आपकी जाँच यहाँ दिखेगी।", or: "ଆପଣଙ୍କ ଯାଞ୍ଚ ଏଠାରେ ଦେଖାଯିବ।" },
  "Add at least one topic or paste some study material.": { hi: "कम से कम एक विषय लिखें या कुछ अध्ययन सामग्री चिपकाएँ।", or: "ଅତିକମରେ ଗୋଟିଏ ବିଷୟ ଲେଖନ୍ତୁ କିମ୍ବା କିଛି ଅଧ୍ୟୟନ ସାମଗ୍ରୀ ପେଷ୍ଟ କରନ୍ତୁ।" },

  // Progress
  "Your progress": { hi: "आपकी प्रगति", or: "ଆପଣଙ୍କ ଅଗ୍ରଗତି" },
  "7 days": { hi: "7 दिन", or: "୭ ଦିନ" },
  "14 days": { hi: "14 दिन", or: "୧୪ ଦିନ" },
  "30 days": { hi: "30 दिन", or: "୩୦ ଦିନ" },
  "Sessions": { hi: "सत्र", or: "ସେସନ୍" },
  "Idle share": { hi: "निष्क्रिय हिस्सा", or: "ନିଷ୍କ୍ରିୟ ଅଂଶ" },
  "Minutes per day": { hi: "प्रति दिन मिनट", or: "ଦିନକୁ ମିନିଟ୍" },
  "How hard each day felt": { hi: "हर दिन कितना कठिन लगा", or: "ପ୍ରତିଦିନ କେତେ କଷ୍ଟ ଲାଗିଲା" },
  "Time by topic": { hi: "विषय अनुसार समय", or: "ବିଷୟ ଅନୁସାରେ ସମୟ" },
  "Topics that felt hard": { hi: "कठिन लगे विषय", or: "କଷ୍ଟକର ଲାଗିଥିବା ବିଷୟ" },
  "Topics you rated 4 or 5 on average.": { hi: "जिन विषयों को औसतन 4 या 5 रेटिंग मिली।", or: "ଯେଉଁ ବିଷୟକୁ ହାରାହାରି ୪ କିମ୍ବା ୫ ମୂଲ୍ୟାଙ୍କନ ମିଳିଛି।" },
  "No study sessions yet": { hi: "अभी कोई अध्ययन सत्र नहीं", or: "ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ଅଧ୍ୟୟନ ସେସନ୍ ନାହିଁ" },
  "No study sessions yet.": { hi: "अभी कोई अध्ययन सत्र नहीं।", or: "ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ଅଧ୍ୟୟନ ସେସନ୍ ନାହିଁ।" },

  // Feedback
  "Share your feedback": { hi: "अपनी प्रतिक्रिया दें", or: "ଆପଣଙ୍କ ମତାମତ ଦିଅନ୍ତୁ" },
  "Tell us what works, what breaks, and what you wish Cognus could do.": {
    hi: "हमें बताएँ क्या काम करता है, क्या टूटता है, और Cognus से आप क्या चाहते हैं।",
    or: "ଆମକୁ କହନ୍ତୁ କ'ଣ କାମ କରେ, କ'ଣ ଭାଙ୍ଗେ, ଏବଂ Cognus ରୁ ଆପଣ କ'ଣ ଚାହାଁନ୍ତି।",
  },
  "How would you rate Cognus?": { hi: "आप Cognus को कैसे रेटिंग देंगे?", or: "ଆପଣ Cognus କୁ କେମିତି ମୂଲ୍ୟାଙ୍କନ କରିବେ?" },
  "Tap a star to rate": { hi: "रेटिंग देने के लिए स्टार चुनें", or: "ମୂଲ୍ୟାଙ୍କନ ପାଇଁ ଏକ ତାରକା ବାଛନ୍ତୁ" },
  "Very poor": { hi: "बहुत खराब", or: "ବହୁତ ଖରାପ" },
  "Poor": { hi: "खराब", or: "ଖରାପ" },
  "Good": { hi: "अच्छा", or: "ଭଲ" },
  "Excellent": { hi: "उत्कृष्ट", or: "ଉତ୍କୃଷ୍ଟ" },
  "What kind of feedback is it?": { hi: "यह किस तरह की प्रतिक्रिया है?", or: "ଏହା କେଉଁ ପ୍ରକାରର ମତାମତ?" },
  "Idea": { hi: "विचार", or: "ଧାରଣା" },
  "A new feature": { hi: "एक नई सुविधा", or: "ଏକ ନୂଆ ସୁବିଧା" },
  "Bug": { hi: "बग", or: "ବଗ୍" },
  "Something broke": { hi: "कुछ टूट गया", or: "କିଛି ଭାଙ୍ଗିଗଲା" },
  "General": { hi: "सामान्य", or: "ସାଧାରଣ" },
  "Anything else": { hi: "कुछ और", or: "ଅନ୍ୟ କିଛି" },
  "Your message": { hi: "आपका संदेश", or: "ଆପଣଙ୍କ ବାର୍ତ୍ତା" },
  "Write what you think. For bugs, tell us what you were doing when it happened.": {
    hi: "आप क्या सोचते हैं, लिखें। बग के लिए बताएँ कि तब आप क्या कर रहे थे।",
    or: "ଆପଣ କ'ଣ ଭାବନ୍ତି ଲେଖନ୍ତୁ। ବଗ୍ ପାଇଁ କହନ୍ତୁ ସେତେବେଳେ ଆପଣ କ'ଣ କରୁଥିଲେ।",
  },
  "Send feedback": { hi: "प्रतिक्रिया भेजें", or: "ମତାମତ ପଠାନ୍ତୁ" },
  "What makes feedback useful": { hi: "प्रतिक्रिया कब उपयोगी होती है", or: "ମତାମତ କେବେ ଉପଯୋଗୀ ହୁଏ" },
  "Say what you were trying to do.": { hi: "बताएँ आप क्या करने की कोशिश कर रहे थे।", or: "କହନ୍ତୁ ଆପଣ କ'ଣ କରିବାକୁ ଚେଷ୍ଟା କରୁଥିଲେ।" },
  "For bugs, describe the steps that caused it.": { hi: "बग के लिए वे चरण बताएँ जिनसे यह हुआ।", or: "ବଗ୍ ପାଇଁ ଯେଉଁ ପଦକ୍ଷେପରୁ ଏହା ହେଲା ତାହା ବର୍ଣ୍ଣନା କରନ୍ତୁ।" },
  "Short, specific ideas are easier to act on than long ones.": { hi: "छोटे और स्पष्ट विचारों पर अमल करना आसान होता है।", or: "ଛୋଟ ଓ ସ୍ପଷ୍ଟ ଧାରଣା ଉପରେ କାର୍ଯ୍ୟ କରିବା ସହଜ।" },
  "Your feedback": { hi: "आपकी प्रतिक्रिया", or: "ଆପଣଙ୍କ ମତାମତ" },
  "You have not sent any feedback yet.": { hi: "आपने अभी तक कोई प्रतिक्रिया नहीं भेजी है।", or: "ଆପଣ ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ମତାମତ ପଠାଇନାହାଁନ୍ତି।" },
  "Thank you! Your feedback has been sent.": { hi: "धन्यवाद! आपकी प्रतिक्रिया भेज दी गई है।", or: "ଧନ୍ୟବାଦ! ଆପଣଙ୍କ ମତାମତ ପଠାଯାଇଛି।" },
  "Please pick a star rating first.": { hi: "पहले स्टार रेटिंग चुनें।", or: "ପ୍ରଥମେ ଏକ ତାରକା ମୂଲ୍ୟାଙ୍କନ ବାଛନ୍ତୁ।" },
  "Please write at least 5 characters so we can understand your feedback.": {
    hi: "कृपया कम से कम 5 अक्षर लिखें ताकि हम आपकी बात समझ सकें।",
    or: "ଦୟାକରି ଅତିକମରେ ୫ ଅକ୍ଷର ଲେଖନ୍ତୁ, ଯାହାଫଳରେ ଆମେ ଆପଣଙ୍କ କଥା ବୁଝିପାରିବା।",
  },

  // Teacher view
  "Your students": { hi: "आपके छात्र", or: "ଆପଣଙ୍କ ଛାତ୍ର" },
  "See how each student is studying and review high-risk alerts. To connect a learning platform, use the LMS API page.": {
    hi: "हर छात्र कैसे पढ़ रहा है देखें और उच्च जोखिम अलर्ट की समीक्षा करें। लर्निंग प्लेटफ़ॉर्म जोड़ने के लिए LMS API पेज का उपयोग करें।",
    or: "ପ୍ରତ୍ୟେକ ଛାତ୍ର କେମିତି ପଢ଼ୁଛନ୍ତି ଦେଖନ୍ତୁ ଓ ଉଚ୍ଚ ଝୁମ୍ବା ଆଲର୍ଟ ସମୀକ୍ଷା କରନ୍ତୁ। ଲର୍ନିଂ ପ୍ଲାଟଫର୍ମ ଯୋଡ଼ିବାକୁ LMS API ପୃଷ୍ଠା ବ୍ୟବହାର କରନ୍ତୁ।",
  },
  "Teacher access only": { hi: "केवल शिक्षक पहुँच", or: "କେବଳ ଶିକ୍ଷକ ପ୍ରବେଶ" },
  "This page is for teacher accounts. Taking you back to your dashboard.": {
    hi: "यह पेज केवल शिक्षक खातों के लिए है। आपको डैशबोर्ड पर वापस ले जाया जा रहा है।",
    or: "ଏହି ପୃଷ୍ଠା କେବଳ ଶିକ୍ଷକ ଖାତା ପାଇଁ। ଆପଣଙ୍କୁ ଡ୍ୟାସବୋର୍ଡକୁ ଫେରାଯାଉଛି।",
  },
  "Students": { hi: "छात्र", or: "ଛାତ୍ର" },
  "Open alerts": { hi: "खुले अलर्ट", or: "ଖୋଲା ଆଲର୍ଟ" },
  "Finding it hard": { hi: "कठिनाई महसूस करने वाले", or: "କଷ୍ଟ ଅନୁଭବ କରୁଥିବା" },
  "High-risk alerts": { hi: "उच्च जोखिम अलर्ट", or: "ଉଚ୍ଚ ଝୁମ୍ବା ଆଲର୍ଟ" },
  "Raised when a student's learning check shows High risk.": {
    hi: "जब किसी छात्र की सीखने की जाँच में उच्च जोखिम दिखता है, तब यह अलर्ट बनता है।",
    or: "ଯେତେବେଳେ କୌଣସି ଛାତ୍ରଙ୍କ ଶିକ୍ଷା ଯାଞ୍ଚରେ ଉଚ୍ଚ ଝୁମ୍ବା ଦେଖାଯାଏ, ସେତେବେଳେ ଏହି ଆଲର୍ଟ ହୁଏ।",
  },
  "No open alerts. Students with a High risk check will appear here.": {
    hi: "कोई खुला अलर्ट नहीं। उच्च जोखिम जाँच वाले छात्र यहाँ दिखेंगे।",
    or: "କୌଣସି ଖୋଲା ଆଲର୍ଟ ନାହିଁ। ଉଚ୍ଚ ଝୁମ୍ବା ଯାଞ୍ଚ କରୁଥିବା ଛାତ୍ର ଏଠାରେ ଦେଖାଯିବେ।",
  },
  "No reviewed alerts yet.": { hi: "अभी कोई समीक्षित अलर्ट नहीं।", or: "ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ସମୀକ୍ଷିତ ଆଲର୍ଟ ନାହିଁ।" },
  "No students yet": { hi: "अभी कोई छात्र नहीं", or: "ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ଛାତ୍ର ନାହିଁ" },
  "When students create accounts, they will appear here with their study activity.": {
    hi: "जब छात्र खाते बनाएँगे, तो उनकी पढ़ाई की गतिविधि यहाँ दिखेगी।",
    or: "ଛାତ୍ରମାନେ ଖାତା ତିଆରି କଲେ, ସେମାନଙ୍କ ଅଧ୍ୟୟନ କାର୍ଯ୍ୟକଳାପ ଏଠାରେ ଦେଖାଯିବ।",
  },
  "Student activity": { hi: "छात्र गतिविधि", or: "ଛାତ୍ର କାର୍ଯ୍ୟକଳାପ" },
  "Average difficulty of 4 or more is marked as hard.": { hi: "4 या उससे अधिक औसत कठिनाई को कठिन माना जाता है।", or: "୪ କିମ୍ବା ଅଧିକ ହାରାହାରି କଷ୍ଟକୁ କଠିନ ଚିହ୍ନିତ କରାଯାଏ।" },
  "Search by name or email": { hi: "नाम या ईमेल से खोजें", or: "ନାମ କିମ୍ବା ଇମେଲ୍ ଦ୍ୱାରା ଖୋଜନ୍ତୁ" },
  "Minutes": { hi: "मिनट", or: "ମିନିଟ୍" },
  "Avg difficulty": { hi: "औसत कठिनाई", or: "ହାରାହାରି କଷ୍ଟ" },
  "Last active": { hi: "अंतिम सक्रियता", or: "ଶେଷ ସକ୍ରିୟତା" },
  "Latest risk": { hi: "नवीनतम जोखिम", or: "ନବୀନତମ ଝୁମ୍ବା" },
  "Details": { hi: "विवरण", or: "ବିବରଣୀ" },
  "No students match your search.": { hi: "आपकी खोज से कोई छात्र नहीं मिला।", or: "ଆପଣଙ୍କ ଖୋଜ ସହ କୌଣସି ଛାତ୍ର ମେଳ ଖାଉ ନାହାଁନ୍ତି।" },
  "Could not load student": { hi: "छात्र की जानकारी लोड नहीं हो सकी", or: "ଛାତ୍ର ତଥ୍ୟ ଲୋଡ୍ ହୋଇପାରିଲା ନାହିଁ" },

  // LMS API
  "Your college platform": { hi: "आपका कॉलेज प्लेटफ़ॉर्म", or: "ଆପଣଙ୍କ କଲେଜ ପ୍ଲାଟଫର୍ମ" },
  "Study activity from your college learning platform, shown here and in your dashboard and progress charts.": {
    hi: "आपके कॉलेज लर्निंग प्लेटफ़ॉर्म की पढ़ाई की गतिविधि, यहाँ, डैशबोर्ड और प्रगति चार्ट में दिखती है।",
    or: "ଆପଣଙ୍କ କଲେଜ ଲର୍ନିଂ ପ୍ଲାଟଫର୍ମର ଅଧ୍ୟୟନ କାର୍ଯ୍ୟକଳାପ, ଏଠାରେ, ଡ୍ୟାସବୋର୍ଡ ଓ ଅଗ୍ରଗତି ଚାର୍ଟରେ ଦେଖାଯାଏ।",
  },
  "Connected platforms": { hi: "जुड़े प्लेटफ़ॉर्म", or: "ସଂଯୁକ୍ତ ପ୍ଲାଟଫର୍ମ" },
  "Activity received": { hi: "प्राप्त गतिविधि", or: "ପ୍ରାପ୍ତ କାର୍ଯ୍ୟକଳାପ" },
  "Minutes from platform": { hi: "प्लेटफ़ॉर्म से मिनट", or: "ପ୍ଲାଟଫର୍ମରୁ ମିନିଟ୍" },
  "Recent activity from your platform": { hi: "आपके प्लेटफ़ॉर्म से हाल की गतिविधि", or: "ଆପଣଙ୍କ ପ୍ଲାଟଫର୍ମରୁ ସାମ୍ପ୍ରତିକ କାର୍ଯ୍ୟକଳାପ" },
  "Topics covered": { hi: "कवर किए गए विषय", or: "ଆଚ୍ଛାଦିତ ବିଷୟ" },
  "How it works": { hi: "यह कैसे काम करता है", or: "ଏହା କିପରି କାମ କରେ" },
  "Your college platform sends your study sessions to Cognus automatically. Nothing to do on your side. If something is missing, ask your teacher to check the connection.": {
    hi: "आपका कॉलेज प्लेटफ़ॉर्म आपके अध्ययन सत्र अपने आप Cognus को भेजता है। आपको कुछ नहीं करना। कुछ छूटे तो शिक्षक से कनेक्शन जाँचने को कहें।",
    or: "ଆପଣଙ୍କ କଲେଜ ପ୍ଲାଟଫର୍ମ ଆପଣଙ୍କ ଅଧ୍ୟୟନ ସେସନ୍ ସ୍ୱୟଂଚାଳିତ ଭାବେ Cognus କୁ ପଠାଏ। ଆପଣଙ୍କୁ କିଛି କରିବାକୁ ନାହିଁ। କିଛି ବାଦ୍ ପଡ଼ିଲେ ସଂଯୋଗ ଯାଞ୍ଚ କରିବାକୁ ଶିକ୍ଷକଙ୍କୁ କୁହନ୍ତୁ।",
  },
  "No activity from your college platform yet. Once it sends a study session, it will appear here.": {
    hi: "आपके कॉलेज प्लेटफ़ॉर्म से अभी कोई गतिविधि नहीं। सत्र भेजते ही यहाँ दिखेगी।",
    or: "ଆପଣଙ୍କ କଲେଜ ପ୍ଲାଟଫର୍ମରୁ ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି କାର୍ଯ୍ୟକଳାପ ନାହିଁ। ସେସନ୍ ପଠାଇଲେ ଏଠାରେ ଦେଖାଯିବ।",
  },
  "Topics will appear here.": { hi: "विषय यहाँ दिखेंगे।", or: "ବିଷୟ ଏଠାରେ ଦେଖାଯିବ।" },
  "Connect a learning platform": { hi: "लर्निंग प्लेटफ़ॉर्म जोड़ें", or: "ଲର୍ନିଂ ପ୍ଲାଟଫର୍ମ ଯୋଡ଼ନ୍ତୁ" },
  "Step 1 creates a key. Step 2 tests it here. Step 3 shows what the student sees.": {
    hi: "चरण 1 में कुंजी बनाएँ। चरण 2 में यहाँ जाँचें। चरण 3 में देखें कि छात्र क्या देखता है।",
    or: "ପଦକ୍ଷେପ ୧ରେ କି ତିଆରି କରନ୍ତୁ। ପଦକ୍ଷେପ ୨ରେ ଏଠାରେ ଯାଞ୍ଚ କରନ୍ତୁ। ପଦକ୍ଷେପ ୩ରେ ଛାତ୍ର କ'ଣ ଦେଖେ ଦେଖନ୍ତୁ।",
  },
  "Step 1: Create a key": { hi: "चरण 1: कुंजी बनाएँ", or: "ପଦକ୍ଷେପ ୧: କି ତିଆରି କରନ୍ତୁ" },
  "One key per platform. You can revoke it at any time.": { hi: "हर प्लेटफ़ॉर्म के लिए एक कुंजी। कभी भी रद्द कर सकते हैं।", or: "ପ୍ରତି ପ୍ଲାଟଫର୍ମ ପାଇଁ ଗୋଟିଏ କି। ଯେକୌଣସି ସମୟରେ ରଦ୍ଦ କରିପାରିବେ।" },
  "Platform name": { hi: "प्लेटफ़ॉर्म का नाम", or: "ପ୍ଲାଟଫର୍ମ ନାମ" },
  "e.g. College LMS": { hi: "उदा. College LMS", or: "ଉଦା. College LMS" },
  "Create key": { hi: "कुंजी बनाएँ", or: "କି ତିଆରି କରନ୍ତୁ" },
  "Your new key": { hi: "आपकी नई कुंजी", or: "ଆପଣଙ୍କ ନୂଆ କି" },
  "Copy it now. For security, it is shown only once. It is filled in automatically in Step 2.": {
    hi: "अभी कॉपी करें। सुरक्षा के लिए यह केवल एक बार दिखती है। यह चरण 2 में अपने आप भर जाती है।",
    or: "ଏବେ କପି କରନ୍ତୁ। ସୁରକ୍ଷା ପାଇଁ ଏହା କେବଳ ଥରେ ଦେଖାଯାଏ। ଏହା ପଦକ୍ଷେପ ୨ରେ ସ୍ୱୟଂଚାଳିତ ଭାବେ ଭରାଯାଏ।",
  },
  "Your platform keys": { hi: "आपकी प्लेटफ़ॉर्म कुंजियाँ", or: "ଆପଣଙ୍କ ପ୍ଲାଟଫର୍ମ କିସବୁ" },
  "Name": { hi: "नाम", or: "ନାମ" },
  "Key": { hi: "कुंजी", or: "କି" },
  "Last used": { hi: "अंतिम उपयोग", or: "ଶେଷ ବ୍ୟବହାର" },
  "Status": { hi: "स्थिति", or: "ସ୍ଥିତି" },
  "Action": { hi: "कार्य", or: "କାର୍ଯ୍ୟ" },
  "No keys yet. Create one in Step 1.": { hi: "अभी कोई कुंजी नहीं। चरण 1 में बनाएँ।", or: "ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି କି ନାହିଁ। ପଦକ୍ଷେପ ୧ରେ ତିଆରି କରନ୍ତୁ।" },
  "Step 2: Send a test study session": { hi: "चरण 2: परीक्षण अध्ययन सत्र भेजें", or: "ପଦକ୍ଷେପ ୨: ପରୀକ୍ଷା ଅଧ୍ୟୟନ ସେସନ୍ ପଠାନ୍ତୁ" },
  "This works like your college platform: it sends one study session to Cognus with your key. The key is filled in for you after you create it.": {
    hi: "यह कॉलेज प्लेटफ़ॉर्म की तरह काम करता है: आपकी कुंजी से एक अध्ययन सत्र Cognus को भेजता है। बनाने के बाद कुंजी अपने आप भर जाती है।",
    or: "ଏହା କଲେଜ ପ୍ଲାଟଫର୍ମ ପରି କାମ କରେ: ଆପଣଙ୍କ କି ଦ୍ୱାରା Cognus କୁ ଗୋଟିଏ ଅଧ୍ୟୟନ ସେସନ୍ ପଠାଏ। ତିଆରି କଲା ପରେ କି ସ୍ୱୟଂଚାଳିତ ଭାବେ ଭରାଯାଏ।",
  },
  "API key": { hi: "API कुंजी", or: "API କି" },
  "Student email": { hi: "छात्र ईमेल", or: "ଛାତ୍ର ଇମେଲ୍" },
  "Topic": { hi: "विषय", or: "ବିଷୟ" },
  "Difficulty (1 to 5)": { hi: "कठिनाई (1 से 5)", or: "କଷ୍ଟ (୧ ରୁ ୫)" },
  "Check key": { hi: "कुंजी जाँचें", or: "କି ଯାଞ୍ଚ କରନ୍ତୁ" },
  "Send test study session": { hi: "परीक्षण अध्ययन सत्र भेजें", or: "ପରୀକ୍ଷା ଅଧ୍ୟୟନ ସେସନ୍ ପଠାନ୍ତୁ" },
  "Step 3: Check what the student sees": { hi: "चरण 3: छात्र क्या देखता है, जाँचें", or: "ପଦକ୍ଷେପ ୩: ଛାତ୍ର କ'ଣ ଦେଖେ ଯାଞ୍ଚ କରନ୍ତୁ" },
  "After a successful test, log in as that student in a private window and open LMS API. The session appears there, with the platform name on the right, and on their dashboard.": {
    hi: "सफल परीक्षण के बाद, उस छात्र के रूप में निजी विंडो में लॉग इन करें और LMS API खोलें। सत्र वहाँ दाईं ओर प्लेटफ़ॉर्म नाम के साथ और डैशबोर्ड पर दिखेगा।",
    or: "ସଫଳ ପରୀକ୍ଷା ପରେ, ସେହି ଛାତ୍ର ଭାବେ ପ୍ରାଇଭେଟ୍ ୱିଣ୍ଡୋରେ ଲଗ୍ ଇନ୍ କରି LMS API ଖୋଲନ୍ତୁ। ସେସନ୍ ସେଠାରେ ଡାହାଣ ପାର୍ଶ୍ୱରେ ପ୍ଲାଟଫର୍ମ ନାମ ସହିତ ଓ ଡ୍ୟାସବୋର୍ଡରେ ଦେଖାଯିବ।",
  },
  "Sign up button": { hi: "साइन अप", or: "ସାଇନ୍ ଅପ୍" },
};

// Messages built with values (for example "Welcome back, Kashika").
const PATTERNS = [
  {
    re: /^Welcome back, (.+)$/,
    tr: {
      hi: (m) => `वापस स्वागत है, ${m[1]}`,
      or: (m) => `ପୁନର୍ବାର ସ୍ୱାଗତ, ${m[1]}`,
    },
  },
  {
    re: /^Last (\d+) days$/,
    tr: {
      hi: (m) => `पिछले ${m[1]} दिन`,
      or: (m) => `ଗତ ${m[1]} ଦିନ`,
    },
  },
  {
    re: /^(Low|Medium|High) risk$/,
    tr: {
      hi: (m) => `${RISK_HI[m[1]]} जोखिम`,
      or: (m) => `${RISK_OR[m[1]]} ଝୁମ୍ବା`,
    },
  },
  {
    re: /^(\d+)% chance of overload · checked (.+)$/,
    tr: {
      hi: (m) => `${m[1]}% अधिक बोझ की संभावना · जाँचा गया ${m[2]}`,
      or: (m) => `${m[1]}% ଅତ୍ୟଧିକ ଚାପ ସମ୍ଭାବନା · ଯାଞ୍ଚ ${m[2]}`,
    },
  },
];

// Keeps the spaces before and after a text the same as the original.
function keepSpacing(original, text) {
  const lead = original.match(/^\s*/)[0];
  const trail = original.match(/\s*$/)[0];
  return lead + text + trail;
}

function normalize(text) {
  return text.replace(/\s+/g, " ").trim();
}

// Returns the text in the current language. English text is returned unchanged.
function toLang(english) {
  if (currentLang === "en") return english;

  const core = normalize(english);
  const entry = STRINGS[core];
  if (entry && entry[currentLang]) {
    return keepSpacing(english, entry[currentLang]);
  }

  for (const pattern of PATTERNS) {
    const match = core.match(pattern.re);
    if (match && pattern.tr[currentLang]) {
      return keepSpacing(english, pattern.tr[currentLang](match));
    }
  }

  return english;
}

// Remember the English original of each text, so switching back to English is exact.
const textOriginals = new WeakMap();
const textWritten = new WeakMap();
const attributeRecords = new WeakMap();

function translateTextNode(node) {
  const current = node.nodeValue;
  if (!current || !normalize(current)) return;

  let english = current;
  if (textWritten.get(node) === current && textOriginals.has(node)) {
    english = textOriginals.get(node);
  } else {
    textOriginals.set(node, current);
  }

  const target = toLang(english);
  if (target !== current) {
    node.nodeValue = target;
    textWritten.set(node, target);
  }
}

function translateAttribute(element, attribute) {
  const current = element.getAttribute(attribute);
  if (current === null) return;

  const records = attributeRecords.get(element) || {};
  attributeRecords.set(element, records);

  let english = current;
  const record = records[attribute];
  if (record && record.written === current) {
    english = record.english;
  }

  const target = toLang(english);
  records[attribute] = { english: english, written: target };

  if (target !== current) {
    element.setAttribute(attribute, target);
  }
}

function translateTree(root) {
  if (!root) return;

  if (root.nodeType === 3) {
    translateTextNode(root);
    return;
  }
  if (root.nodeType !== 1 && root.nodeType !== 9) return;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const tag = node.parentNode ? node.parentNode.nodeName : "";
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "PRE" || tag === "CODE") {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  const textNodes = [];
  while (walker.nextNode()) {
    textNodes.push(walker.currentNode);
  }
  textNodes.forEach(translateTextNode);

  if (root.nodeType === 1 && root.hasAttribute("placeholder")) {
    translateAttribute(root, "placeholder");
  }
  if (root.querySelectorAll) {
    root.querySelectorAll("[placeholder]").forEach((element) => {
      translateAttribute(element, "placeholder");
    });
  }
}

function translateTitle() {
  const html = document.documentElement;
  const english = html.dataset.titleEn || document.title;
  html.dataset.titleEn = english;

  const page = english.split(" · ")[0];
  const entry = STRINGS[normalize(page)];
  const name = entry && currentLang !== "en" && entry[currentLang] ? entry[currentLang] : page;
  document.title = `${name} · Cognus`;
}

function applyLanguage() {
  document.documentElement.lang = currentLang;
  translateTree(document.body);
  translateTitle();

  const select = document.getElementById("langSwitch");
  if (select) select.value = currentLang;
}

function setLanguage(code) {
  currentLang = LANGUAGES.some((lang) => lang.code === code) ? code : "en";
  localStorage.setItem(LANG_KEY, currentLang);
  applyLanguage();
}

// Translates text that pages add later, such as results and messages.
function watchForChanges() {
  const options = {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["placeholder"],
  };

  const observer = new MutationObserver((mutations) => {
    observer.disconnect();

    mutations.forEach((mutation) => {
      if (mutation.type === "childList") {
        mutation.addedNodes.forEach((node) => translateTree(node));
      } else if (mutation.type === "characterData") {
        translateTextNode(mutation.target);
      } else if (mutation.type === "attributes") {
        translateAttribute(mutation.target, mutation.attributeName);
      }
    });

    observer.observe(document.body, options);
  });

  observer.observe(document.body, options);
}

function buildSwitcher() {
  const select = document.createElement("select");
  select.id = "langSwitch";
  select.className = "lang-switch";
  select.setAttribute("aria-label", "Language");

  LANGUAGES.forEach((lang) => {
    const option = document.createElement("option");
    option.value = lang.code;
    option.textContent = lang.label;
    select.appendChild(option);
  });

  select.value = currentLang;
  select.addEventListener("change", () => setLanguage(select.value));
  return select;
}

// Puts the selector in the top bar of app pages, and at the top right of login and sign-up pages.
function placeSwitcher() {
  if (document.getElementById("langSwitch")) return;

  const select = buildSwitcher();
  const topbarRight = document.querySelector(".topbar-right");

  if (topbarRight) {
    topbarRight.insertBefore(select, topbarRight.firstChild);
  } else {
    const floating = document.createElement("div");
    floating.className = "lang-float";
    floating.appendChild(select);
    document.body.appendChild(floating);
  }
}

function injectLanguageStyles() {
  if (document.getElementById("cognus-lang-style")) return;

  const style = document.createElement("style");
  style.id = "cognus-lang-style";
  style.textContent = `
    html[lang="hi"] body { font-family: "Noto Sans Devanagari", "Inter", system-ui, sans-serif; }
    html[lang="or"] body { font-family: "Noto Sans Oriya", "Inter", system-ui, sans-serif; }
    .lang-switch {
      border: 1.5px solid #e2e8f0;
      border-radius: 10px;
      padding: 0.35rem 0.6rem;
      font-size: 0.85rem;
      font-weight: 600;
      color: #334155;
      background: #ffffff;
      cursor: pointer;
    }
    .lang-float { position: fixed; top: 14px; right: 16px; z-index: 1500; }
  `;
  document.head.appendChild(style);
}

function loadLanguageFonts() {
  if (document.getElementById("cognus-lang-fonts")) return;

  const link = document.createElement("link");
  link.id = "cognus-lang-fonts";
  link.rel = "stylesheet";
  link.href =
    "https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700;800&family=Noto+Sans+Oriya:wght@400;600;700;800&display=swap";
  document.head.appendChild(link);
}

function initLanguage() {
  const saved = localStorage.getItem(LANG_KEY);
  currentLang = LANGUAGES.some((lang) => lang.code === saved) ? saved : "en";

  injectLanguageStyles();
  loadLanguageFonts();
  placeSwitcher();

  const start = () => {
    applyLanguage();
    watchForChanges();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
}

setupPasswordToggles();
renderSidebar();
initLanguage();