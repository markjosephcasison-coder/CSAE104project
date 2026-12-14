import { initialNotices } from "./notices.js";

/* =========================================
   SPLASH SCREEN
========================================= */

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

/* =========================================
   SIDEBAR HIDE AND SHOW
========================================= */

const sidebarToggle = document.getElementById("sidebar-toggle");

sidebarToggle.addEventListener("click", () => {
   const isHidden = document.body.classList.toggle("sidebar-hidden");

   sidebarToggle.textContent = isHidden ? "☰" : "✕";
   sidebarToggle.setAttribute("aria-expanded", String(!isHidden));
   sidebarToggle.setAttribute(
      "aria-label",
      isHidden ? "Show navigation" : "Hide navigation"
   );
});

/* =========================================
   PAGE NAVIGATION WITH POP-UP EFFECT
========================================= */

const pageSections = document.querySelectorAll("main > section");
const navigationLinks = document.querySelectorAll(".sidebar-nav a");
const viewModeBadge = document.getElementById("view-mode-badge");
const headerAuthButtons = document.getElementById("header-auth-buttons");
const headerLogoutBtn = document.getElementById("header-logout-btn");

let isAuthenticated = false;
let isViewOnlyMode = false;

const updateHeaderAuthUI = () => {
   if (headerAuthButtons) {
      headerAuthButtons.hidden = isAuthenticated;
   }
   if (headerLogoutBtn) {
      headerLogoutBtn.hidden = !isAuthenticated;
   }
};

const setViewOnlyMode = (viewOnly) => {
   isViewOnlyMode = viewOnly;
   if (viewModeBadge) {
      viewModeBadge.hidden = !viewOnly;
   }

   navigationLinks.forEach((link) => {
      const targetId = link.getAttribute("href").substring(1);
      if (link.parentElement) {
         link.parentElement.style.display =
            viewOnly && targetId !== "notices" ? "none" : "";
      }
   });
};

const showPage = (pageId) => {
   if (isViewOnlyMode && pageId !== "notices") {
      pageId = "notices";
   }

   const selectedPage = document.getElementById(pageId);

   if (!selectedPage || !selectedPage.matches("main > section")) {
      return;
   }

   // Hide all sections
   pageSections.forEach((section) => {
      section.classList.remove("active-page");
   });

   // Remove previous active navigation style
   navigationLinks.forEach((link) => {
      link.classList.remove("active-link");
   });

   // Restart the pop-up animation
   void selectedPage.offsetWidth;

   // Show selected section only
   selectedPage.classList.add("active-page");

   // Highlight selected navigation link
   const activeLink = document.querySelector(
      `.sidebar-nav a[href="#${pageId}"]`
   );

   if (activeLink) {
      activeLink.classList.add("active-link");
   }

   // Update URL without anchor scrolling
   history.replaceState(null, "", `#${pageId}`);

   // Move page to the top
   window.scrollTo(0, 0);
};

/* SHOW HOME BY DEFAULT (SHOWN AFTER GATE OR LOGIN) */

showPage("home");

/* SIDEBAR LINKS */

navigationLinks.forEach((link) => {
   link.addEventListener("click", (event) => {
      event.preventDefault();

      const pageId = link.getAttribute("href").substring(1);
      if (isViewOnlyMode && pageId !== "notices") {
         return;
      }
      showPage(pageId);
   });
});

/* DISCOVER MORE BUTTON */

document.querySelectorAll('a[href="#about"]').forEach((link) => {
   if (!link.closest(".sidebar-nav")) {
      link.addEventListener("click", (event) => {
         event.preventDefault();
         if (isViewOnlyMode) return;
         showPage("about");
      });
   }
});

/* =========================================
   DARK / LIGHT MODE
========================================= */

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

/* =========================================
   LOG IN, SIGN UP & WELCOME MODALS
========================================= */

const loginModal = document.getElementById("login-modal");
const signupModal = document.getElementById("signup-modal");
const welcomeModal = document.getElementById("welcome-modal");

const openLoginBtn = document.getElementById("open-login-btn");
const openSignupBtn = document.getElementById("open-signup-btn");
const gateLoginBtn = document.getElementById("gate-login-btn");
const gateSignupBtn = document.getElementById("gate-signup-btn");
const viewNoticesOnlyBtn = document.getElementById("view-notices-only-btn");
const useSampleAccountBtn = document.getElementById("use-sample-account-btn");

const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");

const loginMessage = document.getElementById("login-message");
const signupMessage = document.getElementById("signup-message");

const welcomeHeading = document.getElementById("welcome-heading");
const welcomeSubtext = document.getElementById("welcome-subtext");
const continueHomeBtn = document.getElementById("continue-home-btn");

const backHomeButtons = document.querySelectorAll("[data-back-home]");

