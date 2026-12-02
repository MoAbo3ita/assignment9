"use strict";

const html = document.documentElement;

/* =========================================================
   1) Active link in the Navbar based on scroll position
   ========================================================= */
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll("main section[id]");
const navbar = document.getElementById("navbar");

function updateActiveLink() {
  const offset = navbar.offsetHeight + 120;
  let currentId = sections[0].id;

  for (const section of sections) {
    if (window.scrollY + offset >= section.offsetTop) {
      currentId = section.id;
    }
  }

  // At the very bottom, the last section may be too short to reach the offset
  const atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
  if (atBottom) currentId = sections[sections.length - 1].id;

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
  });
}

// Mobile menu
const menuToggle = document.getElementById("menu-toggle");
const navLinksBox = document.getElementById("nav-links");
menuToggle.addEventListener("click", () => navLinksBox.classList.toggle("open"));
navLinks.forEach((link) => link.addEventListener("click", () => navLinksBox.classList.remove("open")));

/* =========================================================
   2) Dark / Light theme switch
      dark mode  -> add class "dark" on <html>
      light mode -> remove class "dark"
   ========================================================= */
const themeToggle = document.getElementById("theme-toggle");

function applyTheme(theme) {
  if (theme === "dark") {
    html.classList.add("dark");
  } else {
    html.classList.remove("dark");
  }
}

applyTheme(localStorage.getItem("theme") || "dark");

themeToggle.addEventListener("click", () => {
  const newTheme = html.classList.contains("dark") ? "light" : "dark";
  applyTheme(newTheme);
  localStorage.setItem("theme", newTheme);
});

/* =========================================================
   3) Portfolio Tabs (filter projects) — no Bootstrap
   ========================================================= */
const tabs = document.querySelectorAll("#portfolio-tabs .tab");
const projects = document.querySelectorAll("#projects .project");

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");

    const filter = tab.dataset.filter;
    projects.forEach((project) => {
      const show = filter === "all" || project.dataset.category === filter;
      project.classList.toggle("hidden", !show);
    });
  });
});

/* =========================================================
   4) Testimonials Carousel
   ========================================================= */
const track = document.getElementById("carousel-track");
const slides = track.querySelectorAll(".slide");
const prevBtn = document.getElementById("carousel-prev");
const nextBtn = document.getElementById("carousel-next");
const dotsBox = document.getElementById("carousel-dots");
const carousel = document.getElementById("carousel");

let currentIndex = 0;
let autoPlayTimer = null;

function getSlidesPerView() {
  if (window.innerWidth <= 640) return 1;
  if (window.innerWidth <= 992) return 2;
  return 3;
}

function getMaxIndex() {
  return Math.max(0, slides.length - getSlidesPerView());
}

function buildDots() {
  dotsBox.innerHTML = "";
  for (let i = 0; i <= getMaxIndex(); i++) {
    const dot = document.createElement("button");
    dot.setAttribute("aria-label", `الشريحة ${i + 1}`);
    dot.addEventListener("click", () => {
      goToSlide(i);
      restartAutoPlay();
    });
    dotsBox.appendChild(dot);
  }
}

function goToSlide(index) {
  currentIndex = Math.min(Math.max(index, 0), getMaxIndex());

  // The page is RTL, so the next slides sit to the LEFT -> move the track to the right (+)
  const direction = html.dir === "rtl" ? 1 : -1;
  const step = 100 / getSlidesPerView();
  track.style.transform = `translateX(${direction * currentIndex * step}%)`;

  prevBtn.disabled = currentIndex === 0;
  nextBtn.disabled = currentIndex === getMaxIndex();
  dotsBox.querySelectorAll("button").forEach((dot, i) => {
    dot.classList.toggle("active", i === currentIndex);
  });
}

function nextSlide() {
  goToSlide(currentIndex >= getMaxIndex() ? 0 : currentIndex + 1);
}

function startAutoPlay() {
  autoPlayTimer = setInterval(nextSlide, 5000);
}

