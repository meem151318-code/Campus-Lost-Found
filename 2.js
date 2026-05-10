let reports = [];
let currentFilter = "all";
let onboardingIndex = 0;

const categoryIcons = {
  "ID Card": "🪪",
  "Phone": "📱",
  "Wallet": "👛",
  "Bag": "🎒",
  "Book": "📚",
  "Keys": "🔑",
  "Headphones": "🎧",
  "Calculator": "🧮",
  "Documents": "📄",
  "Others": "📦"
};

const onboardingSlides = [
  {
    icon: "🔎",
    title: "Lost Something?",
    text: "Report your lost item with details, location, date, and contact information."
  },
  {
    icon: "🤝",
    title: "Found Something?",
    text: "Help classmates by posting found items and handover details."
  },
  {
    icon: "⚡",
    title: "Search Fast",
    text: "Find items quickly by name, category, location, or status."
  }
];

document.addEventListener("DOMContentLoaded", initializeApp);

function initializeApp() {
  createParticles();
  loadReports();
  loadSettings();

  setTimeout(() => {
    document.getElementById("splashScreen").classList.add("hidden");
    document.getElementById("app").classList.remove("hidden");

    const onboarded = localStorage.getItem("clf_onboarded");

    if (!onboarded) {
      showOnboarding();
    } else {
      navigateToScreen("home");
    }
  }, 2500);

  renderDashboard();
  renderReports();
  renderProfile();
}

function createParticles() {
  const holder = document.getElementById("particles");

  for (let i = 0; i < 36; i++) {
    const p = document.createElement("span");
    p.className = "particle";
    p.style.left = Math.random() * 100 + "%";
    p.style.animationDelay = Math.random() * 6 + "s";
    p.style.animationDuration = 4 + Math.random() * 6 + "s";
    holder.appendChild(p);
  }
}

function showOnboarding() {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.remove("active");
  });

  document.getElementById("onboardingScreen").classList.add("active");
  document.getElementById("screenTitle").textContent = "Welcome";

  renderOnboarding();
}

function renderOnboarding() {
  const slide = onboardingSlides[onboardingIndex];

  document.getElementById("onboardingIcon").textContent = slide.icon;
  document.getElementById("onboardingTitle").textContent = slide.title;
  document.getElementById("onboardingText").textContent = slide.text;

  const dots = document.getElementById("slideDots");

  dots.innerHTML = onboardingSlides
    .map((_, index) => `<span class="${index === onboardingIndex ? "active" : ""}"></span>`)
    .join("");

  document.getElementById("onboardingNextBtn").textContent =
    onboardingIndex === onboardingSlides.length - 1 ? "Get Started" : "Next";
}

function nextOnboarding() {
  playSound("click");

  if (onboardingIndex < onboardingSlides.length - 1) {
    onboardingIndex++;
    renderOnboarding();
  } else {
    finishOnboarding();
  }
}

function finishOnboarding() {
  localStorage.setItem("clf_onboarded", "true");
  navigateToScreen("home");
}

/* LocalStorage */
function loadReports() {
  const saved = localStorage.getItem("clf_reports");

  if (saved) {
    reports = JSON.parse(saved);
    return;
  }

  reports = [
    createDemoReport("lost", "Student ID Card", "ID Card", "Library", "2026-05-02", "11:20", "Nadia", "nadia@email.com", "Blue lanyard attached with BUP student ID.", "500 BDT", ""),
    createDemoReport("found", "Casio Calculator", "Calculator", "Room 302", "2026-05-03", "09:10", "Rafi", "01700000000", "Black scientific calculator found after class.", "", "Department Office"),
    createDemoReport("lost", "Brown Wallet", "Wallet", "Cafeteria", "2026-05-04", "13:45", "Sami", "sami@email.com", "Brown leather wallet with some cards inside.", "", ""),
    createDemoReport("found", "Marketing Book", "Book", "Business Department", "2026-05-05", "15:00", "Tisha", "01800000000", "Principles of Marketing book found on a bench.", "", "Library Desk"),
    createDemoReport("lost", "Samsung Phone", "Phone", "Main Gate", "2026-05-06", "17:25", "Anik", "anik@email.com", "Black Samsung phone with transparent cover.", "1000 BDT", ""),
    createDemoReport("found", "Key Ring", "Keys", "Parking Area", "2026-05-07", "10:30", "Mim", "mim@email.com", "Three keys with a red keychain.", "", "Security Office")
  ];

  saveReports();
}

function createDemoReport(type, itemName, category, location, date, time, personName, contact, description, reward, handover) {
  return {
    id: Date.now() + Math.random().toString(16).slice(2),
    type,
    itemName,
    category,
    location,
    date,
    time,
    personName,
    contact,
    description,
    reward,
    handover,
    resolved: false,
    createdAt: new Date().toISOString()
  };
}

