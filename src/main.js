import { deck } from "./content.js";
import { createDrawerResize } from "./drawer-resize.js";
import { openPractice } from "./practice.js";
import { renderPractice } from "./view.js";
import "./styles.css";

const app = document.querySelector("#app");
const connectDrawerResize = createDrawerResize(app);
const practice = openPractice(deck, () => window.localStorage);
let sheetOpen = false;
let sheetSection = "toolbox";
let hintOpen = false;

function showStorageWarning() {
  const status = app.querySelector("#storage-warning");
  const warning = practice.warning;
  if (status.textContent !== warning) status.textContent = warning;
  status.hidden = !warning;
}

function render(focusTarget, scrollIntoView = false) {
  app.innerHTML = renderPractice(practice.view({ showHint: hintOpen }), { sheetOpen, sheetSection, hintOpen });
  connectDrawerResize();
  showStorageWarning();
  if (focusTarget) {
    app.querySelector(focusTarget)?.focus({ preventScroll: !scrollIntoView });
  }
}

function newScreen() {
  hintOpen = false;
  sheetOpen = false;
  window.scrollTo(0, 0);
  render(practice.view().active ? "#problem-title" : "#practice-heading");
}

function revealSheet(nextOpen) {
  sheetOpen = nextOpen;
  render(
    nextOpen ? "#cheat-sheet-heading" : '[data-action="sheet"]',
    nextOpen && window.matchMedia("(max-width: 900px)").matches,
  );
}

app.addEventListener("input", (event) => {
  const { approach, field } = event.target.dataset;
  if (approach && field && practice.editField(approach, field, event.target.value)) {
    showStorageWarning();
  }
});

app.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  switch (button.dataset.action) {
    case "sheet":
      revealSheet(!sheetOpen);
      break;
    case "close-sheet":
      revealSheet(false);
      break;
    case "sheet-section":
      if (sheetSection !== button.dataset.section) {
        sheetSection = button.dataset.section;
        render(`[data-section="${sheetSection}"]`);
      }
      break;
    case "hint":
      hintOpen = !hintOpen;
      render(hintOpen ? "#hint-heading" : '[data-action="hint"]', hintOpen);
      break;
    case "check":
      if (practice.check()) {
        hintOpen = false;
        render("#practice-heading", true);
      }
      break;
    case "again":
    case "got-it":
      if (practice.rate(button.dataset.action)) {
        render(`[data-action="${button.dataset.action}"]`);
      }
      break;
    case "retry":
      if (practice.retry()) newScreen();
      break;
    case "next":
      if (practice.next()) newScreen();
      break;
    case "switch-starter":
      if (practice.view().mode === "starter") break;
    // falls through
    case "start-starter":
      practice.startStarter();
      newScreen();
      break;
    case "switch-review":
      if (practice.view().mode === "review") break;
    // falls through
    case "start-review":
      practice.startReview();
      newScreen();
      break;
  }
});

app.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && sheetOpen) {
    event.preventDefault();
    revealSheet(false);
  }
});

render();