function restartAutoPlay() {
  clearInterval(autoPlayTimer);
  startAutoPlay();
}

nextBtn.addEventListener("click", () => {
  goToSlide(currentIndex + 1);
  restartAutoPlay();
});
prevBtn.addEventListener("click", () => {
  goToSlide(currentIndex - 1);
  restartAutoPlay();
});

carousel.addEventListener("mouseenter", () => clearInterval(autoPlayTimer));
carousel.addEventListener("mouseleave", restartAutoPlay);

let lastPerView = getSlidesPerView();
window.addEventListener("resize", () => {
  if (getSlidesPerView() !== lastPerView) {
    lastPerView = getSlidesPerView();
    buildDots();
  }
  goToSlide(currentIndex);
});

buildDots();
goToSlide(0);
startAutoPlay();

/* =========================================================
   5) Settings Sidebar — change theme colors & font
   ========================================================= */
const settings = document.getElementById("settings");
const overlay = document.getElementById("overlay");
const fontButtons = document.querySelectorAll(".font-btn");
const swatches = document.querySelectorAll(".swatch");

const DEFAULTS = { font: "Tajawal", primary: "#6366f1", secondary: "#8b5cf6" };

function openSettings() {
  settings.classList.add("open");
  overlay.classList.add("show");
  settings.setAttribute("aria-hidden", "false");
}

function closeSettings() {
  settings.classList.remove("open");
  overlay.classList.remove("show");
  settings.setAttribute("aria-hidden", "true");
}

document.getElementById("settings-toggle").addEventListener("click", openSettings);
document.getElementById("settings-close").addEventListener("click", closeSettings);
overlay.addEventListener("click", closeSettings);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeSettings();
});

// Paint every swatch with its own gradient
swatches.forEach((s) => {
  s.style.background = `linear-gradient(135deg, ${s.dataset.primary}, ${s.dataset.secondary})`;
});

function applyFont(font) {
  html.style.setProperty("--font", `"${font}", sans-serif`);
  fontButtons.forEach((b) => b.classList.toggle("active", b.dataset.font === font));
}

function applyColors(primary, secondary) {
  html.style.setProperty("--primary", primary);
  html.style.setProperty("--secondary", secondary);
  swatches.forEach((s) => s.classList.toggle("active", s.dataset.primary === primary));
}

fontButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    applyFont(btn.dataset.font);
    localStorage.setItem("font", btn.dataset.font);
  });
});

swatches.forEach((sw) => {
  sw.addEventListener("click", () => {
    applyColors(sw.dataset.primary, sw.dataset.secondary);
    localStorage.setItem("colors", JSON.stringify({ primary: sw.dataset.primary, secondary: sw.dataset.secondary }));
  });
});

document.getElementById("settings-reset").addEventListener("click", () => {
  localStorage.removeItem("font");
  localStorage.removeItem("colors");
  applyFont(DEFAULTS.font);
  applyColors(DEFAULTS.primary, DEFAULTS.secondary);
});

// Load saved settings
applyFont(localStorage.getItem("font") || DEFAULTS.font);
const savedColors = JSON.parse(localStorage.getItem("colors") || "null");
applyColors(savedColors?.primary || DEFAULTS.primary, savedColors?.secondary || DEFAULTS.secondary);

/* =========================================================
   6) Scroll To Top button
   ========================================================= */
const toTopBtn = document.getElementById("to-top");

function toggleToTop() {
  toTopBtn.classList.toggle("show", window.scrollY > 400);
}

toTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ---------- One scroll listener for everything ---------- */
window.addEventListener("scroll", () => {
  updateActiveLink();
  toggleToTop();
});

updateActiveLink();
toggleToTop();

// After a reload the browser restores the old scroll position (and fonts/layout settle) after this script runs
window.addEventListener("load", () => {
  updateActiveLink();
  toggleToTop();
});
window.addEventListener("resize", updateActiveLink);

document.getElementById("year").textContent = new Date().getFullYear();