function saveReports() {
  localStorage.setItem("clf_reports", JSON.stringify(reports));
}

/* Navigation */
function navigateToScreen(screen) {
  playSound("click");

  const titles = {
    home: "Dashboard",
    reports: "All Reports",
    lostForm: "Report Lost",
    foundForm: "Report Found",
    profile: "Profile",
    settings: "Settings"
  };

  document.querySelectorAll(".screen").forEach(item => {
    item.classList.remove("active");
  });

  document.getElementById(screen + "Screen").classList.add("active");
  document.getElementById("screenTitle").textContent = titles[screen] || "Campus App";

  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.classList.remove("active");
  });

  const navBtn = document.querySelector(`.nav-btn[data-screen="${screen}"]`);

  if (navBtn) {
    navBtn.classList.add("active");
  }

  renderDashboard();
  renderReports();
  renderProfile();
}

function openAddChoice() {
  playSound("click");

  const html = `
    <h2>＋ Add New Report</h2>
    <p>What do you want to report?</p>

    <div class="choice-grid">
      <button class="choice-card" onclick="closeAnyModal(); navigateToScreen('lostForm')">
        <b>🚨 Report Lost Item</b>
        <p>Post an item you lost on campus.</p>
      </button>

      <button class="choice-card" onclick="closeAnyModal(); navigateToScreen('foundForm')">
        <b>✅ Report Found Item</b>
        <p>Post an item you found and want to return.</p>
      </button>
    </div>
  `;

  showModal(html);
}

/* Forms */
function submitLostReport(event) {
  event.preventDefault();

  const form = event.target;

  if (!validateForm(form)) {
    showToast("Please fix the form errors", "error");
    playSound("error");
    return;
  }

  const data = getFormData(form);

  data.type = "lost";
  data.reward = document.getElementById("rewardCheck").checked ? data.reward : "";

  addReport(data);

  form.reset();
  toggleReward();

  showToast("Lost report added successfully", "success");
  playSound("success");

  navigateToScreen("reports");
}

function submitFoundReport(event) {
  event.preventDefault();

  const form = event.target;

  if (!validateForm(form)) {
    showToast("Please fix the form errors", "error");
    playSound("error");
    return;
  }

  const data = getFormData(form);

  data.type = "found";
  data.reward = "";

  addReport(data);

  form.reset();

  showToast("Found report added successfully", "success");
  playSound("success");

  navigateToScreen("reports");
}

function getFormData(form) {
  const fd = new FormData(form);

  return {
    id: Date.now().toString(),
    itemName: fd.get("itemName").trim(),
    category: fd.get("category"),
    location: fd.get("location").trim(),
    date: fd.get("date"),
    time: fd.get("time"),
    personName: fd.get("personName").trim(),
    contact: fd.get("contact").trim(),
    description: fd.get("description").trim(),
    reward: fd.get("reward") ? fd.get("reward").trim() : "",
    handover: fd.get("handover") || "",
    resolved: false,
    createdAt: new Date().toISOString()
  };
}

function addReport(report) {
  reports.unshift(report);
  saveReports();
  renderDashboard();
  renderReports();
}

function validateForm(form) {
  let isValid = true;

  clearErrors(form);

  const required = [
    "itemName",
    "category",
    "location",
    "date",
    "time",
    "personName",
    "contact",
    "description"
  ];

  required.forEach(name => {
    const field = form.elements[name];

    if (!field || !field.value.trim()) {
      setError(field, "This field is required");
      isValid = false;
    }
  });

  const description = form.elements["description"];

  if (description && description.value.trim().length > 0 && description.value.trim().length < 10) {
    setError(description, "Description must be at least 10 characters");
    isValid = false;
  }

  return isValid;
}

function setError(field, message) {
  field.classList.add("invalid");

  const err = document.createElement("div");
  err.className = "error-text";
  err.textContent = message;

  field.parentElement.appendChild(err);
}

function clearErrors(form) {
  form.querySelectorAll(".error-text").forEach(error => {
    error.remove();
  });

  form.querySelectorAll(".invalid").forEach(field => {
    field.classList.remove("invalid");
  });
}

function clearForm(id) {
  const form = document.getElementById(id);

  form.reset();
  clearErrors(form);

  showToast("Form cleared", "info");
}

function toggleReward() {
  const check = document.getElementById("rewardCheck");
  const rewardGroup = document.getElementById("rewardGroup");

  rewardGroup.classList.toggle("hidden", !check.checked);
}

