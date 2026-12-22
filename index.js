"use strict";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const root = document.documentElement;

const store = {
  get(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, value); } catch {}
  },
  remove(key) {
    try { localStorage.removeItem(key); } catch {}
  },
};

const navLinks = $$('.nav-links a[href^="#"]');

function updateActiveLink() {
  const offset = $("#header").offsetHeight + 100;
  let current = navLinks[0];

  navLinks.forEach((link) => {
    const section = $(link.getAttribute("href"));
    if (section && section.getBoundingClientRect().top <= offset) current = link;
  });

  if (window.innerHeight + window.scrollY >= root.scrollHeight - 5) {
    current = navLinks[navLinks.length - 1];
  }

  navLinks.forEach((link) => link.classList.toggle("active", link === current));
}

const themeButton = $("#theme-toggle-button");

function setTheme(isDark) {
  root.classList.toggle("dark", isDark);
  themeButton.setAttribute("aria-pressed", isDark);
}

setTheme(store.get("theme") !== "light");

themeButton.addEventListener("click", () => {
  const isDark = !root.classList.contains("dark");
  setTheme(isDark);
  store.set("theme", isDark ? "dark" : "light");
});

const filterButtons = $$(".portfolio-filter");
const portfolioItems = $$(".portfolio-item");

const activeClasses = ["active", "bg-linear-to-r", "from-primary", "to-secondary", "text-white"];
const inactiveClasses = [
  "bg-white", "dark:bg-slate-800", "text-slate-600", "dark:text-slate-300",
  "border", "border-slate-300", "dark:border-slate-700",
];

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => {
      const isActive = btn === button;
      activeClasses.forEach((c) => btn.classList.toggle(c, isActive));
      inactiveClasses.forEach((c) => btn.classList.toggle(c, !isActive));
      btn.setAttribute("aria-pressed", isActive);
    });

    const filter = button.dataset.filter;

    portfolioItems.forEach((item) => {
      const show = filter === "all" || item.dataset.category === filter;
      item.style.display = show ? "" : "none";
      if (show) {
        item.animate(
          [{ opacity: 0, transform: "scale(0.9)" }, { opacity: 1, transform: "scale(1)" }],
          { duration: 300, easing: "ease-out" }
        );
      }
    });
  });
});

const carousel = $("#testimonials-carousel");
const cards = $$(".testimonial-card");
const indicators = $$(".carousel-indicator");
let slide = 0;

const perView = () => Math.round(carousel.offsetWidth / cards[0].offsetWidth) || 1;
const maxSlide = () => cards.length - perView();

function showSlide(index) {
  const max = maxSlide();
  slide = index > max ? 0 : index < 0 ? max : index;

  carousel.style.transform = `translateX(${slide * cards[0].offsetWidth}px)`;

  indicators.forEach((dot, i) => {
    const isActive = i === slide;
    dot.hidden = i > max;
    dot.classList.toggle("bg-accent", isActive);
    dot.classList.toggle("bg-slate-400", !isActive);
    dot.classList.toggle("dark:bg-slate-600", !isActive);
    dot.setAttribute("aria-selected", isActive);
  });
}

while (indicators.length < cards.length) {
  const dot = indicators[indicators.length - 1].cloneNode();
  dot.dataset.index = indicators.length;
  dot.setAttribute("aria-label", `التوصية ${indicators.length + 1}`);
  indicators[0].parentElement.append(dot);
  indicators.push(dot);
}

$("#next-testimonial").addEventListener("click", () => showSlide(slide + 1));
$("#prev-testimonial").addEventListener("click", () => showSlide(slide - 1));
indicators.forEach((dot, i) => dot.addEventListener("click", () => showSlide(i)));
window.addEventListener("resize", () => showSlide(Math.min(slide, maxSlide())));

const sidebar = $("#settings-sidebar");
const settingsButton = $("#settings-toggle");

function toggleSidebar(open) {
  sidebar.classList.toggle("translate-x-full", !open);
  sidebar.setAttribute("aria-hidden", !open);
  sidebar.inert = !open;
  settingsButton.setAttribute("aria-expanded", open);
  settingsButton.style.right = open ? "20rem" : "0";
}

toggleSidebar(false);

settingsButton.addEventListener("click", () =>
  toggleSidebar(sidebar.classList.contains("translate-x-full"))
);
$("#close-settings").addEventListener("click", () => toggleSidebar(false));

document.addEventListener("click", (e) => {
  if (!sidebar.contains(e.target) && !settingsButton.contains(e.target)) toggleSidebar(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") toggleSidebar(false);
});

const fontButtons = $$(".font-option");

function setFont(font) {
  document.body.classList.remove("font-alexandria", "font-tajawal", "font-cairo");
  document.body.classList.add(`font-${font}`);

  fontButtons.forEach((btn) => {
    const isActive = btn.dataset.font === font;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-checked", isActive);
  });
}

fontButtons.forEach((btn) =>
  btn.addEventListener("click", () => {
    setFont(btn.dataset.font);
    store.set("font", btn.dataset.font);
  })
);

const themes = [
  ["#6366f1", "#8b5cf6", "#ec4899"],
  ["#3b82f6", "#06b6d4", "#6366f1"],
  ["#10b981", "#14b8a6", "#84cc16"],
  ["#f97316", "#f59e0b", "#ef4444"],
  ["#ef4444", "#f43f5e", "#f97316"],
  ["#ec4899", "#d946ef", "#8b5cf6"],
  ["#06b6d4", "#0ea5e9", "#10b981"],
  ["#8b5cf6", "#a855f7", "#3b82f6"],
];

const colorNames = ["primary", "secondary", "accent"];
const colorsGrid = $("#theme-colors-grid");
let swatches = [];

function markSwatch(index) {
  swatches.forEach((s, i) => {
    s.style.outline = i === index ? "3px solid " + themes[i][0] : "none";
    s.setAttribute("aria-pressed", i === index);
  });
}

function setColors(index) {
  colorNames.forEach((name, i) => root.style.setProperty(`--color-${name}`, themes[index][i]));
  markSwatch(index);
}

swatches = themes.map(([primary, secondary], index) => {
  const swatch = document.createElement("button");
  swatch.type = "button";
  swatch.setAttribute("aria-label", `لون الثيم ${index + 1}`);
  swatch.style.cssText = `width:48px;height:48px;border-radius:50%;cursor:pointer;outline-offset:2px;background:linear-gradient(135deg,${primary},${secondary})`;
  swatch.addEventListener("click", () => {
    setColors(index);
    store.set("colors", index);
  });
  colorsGrid.append(swatch);
  return swatch;
});

setFont(store.get("font") || "tajawal");
const savedColors = store.get("colors");
if (savedColors !== null && themes[savedColors]) setColors(Number(savedColors));
else markSwatch(0);

$("#reset-settings").addEventListener("click", () => {
  store.remove("font");
  store.remove("colors");
  setFont("tajawal");
  colorNames.forEach((name) => root.style.removeProperty(`--color-${name}`));
  markSwatch(0);
});

const scrollButton = $("#scroll-to-top");

function updateScrollButton() {
  const hidden = window.scrollY < 400;
  scrollButton.classList.toggle("opacity-0", hidden);
  scrollButton.classList.toggle("invisible", hidden);
}

scrollButton.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

function onScroll() {
  updateActiveLink();
  updateScrollButton();
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
showSlide(0);