import { initialNotices } from "./notices.js";

/* SPLASH SCREEN */
const splashScreen = document.getElementById("splash-screen");
window.addEventListener("load", () => {
   if (!splashScreen) return;
   setTimeout(() => {
      splashScreen.classList.add("hide");
      setTimeout(() => { splashScreen.style.display = "none"; }, 350);
   }, 1800);
});

/* SIDEBAR TOGGLE */
const sidebarToggle = document.getElementById("sidebar-toggle");
sidebarToggle.addEventListener("click", () => {
   const isHidden = document.body.classList.toggle("sidebar-hidden");
   sidebarToggle.textContent = isHidden ? "☰" : "✕";
   sidebarToggle.setAttribute("aria-expanded", String(!isHidden));
   sidebarToggle.setAttribute("aria-label", isHidden ? "Show navigation" : "Hide navigation");
});

/* PAGE NAVIGATION */
const pageSections = document.querySelectorAll("main > section");
const navigationLinks = document.querySelectorAll(".sidebar-nav a");

const showPage = (pageId) => {
   const selectedPage = document.getElementById(pageId);
   if (!selectedPage || !selectedPage.matches("main > section")) return;

   pageSections.forEach((section) => section.classList.remove("active-page"));
   navigationLinks.forEach((link) => link.classList.remove("active-link"));

   void selectedPage.offsetWidth;
   selectedPage.classList.add("active-page");

   const activeLink = document.querySelector(`.sidebar-nav a[href="#${pageId}"]`);
   if (activeLink) activeLink.classList.add("active-link");

   history.replaceState(null, "", `#${pageId}`);
   window.scrollTo(0, 0);
};

showPage("home");

navigationLinks.forEach((link) => {
   link.addEventListener("click", (event) => {
      event.preventDefault();
      showPage(link.getAttribute("href").substring(1));
   });
});

document.querySelectorAll('a[href="#about"]').forEach((link) => {
   if (!link.closest(".sidebar-nav")) {
      link.addEventListener("click", (event) => {
         event.preventDefault();
         showPage("about");
      });
   }
});

/* DARK / LIGHT MODE */
const themeToggle = document.getElementById("theme-toggle");
const applyTheme = (isDark) => {
   document.body.classList.toggle("dark-mode", isDark);
   themeToggle.textContent = isDark ? "Light Mode" : "Dark Mode";
   localStorage.setItem("bailTheme", isDark ? "dark" : "light");
};
if (localStorage.getItem("bailTheme") === "dark") applyTheme(true);
themeToggle.addEventListener("click", () => {
   applyTheme(!document.body.classList.contains("dark-mode"));
});

/* LOG IN, SIGN UP, WELCOME & DELETE CONFIRM MODALS */
const loginModal = document.getElementById("login-modal");
const signupModal = document.getElementById("signup-modal");
const welcomeModal = document.getElementById("welcome-modal");
const deleteConfirmModal = document.getElementById("delete-confirm-modal");
const deleteConfirmText = document.getElementById("delete-confirm-text");
const cancelDeleteBtn = document.getElementById("cancel-delete-btn");
const confirmDeleteBtn = document.getElementById("confirm-delete-btn");

const openLoginBtn = document.getElementById("open-login-btn");
const openSignupBtn = document.getElementById("open-signup-btn");
const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
const loginMessage = document.getElementById("login-message");
const signupMessage = document.getElementById("signup-message");
const welcomeHeading = document.getElementById("welcome-heading");
const logoutButton = document.getElementById("logout-button");
const backHomeButtons = document.querySelectorAll("[data-back-home]");
const navigationBar = document.querySelector(".navigation-bar");

let pendingDeleteId = null;

const getUsers = () => JSON.parse(localStorage.getItem("bailUsers")) || [];

const closeAllModals = () => {
   loginModal.classList.remove("show");
   signupModal.classList.remove("show");
   welcomeModal.classList.remove("show");
   if (deleteConfirmModal) deleteConfirmModal.classList.remove("show");
   pendingDeleteId = null;

   document.body.classList.remove("modal-open");
   document.documentElement.style.removeProperty("--modal-top");
   document.documentElement.style.removeProperty("--modal-bottom");
   document.documentElement.style.removeProperty("--navigation-top");
};