/* Rendering */
function renderDashboard() {
  const total = reports.length;
  const lost = reports.filter(report => report.type === "lost").length;
  const found = reports.filter(report => report.type === "found").length;
  const resolved = reports.filter(report => report.resolved).length;

  setText("totalReports", total);
  setText("lostReports", lost);
  setText("foundReports", found);
  setText("resolvedReports", resolved);

  const recent = document.getElementById("recentReports");

  if (!recent) return;

  recent.innerHTML =
    reports.slice(0, 3).map(reportCardHTML).join("") ||
    emptyHTML("No reports yet", "Add your first lost or found item.");
}

function renderReports() {
  const list = document.getElementById("reportsList");

  if (!list) return;

  let filtered = [...reports];

  const q = document.getElementById("searchInput")?.value.toLowerCase().trim() || "";
  const category = document.getElementById("categoryFilter")?.value || "all";
  const sort = document.getElementById("sortSelect")?.value || "newest";

  if (q) {
    filtered = filtered.filter(report =>
      `${report.itemName} ${report.category} ${report.location} ${report.description} ${report.personName}`
        .toLowerCase()
        .includes(q)
    );
  }

  if (currentFilter === "lost") {
    filtered = filtered.filter(report => report.type === "lost" && !report.resolved);
  }

  if (currentFilter === "found") {
    filtered = filtered.filter(report => report.type === "found" && !report.resolved);
  }

  if (currentFilter === "resolved") {
    filtered = filtered.filter(report => report.resolved);
  }

  if (currentFilter === "unresolved") {
    filtered = filtered.filter(report => !report.resolved);
  }

  if (category !== "all") {
    filtered = filtered.filter(report => report.category === category);
  }

  filtered.sort((a, b) => {
    if (sort === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
    if (sort === "az") return a.itemName.localeCompare(b.itemName);
    if (sort === "lostFirst") return a.type === "lost" ? -1 : 1;
    if (sort === "foundFirst") return a.type === "found" ? -1 : 1;

    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  list.innerHTML =
    filtered.map(reportCardHTML).join("") ||
    emptyHTML("No matching items found", "Try another keyword or filter.");
}

function reportCardHTML(report) {
  const status = report.resolved ? "resolved" : report.type;
  const icon = categoryIcons[report.category] || "📦";

  return `
    <article class="report-card ${status}">
      <div class="report-top">
        <div class="item-main">
          <span class="cat-icon">${icon}</span>

          <div>
            <h3>${escapeHTML(report.itemName)}</h3>
            <p>${escapeHTML(report.category)} • ${escapeHTML(report.location)}</p>
          </div>
        </div>

        <span class="badge ${status}">${status}</span>
      </div>

      <p class="meta-line">📅 ${report.date} • ${report.time} &nbsp; 👤 ${escapeHTML(report.personName)}</p>
      <p class="description">${escapeHTML(report.description)}</p>

      ${report.reward ? `<p class="meta-line">🏆 Reward: ${escapeHTML(report.reward)}</p>` : ""}
      ${report.handover ? `<p class="meta-line">📍 Handover: ${escapeHTML(report.handover)}</p>` : ""}

      <div class="card-actions">
        <button class="mini-btn" onclick="openItemModal('${report.id}')">Details</button>
        <button class="mini-btn" onclick="markAsResolved('${report.id}')">Resolve</button>
        <button class="mini-btn" onclick="deleteReport('${report.id}')">🗑️</button>
      </div>
    </article>
  `;
}

function renderProfile() {
  setText("profileTotal", reports.length);
  setText("profileLost", reports.filter(report => report.type === "lost").length);
  setText("profileFound", reports.filter(report => report.type === "found").length);
  setText("profileResolved", reports.filter(report => report.resolved).length);

  const activity = document.getElementById("activityList");

  if (!activity) return;

  activity.innerHTML =
    reports.slice(0, 5).map(report => `
      <div class="timeline-item">
        <b>${report.type === "lost" ? "Lost" : "Found"}: ${escapeHTML(report.itemName)}</b>
        <br>
        <small>${report.location} • ${report.date}</small>
      </div>
    `).join("") ||
    emptyHTML("No activity", "Your activity will appear here.");
}

function emptyHTML(title, text) {
  return `
    <div class="empty-state">
      🔍
      <b>${title}</b>
      <p>${text}</p>
    </div>
  `;
}

function setText(id, value) {
  const el = document.getElementById(id);

  if (el) {
    el.textContent = value;
  }
}

/* Search and Filter */
function setFilter(filter, btn) {
  currentFilter = filter;

  document.querySelectorAll(".filter-chip").forEach(button => {
    button.classList.remove("active");
  });

  btn.classList.add("active");

  renderReports();
}

/* Item Actions */
function openItemModal(id) {
  playSound("click");

  const report = reports.find(item => item.id == id);

  if (!report) return;

  const status = report.resolved ? "resolved" : report.type;
  const icon = categoryIcons[report.category] || "📦";

  const html = `
    <div style="text-align:center;font-size:58px">${icon}</div>

    <h2>${escapeHTML(report.itemName)}</h2>
    <span class="badge ${status}">${status}</span>

    <p><b>Category:</b> ${escapeHTML(report.category)}</p>
    <p><b>Location:</b> ${escapeHTML(report.location)}</p>
    <p><b>Date & Time:</b> ${report.date} at ${report.time}</p>
    <p><b>Name:</b> ${escapeHTML(report.personName)}</p>
    <p><b>Contact:</b> ${escapeHTML(report.contact)}</p>
    <p><b>Description:</b> ${escapeHTML(report.description)}</p>

    ${report.reward ? `<p><b>Reward:</b> ${escapeHTML(report.reward)}</p>` : ""}
    ${report.handover ? `<p><b>Handover:</b> ${escapeHTML(report.handover)}</p>` : ""}

    <div class="modal-actions">
      <button class="secondary-btn" onclick="markAsResolved('${report.id}'); closeAnyModal();">Resolve</button>
      <button class="danger-btn" onclick="deleteReport('${report.id}'); closeAnyModal();">Delete</button>
    </div>

    <button class="ghost-btn full" style="margin-top:10px" onclick="closeAnyModal()">Close</button>
  `;

  showModal(html);
}

function markAsResolved(id) {
  const item = reports.find(report => report.id == id);

  if (!item) return;

  item.resolved = true;

  saveReports();
  renderDashboard();
  renderReports();
  renderProfile();

  showToast("Report marked as resolved", "success");
  playSound("success");
}

function deleteReport(id) {
  if (!confirm("Are you sure you want to delete this report?")) return;

  reports = reports.filter(report => report.id != id);

  saveReports();
  renderDashboard();
  renderReports();
  renderProfile();

  showToast("Report deleted", "warning");
  playSound("click");
}

/* Settings */
function loadSettings() {
  const settings = JSON.parse(localStorage.getItem("clf_settings") || "{}");

  document.getElementById("soundToggle").checked = settings.sound !== false;
  document.getElementById("notificationToggle").checked = settings.notification !== false;
  document.getElementById("themeToggle").checked = settings.dark !== false;

  document.body.classList.toggle("light-mode", settings.dark === false);
}

function saveSettings() {
  const settings = {
    sound: document.getElementById("soundToggle").checked,
    notification: document.getElementById("notificationToggle").checked,
    dark: document.getElementById("themeToggle").checked
  };

  localStorage.setItem("clf_settings", JSON.stringify(settings));
}

function toggleTheme() {
  const isDark = document.getElementById("themeToggle").checked;

  document.body.classList.toggle("light-mode", !isDark);

  saveSettings();
  showToast("Theme setting saved", "success");
}

function resetAllReports() {
  if (!confirm("Reset all reports and reload demo data?")) return;

  localStorage.removeItem("clf_reports");

  loadReports();
  renderDashboard();
  renderReports();
  renderProfile();

  showToast("All data reset", "warning");
}

function resetOnboarding() {
  localStorage.removeItem("clf_onboarded");
  showToast("Onboarding reset. Restart app to view.", "info");
}

/* About Modal */
function openAboutModal() {
  const html = `
    <h2>Campus Lost & Found</h2>

    <p><b>Tagline:</b> Find what’s lost. Return what’s found.</p>

    <p>
      This app was created as an individual Android-based project.
      It helps campus users report lost and found items easily through a mobile-friendly interface.
    </p>

    <p><b>Technology:</b> HTML, CSS, JavaScript, LocalStorage</p>

    <p><b>APK Note:</b> This app can be converted into Android APK using WebIntoApp.</p>

    <button class="primary-btn full" onclick="closeAnyModal()">Close</button>
  `;

  showModal(html);
}

function showModal(html) {
  document.getElementById("modalContent").innerHTML = html;
  document.getElementById("modalOverlay").classList.remove("hidden");
}

function closeModal(event) {
  if (event.target.id === "modalOverlay") {
    closeAnyModal();
  }
}

function closeAnyModal() {
  document.getElementById("modalOverlay").classList.add("hidden");
}

/* Toast Notifications */
function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;

  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

/* Sound Effects */
function playSound(type) {
  const soundToggle = document.getElementById("soundToggle");

  if (soundToggle && !soundToggle.checked) return;

  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const frequencies = {
      click: 420,
      success: 760,
      error: 180
    };

    osc.frequency.value = frequencies[type] || 420;
    osc.type = "sine";

    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.12);
  } catch (error) {
    console.log("Audio not supported");
  }
}

/* Helper */
function escapeHTML(str) {
  return String(str || "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char]));
}