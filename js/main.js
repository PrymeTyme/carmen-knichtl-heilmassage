const navToggle = document.querySelector(".nav-toggle");
const mainNav = document.querySelector("#main-nav");
const sections = document.querySelectorAll(".content-section");
const navLinks = document.querySelectorAll(".main-nav a");
const parallaxLayers = document.querySelectorAll("[data-parallax-speed]");
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const isTouchDevice = window.matchMedia(
  "(hover: none) and (pointer: coarse)",
).matches;

// 60-fps GPU-Parallax (funktioniert ruckelfrei auf Desktop & iOS)
let parallaxTicking = false;

function updateParallax() {
  parallaxTicking = false;
  if (prefersReducedMotion || isTouchDevice) return;

  const vh = window.innerHeight;

  parallaxLayers.forEach((layer) => {
    const parent = layer.parentElement;
    if (!parent || parent.offsetParent === null) return;

    const rect = parent.getBoundingClientRect();
    if (rect.bottom < -120 || rect.top > vh + 120) return;

    const speed = parseFloat(layer.dataset.parallaxSpeed) || 0.5;
    const offset = (vh / 2 - (rect.top + rect.height / 2)) * speed;
    const maxShift = rect.height * 0.3;
    const clamped = Math.max(-maxShift, Math.min(maxShift, offset));

    layer.style.transform = `translate3d(0, ${clamped.toFixed(1)}px, 0)`;
  });
}

function requestParallaxUpdate() {
  if (!parallaxTicking) {
    parallaxTicking = true;
    window.requestAnimationFrame(updateParallax);
  }
}

if (!prefersReducedMotion && !isTouchDevice && parallaxLayers.length > 0) {
  window.addEventListener("scroll", requestParallaxUpdate, { passive: true });
  window.addEventListener("resize", requestParallaxUpdate, { passive: true });
  updateParallax();
}

// Sanftes Einblenden der Massage-Karten beim Scrollen
const styleItems = document.querySelectorAll(".style-item");

if (
  !prefersReducedMotion &&
  "IntersectionObserver" in window &&
  styleItems.length > 0
) {
  styleItems.forEach((item, index) => {
    item.classList.add("reveal-hidden");
    item.style.transitionDelay = `${(index % 2) * 70}ms`;
  });

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove("reveal-hidden");
          entry.target.classList.add("reveal-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" },
  );

  styleItems.forEach((item) => revealObserver.observe(item));
}

// Tab-Navigation
function switchTab(targetId) {
  const cleanId = targetId.replace("#", "");
  const targetSection = document.getElementById(cleanId);

  if (!targetSection) return;

  sections.forEach((sec) => sec.classList.remove("is-active"));
  targetSection.classList.add("is-active");

  navLinks.forEach((link) => {
    link.classList.toggle(
      "active",
      link.getAttribute("href") === `#${cleanId}`,
    );
  });

  window.scrollTo(0, 0);
  requestParallaxUpdate();

  if (mainNav && mainNav.classList.contains("open")) {
    mainNav.classList.remove("open");
    if (navToggle) {
      navToggle.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  }
}

if (navToggle && mainNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    navToggle.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", isOpen);
  });
}

// Klicks auf Hauptmenü und interne Tab-Buttons abfangen
document.querySelectorAll(".main-nav a, [data-tab]").forEach((link) => {
  link.addEventListener("click", (e) => {
    const href = link.getAttribute("href");
    if (href && href.startsWith("#")) {
      e.preventDefault();
      switchTab(href);
    }
  });
});

const yearEl = document.querySelector("#year");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}
