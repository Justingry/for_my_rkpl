// =======================================================
// 1. KONFIGURASI SUPABASE
// =======================================================
const SUPABASE_URL = "https://qqvkbkvsezlxzcdivgpk.supabase.co";
// Ganti teks di bawah ini dengan Publishable Key (sb_publishable_...) kamu
const SUPABASE_KEY = "sb_publishable_K1wp6jjK1JLdjrb0OF_y4Q_TioaaufX";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Mapping profil tombol ke akun Supabase Auth
const USER_PROFILES = {
  justin: {
    name: "Justin",
    email: "justin@ourmoment.com",
  },
  keysha: {
    name: "Keysha",
    email: "keysha@ourmoment.com",
  },
};

// =======================================================
// 2. ELEMEN DOM
// =======================================================
const screenSelect = document.getElementById("screen-select");
const screenPassword = document.getElementById("screen-password");
const screenApp = document.getElementById("screen-app");

const profileButtons = document.querySelectorAll(".profile-btn");
const passwordForm = document.getElementById("password-form");
const passwordInput = document.getElementById("password-input");
const togglePasswordBtn = document.getElementById("toggle-password-btn");
const iconEyeOpen = document.getElementById("icon-eye-open");
const iconEyeClosed = document.getElementById("icon-eye-closed");
const loginError = document.getElementById("login-error");
const loginSubmitBtn = document.getElementById("login-submit-btn");
const backToSelectBtn = document.getElementById("back-to-select-btn");
const selectedUserLabel = document.getElementById("selected-user-label");

const activeUserBadge = document.getElementById("active-user-badge");
const welcomeUserName = document.getElementById("welcome-user-name");
const logoutBtn = document.getElementById("logout-btn");

const navLinks = document.querySelectorAll(".nav-link");
const tabPanels = {
  moment: document.getElementById("tab-moment"),
  kalender: document.getElementById("tab-kalender"),
  song: document.getElementById("tab-song"),
};

let selectedProfileKey = null;

// =======================================================
// 3. NAVIGASI LAYAR LOGIN, TAB & APLIKASI
// =======================================================
function showScreen(target) {
  screenSelect.classList.add("hidden");
  screenPassword.classList.add("hidden");
  screenApp.classList.add("hidden");
  target.classList.remove("hidden");
}

function switchTab(tabKey) {
  navLinks.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabKey);
  });

  Object.entries(tabPanels).forEach(([key, panel]) => {
    panel.classList.toggle("hidden", key !== tabKey);
  });
}

function resetPasswordVisibility() {
  passwordInput.type = "password";
  iconEyeOpen.classList.remove("hidden");
  iconEyeClosed.classList.add("hidden");
}

function getDisplayNameFromEmail(email) {
  if (!email) return "Sayang";
  if (email.toLowerCase() === USER_PROFILES.justin.email) return "Justin";
  if (email.toLowerCase() === USER_PROFILES.keysha.email) return "Keysha";
  return email.split("@")[0];
}

function enterApp(user) {
  const displayName = getDisplayNameFromEmail(user.email);
  activeUserBadge.textContent = displayName;
  welcomeUserName.textContent = displayName;
  switchTab("moment");
  showScreen(screenApp);
}

// =======================================================
// 4. EVENT HANDLER
// =======================================================
// Pindah tab navbar (Our Moment / Kalender / Our Fav Song)
navLinks.forEach((btn) => {
  btn.addEventListener("click", () => {
    switchTab(btn.dataset.tab);
  });
});

// Toggle ikon mata untuk lihat / sembunyikan password
togglePasswordBtn.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  iconEyeOpen.classList.toggle("hidden", isHidden);
  iconEyeClosed.classList.toggle("hidden", !isHidden);
  passwordInput.focus();
});

// Klik tombol JUSTIN atau KEYSHA -> pindah ke layar password
profileButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    selectedProfileKey = btn.dataset.user;
    selectedUserLabel.textContent = USER_PROFILES[selectedProfileKey].name;
    loginError.textContent = "";
    passwordInput.value = "";
    resetPasswordVisibility();
    showScreen(screenPassword);
    passwordInput.focus();
  });
});

// Tombol kembali ke pilih akun
backToSelectBtn.addEventListener("click", () => {
  loginError.textContent = "";
  passwordInput.value = "";
  resetPasswordVisibility();
  showScreen(screenSelect);
});

// Submit password tanggal jadian ke Supabase Auth
passwordForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.textContent = "";

  if (SUPABASE_KEY === "TEMPEL_PUBLISHABLE_KEY_KAMU_DI_SINI") {
    loginError.textContent =
      "Publishable Key Supabase belum ditempel di file script.js.";
    return;
  }

  const profile = USER_PROFILES[selectedProfileKey];
  const password = passwordInput.value.trim();

  if (!profile || !password) {
    loginError.textContent = "Masukkan tanggal jadiannya dulu ya.";
    return;
  }

  loginSubmitBtn.disabled = true;
  loginSubmitBtn.textContent = "MENGECEK...";

  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: profile.email,
    password: password,
  });

  loginSubmitBtn.disabled = false;
  loginSubmitBtn.textContent = "MASUK";

  if (error) {
    loginError.textContent = "Hmm, tanggalnya belum tepat sayang. Coba lagi ya!";
    passwordInput.select();
    return;
  }

  resetPasswordVisibility();
  enterApp(data.user);
});

// Logout
logoutBtn.addEventListener("click", async () => {
  await supabaseClient.auth.signOut();
  selectedProfileKey = null;
  passwordInput.value = "";
  loginError.textContent = "";
  resetPasswordVisibility();
  showScreen(screenSelect);
});

// =======================================================
// 5. CEK SESI SAAT HALAMAN DIBUKA
// =======================================================
async function initAuth() {
  if (SUPABASE_KEY === "TEMPEL_PUBLISHABLE_KEY_KAMU_DI_SINI") {
    showScreen(screenSelect);
    return;
  }

  const { data } = await supabaseClient.auth.getSession();
  if (data.session && data.session.user) {
    enterApp(data.session.user);
  } else {
    showScreen(screenSelect);
  }
}

initAuth();