const navigationBar = document.querySelector(".navigation-bar");

const getUsers = () => {
   return JSON.parse(localStorage.getItem("bailUsers")) || [];
};

/* CLOSE ALL MODALS */

const closeAllModals = () => {
   loginModal.classList.remove("show");
   signupModal.classList.remove("show");
   welcomeModal.classList.remove("show");

   document.body.classList.remove("modal-open");

   document.documentElement.style.removeProperty("--modal-top");
   document.documentElement.style.removeProperty("--modal-bottom");
   document.documentElement.style.removeProperty("--navigation-top");
};

/* UPDATE MODAL POSITION */

const updateModalPosition = () => {
   const header = document.querySelector("header");
   const footer = document.querySelector("footer");

   const headerBottom = header.getBoundingClientRect().bottom;
   const navigationHeight = navigationBar.offsetHeight;
   const footerHeight = footer.offsetHeight;

   document.documentElement.style.setProperty(
      "--navigation-top",
      `${headerBottom}px`
   );

   document.documentElement.style.setProperty(
      "--modal-top",
      `${headerBottom + navigationHeight}px`
   );

   document.documentElement.style.setProperty(
      "--modal-bottom",
      `${footerHeight}px`
   );
};

/* OPEN A MODAL */

const openModal = (modal) => {
   closeAllModals();

   document.body.classList.add("modal-open");

   updateModalPosition();

   modal.classList.add("show");
};

/* UPDATE MODAL POSITION WHEN RESIZING */

window.addEventListener("resize", () => {
   if (!document.body.classList.contains("modal-open")) return;

   updateModalPosition();
});

/* GATE ACTIONS */

if (gateLoginBtn) {
   gateLoginBtn.addEventListener("click", () => {
      loginMessage.textContent = "";
      openModal(loginModal);
   });
}

if (gateSignupBtn) {
   gateSignupBtn.addEventListener("click", () => {
      signupMessage.textContent = "";
      openModal(signupModal);
   });
}

if (viewNoticesOnlyBtn) {
   viewNoticesOnlyBtn.addEventListener("click", () => {
      isAuthenticated = false;
      updateHeaderAuthUI();
      setViewOnlyMode(true);
      document.body.classList.add("gate-dismissed");
      showPage("notices");
   });
}

if (useSampleAccountBtn) {
   useSampleAccountBtn.addEventListener("click", () => {
      document.getElementById("login-email").value = "admin";
      document.getElementById("login-password").value = "123";
      loginMessage.textContent = "";
   });
}

/* OPEN LOGIN */

openLoginBtn.addEventListener("click", () => {
   loginMessage.textContent = "";
   openModal(loginModal);
});

/* OPEN SIGNUP */

openSignupBtn.addEventListener("click", () => {
   signupMessage.textContent = "";
   openModal(signupModal);
});

/* BACK BUTTONS IN LOGIN / SIGNUP MODALS */

backHomeButtons.forEach((button) => {
   button.addEventListener("click", () => {
      closeAllModals();
      if (isAuthenticated) {
         document.body.classList.add("gate-dismissed");
         showPage("home");
      } else if (isViewOnlyMode) {
         document.body.classList.add("gate-dismissed");
         showPage("notices");
      } else {
         document.body.classList.remove("gate-dismissed");
      }
   });
});

/* =========================================
   SIGN UP FORM
========================================= */

signupForm.addEventListener("submit", (event) => {
   event.preventDefault();

   signupMessage.textContent = "";

   const name = document.getElementById("signup-name").value.trim();

   const email = document.getElementById("signup-email")
      .value.trim().toLowerCase();

   const password = document.getElementById("signup-password").value;

   const confirm = document.getElementById("signup-confirm").value;

   if (password.length < 8) {
      signupMessage.style.color = "#DC2626";
      signupMessage.textContent =
         "Password must be at least 8 characters.";
      return;
   }

   if (password !== confirm) {
      signupMessage.style.color = "#DC2626";
      signupMessage.textContent = "Passwords do not match.";
      return;
   }

   const users = getUsers();

   if (users.some((user) => user.email === email)) {
      signupMessage.style.color = "#DC2626";
      signupMessage.textContent =
         "This email is already registered.";
      return;
   }

   users.push({
      name,
      email,
      password
   });

   localStorage.setItem("bailUsers", JSON.stringify(users));

   signupForm.reset();

   signupMessage.style.color = "#16A34A";
   signupMessage.textContent =
      "Account created! You can now log in.";
});

/* =========================================
   LOGIN FORM
========================================= */

