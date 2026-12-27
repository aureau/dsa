const WIDTH_KEY = "dsa-practice.cheat-sheet-width";
const KEYBOARD_STEP = 24;

function readWidth() {
  try {
    const width = Number(window.localStorage.getItem(WIDTH_KEY));
    return Number.isFinite(width) && width > 0 ? width : null;
  } catch {
    return null;
  }
}

function saveWidth(width) {
  try {
    if (width === null) window.localStorage.removeItem(WIDTH_KEY);
    else window.localStorage.setItem(WIDTH_KEY, String(width));
  } catch {
    // The drawer still resizes for this session when storage is unavailable.
  }
}

export function createDrawerResize(app) {
  let preferredWidth = readWidth();
  let updateHandle = null;
  const observer = new ResizeObserver(() => updateHandle?.());

  return function connect() {
    observer.disconnect();
    updateHandle = null;

    const workspace = app.querySelector(".workspace.with-reference");
    if (!workspace) return;

    const handle = workspace.querySelector(".reference-resize");
    const drawer = workspace.querySelector("#cheat-sheet");
    if (!handle || !drawer) return;
    let drag = null;

    function bounds() {
      const style = getComputedStyle(workspace);
      const min = parseFloat(style.getPropertyValue("--drawer-min"));
      const gap = parseFloat(style.getPropertyValue("--splitter-gap"));
      const reserved = parseFloat(style.getPropertyValue("--problem-min")) +
        parseFloat(style.getPropertyValue("--practice-min")) + 2 * gap;
      const max = Math.floor(workspace.getBoundingClientRect().width - reserved);
      return { min, max: Math.max(min, max) };
    }

    function currentWidth() {
      return Math.round(drawer.getBoundingClientRect().width);
    }

    updateHandle = () => {
      if (handle.getClientRects().length === 0) return;
      const { min, max } = bounds();
      const width = currentWidth();
      handle.setAttribute("aria-valuemin", String(min));
      handle.setAttribute("aria-valuemax", String(max));
      handle.setAttribute("aria-valuenow", String(width));
      handle.setAttribute("aria-valuetext", `${width} pixels wide`);
    };

    function applyWidth() {
      if (preferredWidth === null) workspace.style.removeProperty("--drawer-width");
      else workspace.style.setProperty("--drawer-width", `${preferredWidth}px`);
      updateHandle();
    }

    function resizeTo(width) {
      const { min, max } = bounds();
      preferredWidth = Math.min(max, Math.max(min, Math.round(width)));
      applyWidth();
    }

    function reset() {
      preferredWidth = null;
      applyWidth();
      saveWidth(preferredWidth);
    }

    handle.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || drag) return;
      event.preventDefault();
      handle.focus({ preventScroll: true });
      handle.setPointerCapture(event.pointerId);
      drag = { id: event.pointerId, start: event.clientX, width: currentWidth(), changed: false };
      handle.classList.add("dragging");
    });

    handle.addEventListener("pointermove", (event) => {
      if (event.pointerId !== drag?.id || (event.clientX === drag.start && !drag.changed)) return;
      resizeTo(drag.width + drag.start - event.clientX);
      drag.changed = true;
    });

    handle.addEventListener("lostpointercapture", (event) => {
      if (event.pointerId !== drag?.id) return;
      if (drag.changed) saveWidth(preferredWidth);
      drag = null;
      handle.classList.remove("dragging");
    });

    handle.addEventListener("dblclick", reset);
    handle.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        reset();
        return;
      }

      const { min, max } = bounds();
      let width = currentWidth();
      switch (event.key) {
        case "ArrowLeft": width += KEYBOARD_STEP; break;
        case "ArrowRight": width -= KEYBOARD_STEP; break;
        case "Home": width = min; break;
        case "End": width = max; break;
        default: return;
      }

      event.preventDefault();
      resizeTo(width);
      saveWidth(preferredWidth);
    });

    applyWidth();
    observer.observe(workspace);
  };
}
