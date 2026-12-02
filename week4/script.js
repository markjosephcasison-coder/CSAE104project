import { initialNotices } from "./notices.js";

/* SPLASH SCREEN */
const splashScreen = document.getElementById("splash-screen");

window.addEventListener("load", () => {
   if (!splashScreen) return;
   setTimeout(() => {
      splashScreen.classList.add("hide");
      setTimeout(() => {
         splashScreen.style.display = "none";
      }, 350);
   }, 1800);
});

/* DARK / LIGHT MODE */
const themeToggle = document.getElementById("theme-toggle");

const applyTheme = (isDark) => {
   document.body.classList.toggle("dark-mode", isDark);
   themeToggle.textContent = isDark ? "Light Mode" : "Dark Mode";
   localStorage.setItem("bailTheme", isDark ? "dark" : "light");
};

if (localStorage.getItem("bailTheme") === "dark") {
   applyTheme(true);
}

themeToggle.addEventListener("click", () => {
   applyTheme(!document.body.classList.contains("dark-mode"));
});

/* LOG IN, SIGN UP & WELCOME MODALS */
const loginModal = document.getElementById("login-modal");
const signupModal = document.getElementById("signup-modal");
const welcomeModal = document.getElementById("welcome-modal");

const openLoginBtn = document.getElementById("open-login-btn");
const openSignupBtn = document.getElementById("open-signup-btn");
const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
const loginMessage = document.getElementById("login-message");
const signupMessage = document.getElementById("signup-message");
const welcomeHeading = document.getElementById("welcome-heading");
const logoutButton = document.getElementById("logout-button");
const backHomeButtons = document.querySelectorAll("[data-back-home]");

const getUsers = () => JSON.parse(localStorage.getItem("bailUsers")) || [];

const closeAllModals = () => {
   loginModal.classList.remove("show");
   signupModal.classList.remove("show");
   welcomeModal.classList.remove("show");
};

openLoginBtn.addEventListener("click", () => {
   closeAllModals();
   loginMessage.textContent = "";
   loginModal.classList.add("show");
});

openSignupBtn.addEventListener("click", () => {
   closeAllModals();
   signupMessage.textContent = "";
   signupModal.classList.add("show");
});

backHomeButtons.forEach((btn) => {
   btn.addEventListener("click", () => {
      closeAllModals();
      window.location.hash = "#home";
   });
});

signupForm.addEventListener("submit", (event) => {
   event.preventDefault();
   signupMessage.textContent = "";

   const name = document.getElementById("signup-name").value.trim();
   const email = document.getElementById("signup-email").value.trim().toLowerCase();
   const password = document.getElementById("signup-password").value;
   const confirm = document.getElementById("signup-confirm").value;

   if (password.length < 8) {
      signupMessage.style.color = "#DC2626";
      signupMessage.textContent = "Password must be at least 8 characters.";
      return;
   }

   if (password !== confirm) {
      signupMessage.style.color = "#DC2626";
      signupMessage.textContent = "Passwords do not match.";
      return;
   }

   const users = getUsers();
   if (users.some((u) => u.email === email)) {
      signupMessage.style.color = "#DC2626";
      signupMessage.textContent = "This email is already registered.";
      return;
   }

   users.push({ name, email, password });
   localStorage.setItem("bailUsers", JSON.stringify(users));

   signupForm.reset();
   signupMessage.style.color = "#16A34A";
   signupMessage.textContent = "Account created! You can now log in.";
});

loginForm.addEventListener("submit", (event) => {
   event.preventDefault();
   loginMessage.textContent = "";

   const email = document.getElementById("login-email").value.trim().toLowerCase();
   const password = document.getElementById("login-password").value;

   const user = getUsers().find(
      (u) => u.email === email && u.password === password
   );

   if (user) {
      closeAllModals();
      welcomeHeading.textContent = `Welcome, ${user.name}!`;
      welcomeModal.classList.add("show");
      loginForm.reset();
   } else {
      loginMessage.style.color = "#DC2626";
      loginMessage.textContent = "Wrong email or password.";
   }
});

logoutButton.addEventListener("click", () => {
   closeAllModals();
});

/* NOTICES: RENDER, CONSISTENT MULTI-KEYWORD SEARCH & LOCALSTORAGE */
const STORAGE_KEY = "bailNotices";
const SEED_VERSION = "v3-events-updated";
const SEED_VERSION_KEY = "bailNoticesSeedVersion";
const noticeList = document.getElementById("notice-list");
const noticeSearch = document.getElementById("notice-search");
const noticeForm = document.getElementById("notice-form");
const postMessage = document.getElementById("post-message");

const loadNotices = () => {
   const saved = localStorage.getItem(STORAGE_KEY);
   const savedVersion = localStorage.getItem(SEED_VERSION_KEY);

   if (!saved) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialNotices));
      localStorage.setItem(SEED_VERSION_KEY, SEED_VERSION);
      return [...initialNotices];
   }

   if (savedVersion !== SEED_VERSION) {
      const parsedSaved = JSON.parse(saved);
      const customNotices = parsedSaved.filter((item) => item.isCustom);
      const merged = [...customNotices, ...initialNotices];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      localStorage.setItem(SEED_VERSION_KEY, SEED_VERSION);
      return merged;
   }

   return JSON.parse(saved);
};

let noticesData = loadNotices();

const saveNotices = (items) => {
   localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

const renderNotices = (items) => {
   noticeList.innerHTML = "";

   if (items.length === 0) {
      noticeList.innerHTML = `<p class="empty-notices">No matching notices found.</p>`;
      return;
   }

   items.forEach((item) => {
      const card = document.createElement("article");
      card.className = "notice";

      const badge = document.createElement("span");
      badge.className = "notice-category";
      badge.textContent = item.category;

      const title = document.createElement("h3");
      title.textContent = item.title;

      const meta = document.createElement("p");
      meta.className = "notice-date";
      meta.textContent = item.date;

      const message = document.createElement("p");
      message.textContent = item.message;

      card.append(badge, title, meta, message);
      noticeList.appendChild(card);
   });
};

const filterByKeywords = () => {
   const rawQuery = noticeSearch.value.trim().toLowerCase();
   const keywords = rawQuery.split(/[\s,]+/).filter(Boolean);

   if (keywords.length === 0) {
      renderNotices(noticesData);
      return;
   }

   const filtered = noticesData.filter((n) => {
      const combinedText = `${n.title} ${n.category} ${n.date} ${n.message}`.toLowerCase();
      return keywords.some((kw) => combinedText.includes(kw));
   });

   renderNotices(filtered);
};

renderNotices(noticesData);

noticeSearch.addEventListener("input", filterByKeywords);

noticeForm.addEventListener("submit", (event) => {
   event.preventDefault();

   const title = document.getElementById("title").value.trim();
   const category = document.getElementById("category").value;
   const date = document.getElementById("date").value;
   const message = document.getElementById("message").value.trim();

   const newNotice = {
      id: Date.now(),
      title,
      category,
      date,
      message,
      isCustom: true
   };

   noticesData = [newNotice, ...noticesData];
   saveNotices(noticesData);
   filterByKeywords();
   noticeForm.reset();

   postMessage.style.color = "#16A34A";
   postMessage.textContent = "Your notice has been submitted and saved.";
});