loginForm.addEventListener("submit", (event) => {
   event.preventDefault();

   loginMessage.textContent = "";

   const email = document.getElementById("login-email")
      .value.trim().toLowerCase();

   const password = document.getElementById("login-password").value;

   const isAdmin = email === "admin" && password === "123";

   const user = isAdmin
      ? { name: "Admin" }
      : getUsers().find(
           (item) => item.email === email && item.password === password
        );

   if (user) {
      loginForm.reset();
      isAuthenticated = true;
      updateHeaderAuthUI();
      setViewOnlyMode(false);
      document.body.classList.add("gate-dismissed");
      showPage("home");

      welcomeHeading.textContent = `Welcome Back, ${user.name}!`;
      if (welcomeSubtext) {
         welcomeSubtext.textContent =
            "Welcome back to Bail Elementary School. Click Continue to go to the Home page.";
      }

      openModal(welcomeModal);
   } else {
      loginMessage.style.color = "#DC2626";
      loginMessage.textContent = "Wrong username/email or password.";
   }
});

/* CONTINUE TO HOME PAGE FROM WELCOME GREETING */

if (continueHomeBtn) {
   continueHomeBtn.addEventListener("click", () => {
      closeAllModals();
      document.body.classList.add("gate-dismissed");
      showPage("home");
   });
}

/* LOGOUT */

if (headerLogoutBtn) {
   headerLogoutBtn.addEventListener("click", () => {
      closeAllModals();
      isAuthenticated = false;
      updateHeaderAuthUI();
      setViewOnlyMode(false);
      document.body.classList.remove("gate-dismissed");
      showPage("home");
   });
}

/* =========================================
   NOTICES: RENDER, SEARCH, FILTER & LOCALSTORAGE
========================================= */

const STORAGE_KEY = "bailNotices";
const SEED_VERSION = "v5-eight-notices";
const SEED_VERSION_KEY = "bailNoticesSeedVersion";

const noticeList = document.getElementById("notice-list");
const noticeSearch = document.getElementById("notice-search");
const filterButtons = document.querySelectorAll(".filter-btn");
const noticeForm = document.getElementById("notice-form");
const postMessage = document.getElementById("post-message");

let activeCategory = "All";

/* LOAD NOTICES */

const loadNotices = () => {
   const saved = localStorage.getItem(STORAGE_KEY);
   const savedVersion = localStorage.getItem(SEED_VERSION_KEY);

   if (!saved) {
      localStorage.setItem(
         STORAGE_KEY,
         JSON.stringify(initialNotices)
      );

      localStorage.setItem(SEED_VERSION_KEY, SEED_VERSION);

      return [...initialNotices];
   }

   if (savedVersion !== SEED_VERSION) {
      const parsedSaved = JSON.parse(saved);

      const customNotices = parsedSaved.filter(
         (item) => item.isCustom
      );

      const merged = [...customNotices, ...initialNotices];

      localStorage.setItem(
         STORAGE_KEY,
         JSON.stringify(merged)
      );

      localStorage.setItem(SEED_VERSION_KEY, SEED_VERSION);

      return merged;
   }

   return JSON.parse(saved);
};

let noticesData = loadNotices();

/* SAVE NOTICES */

const saveNotices = (items) => {
   localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

/* DISPLAY NOTICES */

const renderNotices = (items) => {
   noticeList.innerHTML = "";

   if (items.length === 0) {
      noticeList.innerHTML =
         `<p class="empty-notices">No matching notices found.</p>`;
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

/* MULTI-KEYWORD SEARCH + CATEGORY FILTER */

const filterByKeywords = () => {
   const rawQuery = noticeSearch.value.trim().toLowerCase();

   const keywords = rawQuery.split(/[\s,]+/).filter(Boolean);

   const filtered = noticesData.filter((notice) => {
      const matchesCategory =
         activeCategory === "All" || notice.category === activeCategory;

      if (!matchesCategory) {
         return false;
      }

      if (keywords.length === 0) {
         return true;
      }

      const combinedText =
         `${notice.title} ${notice.category} ${notice.date} ${notice.message}`.toLowerCase();

      return keywords.some((keyword) =>
         combinedText.includes(keyword)
      );
   });

   renderNotices(filtered);
};

/* INITIAL DISPLAY */

renderNotices(noticesData);

/* SEARCH & FILTER EVENTS */

noticeSearch.addEventListener("input", filterByKeywords);

filterButtons.forEach((btn) => {
   btn.addEventListener("click", () => {
      activeCategory = btn.dataset.category;

      filterButtons.forEach((item) => {
         item.classList.toggle("active", item === btn);
      });

      filterByKeywords();
   });
});

/* =========================================
   SUBMIT NEW NOTICE
========================================= */

noticeForm.addEventListener("submit", (event) => {
   event.preventDefault();

   if (isViewOnlyMode || !isAuthenticated) {
      postMessage.style.color = "#DC2626";
      postMessage.textContent = "Please log in to post notices.";
      return;
   }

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
   postMessage.textContent =
      "Your notice has been submitted and saved.";
});