const updateModalPosition = () => {
   const header = document.querySelector("header");
   const footer = document.querySelector("footer");
   const headerBottom = header.getBoundingClientRect().bottom;
   const navigationHeight = navigationBar.offsetHeight;
   const footerHeight = footer.offsetHeight;

   document.documentElement.style.setProperty("--navigation-top", `${headerBottom}px`);
   document.documentElement.style.setProperty("--modal-top", `${headerBottom + navigationHeight}px`);
   document.documentElement.style.setProperty("--modal-bottom", `${footerHeight}px`);
};

const openModal = (modal) => {
   closeAllModals();
   document.body.classList.add("modal-open");
   updateModalPosition();
   modal.classList.add("show");
};

window.addEventListener("resize", () => {
   if (document.body.classList.contains("modal-open")) updateModalPosition();
});

openLoginBtn.addEventListener("click", () => {
   loginMessage.textContent = "";
   openModal(loginModal);
});

openSignupBtn.addEventListener("click", () => {
   signupMessage.textContent = "";
   openModal(signupModal);
});

backHomeButtons.forEach((button) => {
   button.addEventListener("click", () => {
      closeAllModals();
      showPage("home");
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
   if (users.some((user) => user.email === email)) {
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
      (item) => item.email === email && item.password === password
   );

   if (user) {
      loginForm.reset();
      welcomeHeading.textContent = `Welcome, ${user.name}!`;
      openModal(welcomeModal);
   } else {
      loginMessage.style.color = "#DC2626";
      loginMessage.textContent = "Wrong email or password.";
   }
});

logoutButton.addEventListener("click", () => {
   closeAllModals();
   showPage("home");
});

/* NOTICES: RENDER, SEARCH, EDIT, DELETE & STORAGE */
const STORAGE_KEY = "bailNotices";
const SEED_VERSION = "v8-complete-week5-week6";
const SEED_VERSION_KEY = "bailNoticesSeedVersion";

const noticeList = document.getElementById("notice-list");
const postedNoticesList = document.getElementById("posted-notices-list");
const noticeSearch = document.getElementById("notice-search");
const noticeForm = document.getElementById("notice-form");
const submitNoticeBtn = document.getElementById("submit-notice-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");
const postMessage = document.getElementById("post-message");

let editingNoticeId = null;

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

const resetPostFormMode = () => {
   editingNoticeId = null;
   noticeForm.reset();
   if (submitNoticeBtn) submitNoticeBtn.textContent = "Submit Notice";
   if (cancelEditBtn) cancelEditBtn.hidden = true;
};

const startEditNotice = (noticeId) => {
   const target = noticesData.find((item) => String(item.id) === String(noticeId));
   if (!target) return;

   editingNoticeId = target.id;
   document.getElementById("title").value = target.title || "";
   document.getElementById("category").value = target.category || "";
   document.getElementById("date").value = target.date || "";
   document.getElementById("message").value = target.message || "";
   document.getElementById("email").value = target.email || "";

   if (submitNoticeBtn) submitNoticeBtn.textContent = "Update Notice";
   if (cancelEditBtn) cancelEditBtn.hidden = false;

   postMessage.style.color = "var(--brand)";
   postMessage.textContent = `Editing "${target.title}". Update the fields and click Update Notice.`;

   showPage("post");
};

const askDeleteNotice = (noticeId) => {
   const target = noticesData.find((item) => String(item.id) === String(noticeId));
   if (!target || !deleteConfirmModal) return;

   pendingDeleteId = target.id;
   if (deleteConfirmText) {
      deleteConfirmText.textContent = `Do you want to delete "${target.title}"?`;
   }
   openModal(deleteConfirmModal);
};

if (cancelDeleteBtn) {
   cancelDeleteBtn.addEventListener("click", () => {
      closeAllModals();
   });
}

if (confirmDeleteBtn) {
   confirmDeleteBtn.addEventListener("click", () => {
      if (pendingDeleteId === null) return;

      const target = noticesData.find((item) => String(item.id) === String(pendingDeleteId));
      noticesData = noticesData.filter((item) => String(item.id) !== String(pendingDeleteId));
      saveNotices(noticesData);

      if (String(editingNoticeId) === String(pendingDeleteId)) {
         resetPostFormMode();
      }

      closeAllModals();
      filterByKeywords();
      renderPostedNotices();

      postMessage.style.color = "#DC2626";
      postMessage.textContent = target ? `Deleted "${target.title}".` : "Notice deleted.";
   });
}

const createNoticeCard = (item, showAuthor = false) => {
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

   if (showAuthor && item.email) {
      const author = document.createElement("p");
      author.className = "notice-author";
      author.textContent = `Submitted by: ${item.email}`;
      card.appendChild(author);
   }

   const actions = document.createElement("div");
   actions.className = "notice-actions";

   const editBtn = document.createElement("button");
   editBtn.type = "button";
   editBtn.className = "edit-notice-btn";
   editBtn.textContent = "Edit";
   editBtn.addEventListener("click", () => startEditNotice(item.id));

   const deleteBtn = document.createElement("button");
   deleteBtn.type = "button";
   deleteBtn.className = "delete-notice-btn";
   deleteBtn.textContent = "Delete";
   deleteBtn.addEventListener("click", () => askDeleteNotice(item.id));

   actions.append(editBtn, deleteBtn);
   card.appendChild(actions);

   return card;
};

const renderNotices = (items) => {
   noticeList.innerHTML = "";

   if (items.length === 0) {
      noticeList.innerHTML = `<p class="empty-notices">No matching notices found.</p>`;
      return;
   }

   items.forEach((item) => noticeList.appendChild(createNoticeCard(item)));
};

const renderPostedNotices = () => {
   if (!postedNoticesList) return;

   const customPosts = noticesData.filter((item) => item.isCustom);
   postedNoticesList.innerHTML = "";

   if (customPosts.length === 0) {
      postedNoticesList.innerHTML = `<p class="empty-notices">No notices posted yet. Submit the form above to see your post here.</p>`;
      return;
   }

   customPosts.forEach((item) => postedNoticesList.appendChild(createNoticeCard(item, true)));
};

const filterByKeywords = () => {
   const keywords = noticeSearch.value.trim().toLowerCase().split(/[\s,]+/).filter(Boolean);

   if (keywords.length === 0) {
      renderNotices(noticesData);
      return;
   }

   const filtered = noticesData.filter((notice) => {
      const combinedText = `${notice.title} ${notice.category} ${notice.date} ${notice.message}`.toLowerCase();
      return keywords.some((keyword) => combinedText.includes(keyword));
   });

   renderNotices(filtered);
};

renderNotices(noticesData);
renderPostedNotices();

noticeSearch.addEventListener("input", filterByKeywords);

if (cancelEditBtn) {
   cancelEditBtn.addEventListener("click", () => {
      resetPostFormMode();
      postMessage.textContent = "";
   });
}

noticeForm.addEventListener("submit", (event) => {
   event.preventDefault();

   const title = document.getElementById("title").value.trim();
   const category = document.getElementById("category").value;
   const date = document.getElementById("date").value;
   const message = document.getElementById("message").value.trim();
   const email = document.getElementById("email").value.trim();

   if (editingNoticeId !== null) {
      noticesData = noticesData.map((item) =>
         String(item.id) === String(editingNoticeId)
            ? { ...item, title, category, date, message, email }
            : item
      );

      saveNotices(noticesData);
      filterByKeywords();
      renderPostedNotices();
      resetPostFormMode();

      postMessage.style.color = "#16A34A";
      postMessage.textContent = "Your notice has been updated.";
      return;
   }

   const newNotice = {
      id: Date.now(),
      title,
      category,
      date,
      message,
      email,
      isCustom: true
   };

   noticesData = [newNotice, ...noticesData];
   saveNotices(noticesData);
   filterByKeywords();
   renderPostedNotices();
   resetPostFormMode();

   postMessage.style.color = "#16A34A";
   postMessage.textContent = "Your notice has been submitted and displayed below.";
});