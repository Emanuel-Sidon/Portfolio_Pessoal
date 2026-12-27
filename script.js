"use strict";

const portfolio = document.querySelector(".portfolio");
const sections = [...document.querySelectorAll("main > section[id]")];
const navigation = document.querySelector("#menu-principal");
const menuButton = document.querySelector(".menu-button");
const motionButton = document.querySelector("#alternar-movimento");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const portrait = document.querySelector(".base-photo");
const tiles = document.querySelector(".image-tiles");

function setMenu(open) {
  navigation.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
}

menuButton.addEventListener("click", () => {
  setMenu(menuButton.getAttribute("aria-expanded") === "false");
  if (navigation.classList.contains("open"))
    navigation.querySelector("a").focus();
});
navigation.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || !navigation.classList.contains("open")) return;
  setMenu(false);
  const target = document.querySelector(link.hash);
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.classList.contains("open")) {
    setMenu(false);
    menuButton.focus();
  }
});
window
  .matchMedia("(max-width: 760px)")
  .addEventListener("change", () => setMenu(false));

function preparePortrait() {
  if (tiles.childElementCount) return;
  const grid = document.createDocumentFragment();
  const columns = 6;
  for (let index = 0; index < columns ** 2; index++) {
    const tile = document.createElement("div");
    const column = index % columns;
    const row = Math.floor(index / columns);
    tile.className = "image-tile";
    tile.style.setProperty("--tile-delay", ((index * 7) % 36) * 0.023 + "s");
    tile.style.setProperty("--tile-x", (column - 2.5) * 80 + "px");
    tile.style.setProperty("--tile-y", (row - 2.5) * 65 + "px");
    const detail = new Image();
    detail.alt = "";
    detail.src = portrait.src;
    detail.style.left = -column * 100 + "%";
    detail.style.top = -row * 100 + "%";
    tile.append(detail);
    grid.append(tile);
  }
  tiles.append(grid);
}

function setMotion(enabled) {
  if (enabled) preparePortrait();
  portfolio.classList.toggle("motion-on", enabled);
  portfolio.classList.toggle("motion-off", !enabled);
  motionButton.setAttribute("aria-pressed", String(!enabled));
  motionButton.textContent = enabled ? "Pausar animações" : "Ativar animações";
}

setMotion(!motionPreference.matches);
motionPreference.addEventListener("change", (event) =>
  setMotion(!event.matches),
);
motionButton.addEventListener("click", () =>
  setMotion(portfolio.classList.contains("motion-off")),
);
document.querySelector("#repetir-entrada").addEventListener("click", () => {
  document.querySelector("#inicio").scrollIntoView();
  if (!portfolio.classList.contains("motion-on")) return;
  for (const animation of document
    .querySelector("#inicio")
    .getAnimations({ subtree: true })) {
    animation.currentTime = 0;
  }
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add("visible");
      revealObserver.unobserve(target);
    }
  },
  { threshold: 0.12 },
);
document
  .querySelectorAll(".reveal")
  .forEach((element) => revealObserver.observe(element));
const sectionObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries)
      entry.target.classList.toggle("section-in-view", entry.isIntersecting);
  },
  { rootMargin: "0px 0px -4% 0px" },
);
sections.forEach((section) => sectionObserver.observe(section));
portfolio.classList.add("is-ready");

const navLinks = [...navigation.querySelectorAll("a")];
let currentSection;
let scrollPending = false;
function updateScroll() {
  const scrollRange = document.documentElement.scrollHeight - innerHeight;
  portfolio.style.setProperty(
    "--progress",
    (scrollRange > 0 ? (scrollY / scrollRange) * 100 : 0) + "%",
  );
  const active = sections.findLast(
    (section) => section.getBoundingClientRect().top <= innerHeight * 0.4,
  );
  if (active !== currentSection) {
    for (const link of navLinks) {
      const selected = link.hash === "#" + active?.id;
      link.classList.toggle("active", selected);
      if (selected) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
    currentSection = active;
  }
  scrollPending = false;
}
function scheduleScroll() {
  if (scrollPending) return;
  scrollPending = true;
  requestAnimationFrame(updateScroll);
}
window.addEventListener("scroll", scheduleScroll, { passive: true });
window.addEventListener("resize", scheduleScroll);
updateScroll();

const dialog = document.querySelector("#detalhe-projeto");
document.querySelector(".project-grid").addEventListener("click", (event) => {
  const trigger = event.target.closest(".project-action");
  if (!trigger) return;
  const card = trigger.closest(".project-card");
  dialog.querySelector("h2").textContent = trigger.textContent.trim();
  dialog.querySelector("#descricao-conceito").textContent = card.querySelector(
    ".project-description",
  ).textContent;
  const technologies = card
    .querySelector(".project-tech")
    .textContent.trim()
    .split(" / ");
  dialog.querySelector(".tags").replaceChildren(
    ...technologies.map((name) => {
      const tag = document.createElement("span");
      tag.textContent = name;
      return tag;
    }),
  );
  dialog.showModal();
});
dialog.addEventListener("click", (event) => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  )
    dialog.close();
});

document.querySelector("footer time").textContent = new Date().getFullYear();
