/* =========================
   SPLASH SCREEN (2 SECONDS)
========================= */
const splashScreen = document.getElementById("splash-screen");

window.addEventListener("load", () => {
  setTimeout(() => {
    splashScreen.classList.add("hide");
    setTimeout(() => {
      splashScreen.style.display = "none";
    }, 400);
  }, 2000);
});

/* =========================
   DARK / LIGHT MODE BUTTON
========================= */
const themeToggle = document.getElementById("theme-toggle");

const applyTheme = (isDark) => {
  document.body.classList.toggle("dark-mode", isDark);
  themeToggle.textContent = isDark ? "Light Mode" : "Dark Mode";
  localStorage.setItem("bailTheme", isDark ? "dark" : "light");
};

const savedTheme = localStorage.getItem("bailTheme");
if (savedTheme === "dark") {
  applyTheme(true);
}

themeToggle.addEventListener("click", () => {
  const isDark = !document.body.classList.contains("dark-mode");
  applyTheme(isDark);
});

/* =========================
   LOGIN, SIGNUP & WELCOME
========================= */
const authModal = document.getElementById("auth-modal");
const welcomeModal = document.getElementById("welcome-modal");

const loginButton = document.getElementById("login-button");
const closeAuth = document.getElementById("close-auth");

const authForm = document.getElementById("auth-form");
const authTitle = document.getElementById("auth-title");
const authDescription = document.getElementById("auth-description");
const authSubmit = document.getElementById("auth-submit");

const nameGroup = document.getElementById("name-group");
const confirmGroup = document.getElementById("confirm-group");
const authName = document.getElementById("auth-name");
const authEmail = document.getElementById("auth-email");
const authPassword = document.getElementById("auth-password");
const authConfirm = document.getElementById("auth-confirm");

const authMessage = document.getElementById("auth-message");
const switchAuth = document.getElementById("switch-auth");
const switchDescription = document.getElementById("switch-description");

const welcomeHeading = document.getElementById("welcome-heading");
const logoutButton = document.getElementById("logout-button");

let isSignUp = false;

const getUsers = () => JSON.parse(localStorage.getItem("bailUsers")) || [];

const setAuthMode = (signUpMode) => {
  isSignUp = signUpMode;
  authMessage.textContent = "";
  nameGroup.classList.toggle("hidden", !isSignUp);
  confirmGroup.classList.toggle("hidden", !isSignUp);
  authName.required = isSignUp;
  authConfirm.required = isSignUp;

  if (isSignUp) {
    authTitle.textContent = "Sign Up";
    authDescription.textContent = "Create your Bail Elementary School account.";
    authSubmit.textContent = "Create Account";
    switchDescription.textContent = "Already have an account?";
    switchAuth.textContent = "Log In";
  } else {
    authTitle.textContent = "Log In";
    authDescription.textContent = "Welcome back to Bail Elementary School.";
    authSubmit.textContent = "Log In";
    switchDescription.textContent = "Don't have an account?";
    switchAuth.textContent = "Sign Up";
  }
};

loginButton.addEventListener("click", () => {
  setAuthMode(false);
  authModal.classList.add("show");
});

closeAuth.addEventListener("click", () => {
  authModal.classList.remove("show");
});

switchAuth.addEventListener("click", () => {
  setAuthMode(!isSignUp);
});

authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  authMessage.textContent = "";

  const email = authEmail.value.trim().toLowerCase();
  const password = authPassword.value;

  if (isSignUp) {
    const name = authName.value.trim();
    const confirm = authConfirm.value;

    if (password.length < 8) {
      authMessage.textContent = "Password must be at least 8 characters.";
      return;
    }

    if (password !== confirm) {
      authMessage.textContent = "Passwords do not match.";
      return;
    }

    const users = getUsers();
    if (users.some((u) => u.email === email)) {
      authMessage.textContent = "This email is already registered.";
      return;
    }

    users.push({ name, email, password });
    localStorage.setItem("bailUsers", JSON.stringify(users));

    authForm.reset();
    setAuthMode(false);
    authMessage.style.color = "#16A34A";
    authMessage.textContent = "Account created! You can now log in.";
  } else {
    authMessage.style.color = "#DC2626";
    const user = getUsers().find(
      (u) => u.email === email && u.password === password
    );

    if (user) {
      authModal.classList.remove("show");
      welcomeHeading.textContent = `Welcome, ${user.name}!`;
      welcomeModal.classList.add("show");
      authForm.reset();
    } else {
      authMessage.textContent = "Wrong email or password.";
    }
  }
});

logoutButton.addEventListener("click", () => {
  welcomeModal.classList.remove("show");
});

/* =========================
   POST NOTICE FORM
========================= */
const noticeForm = document.getElementById("notice-form");
const postMessage = document.getElementById("post-message");

noticeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  postMessage.style.color = "#16A34A";
  postMessage.textContent = "Your notice has been submitted!";
  noticeForm.reset();
});


