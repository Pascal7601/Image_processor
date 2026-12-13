// WB-02: Operation controls, status feedback and control state.

const OPERATIONS = {
  grayscale: {
    label: "Grayscale",
    params: [],
  },

  threshold: {
    label: "Threshold",
    params: [
      {
        key: "threshold",
        label: "Threshold",
        min: 0,
        max: 255,
        step: 1,
        value: 128,
        integer: true,
      },
    ],
  },

  brightness: {
    label: "Brightness",
    params: [
      {
        key: "amount",
        label: "Amount",
        min: -100,
        max: 100,
        step: 1,
        value: 0,
      },
    ],
  },

  contrast: {
    label: "Contrast",
    params: [
      {
        key: "factor",
        label: "Factor",
        min: 0,
        max: 3,
        step: 0.1,
        value: 1,
      },
    ],
  },

  gaussianBlur: {
    label: "Gaussian blur",
    params: [],
    kernel: {
      weights: [1, 2, 1, 2, 4, 2, 1, 2, 1],
      divisor: 16,
    },
  },

  sharpen: {
    label: "Sharpen",
    params: [],
    kernel: {
      weights: [0, -1, 0, -1, 5, -1, 0, -1, 0],
      divisor: 1,
    },
  },

  sobel: {
    label: "Sobel edges",
    params: [],
  },

  equalize: {
    label: "Histogram equalisation",
    params: [],
  },
};

const state = {
  ready: false,
  busy: false,
};

const info = {
  width: null,
  height: null,
  elapsedMs: null,
};

let callbacks = {};
let available = new Set();
let binding;

const $ = (id) => document.getElementById(id);

const hasHandler = (name) => typeof callbacks[name] === "function";

const selectedOperation = () => {
  const id = $("operation").value;

  return available.has(id) ? OPERATIONS[id] : null;
};

// ========================================
// Status and application information
// ========================================

export function setStatus(message, isError = false) {
  const el = $("status");

  el.textContent = isError ? `Error: ${message}` : message;

  el.classList.toggle("error", isError);
}

export function setReady(flag) {
  state.ready = Boolean(flag);

  updateControls();
}

export function setInfo({ width, height, elapsedMs } = {}) {
  if (width !== undefined) {
    info.width = width;
  }

  if (height !== undefined) {
    info.height = height;
  }

  if (elapsedMs !== undefined) {
    info.elapsedMs = elapsedMs;
  }

  const size =
    info.width && info.height ? `${info.width}×${info.height} px` : "—";

  const time = info.elapsedMs == null ? "—" : `${info.elapsedMs.toFixed(1)} ms`;

  $("info").textContent = `Size: ${size} · Time: ${time}`;
}

// ========================================
// Control availability
// ========================================

function updateControls() {
  const ready = state.ready && !state.busy;

  const canApply = ready && hasHandler("onApply") && available.size > 0;

  $("image-input").disabled = state.busy || !hasHandler("onLoad");

  $("sample").disabled = state.busy || !hasHandler("onSample");

  $("reset").disabled = !ready || !hasHandler("onReset");

  $("export").disabled = !ready || !hasHandler("onExport");

  $("operation").disabled = !canApply;

  $("apply").disabled = !canApply || !selectedOperation();

  for (const input of $("parameters").querySelectorAll("input")) {
    input.disabled = !canApply;
  }
}

// ========================================
// Dynamic operation parameters
// ========================================

function renderParameters(def) {
  const box = $("parameters");

  box.replaceChildren();

  for (const p of def?.params ?? []) {
    const wrap = document.createElement("div");

    wrap.className = "param";

    const label = document.createElement("label");

    label.htmlFor = `param-${p.key}`;

    label.textContent = `${p.label} (${p.min} to ${p.max})`;

    const input = document.createElement("input");

    input.type = "number";
    input.id = label.htmlFor;
    input.min = p.min;
    input.max = p.max;
    input.step = p.step;
    input.value = p.value;

    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();

        return handleApply();
      }
    });

    wrap.append(label, input);
    box.append(wrap);
  }
}

// ========================================
// Kernel visualisation
// ========================================

function renderKernel(def) {
  const view = $("kernel-view");

  view.replaceChildren();

  view.hidden = !def?.kernel;

  if (!def?.kernel) return;

  const { weights, divisor } = def.kernel;

  const grid = document.createElement("div");

  grid.className = "kernel-grid";

  grid.setAttribute("role", "img");

  grid.setAttribute(
    "aria-label",
    `${def.label} kernel: ${weights.join(", ")}, divisor ${divisor}`,
  );

  for (const weight of weights) {
    const cell = document.createElement("span");

    cell.textContent = String(weight);

    grid.append(cell);
  }

  const note = document.createElement("span");

  note.textContent = `÷ ${divisor}`;

  view.append(grid, note);
}

// ========================================
// Parameter validation
// ========================================

function readOptions(def) {
  const options = {};

  for (const p of def.params) {
    const raw = $(`param-${p.key}`).value.trim();

    const value = Number(raw);

    if (raw === "" || !Number.isFinite(value)) {
      throw new Error(`${p.label} must be a number.`);
    }

    if (value < p.min || value > p.max) {
      throw new Error(`${p.label} must be between ${p.min} and ${p.max}.`);
    }

    if (p.integer && !Number.isInteger(value)) {
      throw new Error(`${p.label} must be a whole number.`);
    }

    options[p.key] = value;
  }

  return options;
}

// ========================================
// Shared asynchronous action handler
// ========================================

async function runAction(
  name,
  args,
  {
    pending,
    success,
    requiresImage = false,
    clearTiming = false,
    measure = false,
  },
) {
  if (state.busy || !hasHandler(name) || (requiresImage && !state.ready)) {
    return;
  }

  state.busy = true;

  updateControls();
  setStatus(pending);

  const start = performance.now();

  try {
    await callbacks[name](...args);

    if (measure) {
      setInfo({
        elapsedMs: performance.now() - start,
      });
    } else if (clearTiming) {
      setInfo({
        elapsedMs: null,
      });
    }

    setStatus(success);
  } catch (error) {
    setStatus(error?.message || String(error), true);
  } finally {
    state.busy = false;

    updateControls();
  }
}

// ========================================
// Apply image-processing operation
// ========================================

function handleApply() {
  const id = $("operation").value;

  const def = selectedOperation();

  if (!def || !state.ready || state.busy || !hasHandler("onApply")) {
    return;
  }

  let options;

  try {
    options = readOptions(def);
  } catch (error) {
    setStatus(error.message, true);

    return;
  }

  return runAction("onApply", [id, options], {
    pending: `Applying ${def.label}…`,
    success: `${def.label} applied.`,
    requiresImage: true,
    measure: true,
  });
}

// ========================================
// Bind application callbacks
// ========================================

export function bindUI(
  handlers = {},
  { availableOperations = Object.keys(OPERATIONS) } = {},
) {
  if (state.busy) {
    throw new Error("Cannot rebind UI during an operation.");
  }

  // Remove previously registered event listeners.
  binding?.abort();

  binding = new AbortController();

  const listen = (id, event, fn) =>
    $(id).addEventListener(event, fn, {
      signal: binding.signal,
    });

  callbacks = handlers;

  state.ready = false;

  available = new Set(
    availableOperations.filter((id) => Object.hasOwn(OPERATIONS, id)),
  );

  for (const option of $("operation").options) {
    option.disabled = option.value !== "" && !available.has(option.value);
  }

  $("operation").value = "";

  // Load local image.
  listen("image-input", "change", () => {
    const input = $("image-input");

    const file = input.files?.[0];

    input.value = "";

    if (!file) return;

    return runAction("onLoad", [file], {
      pending: `Loading ${file.name}…`,
      success: "Image loaded.",
      clearTiming: true,
    });
  });

  // Load sample image.
  listen("sample", "click", () =>
    runAction("onSample", [], {
      pending: "Loading sample…",
      success: "Sample loaded.",
      clearTiming: true,
    }),
  );

  // Reset working image.
  listen("reset", "click", () =>
    runAction("onReset", [], {
      pending: "Resetting image…",
      success: "Image reset.",
      requiresImage: true,
      clearTiming: true,
    }),
  );

  // Export processed image.
  listen("export", "click", () =>
    runAction("onExport", [], {
      pending: "Exporting PNG…",
      success: "PNG exported.",
      requiresImage: true,
    }),
  );

  // Apply selected operation.
  listen("apply", "click", handleApply);

  // Update parameters when the operation changes.
  listen("operation", "change", () => {
    renderParameters(selectedOperation());

    renderKernel(selectedOperation());

    updateControls();
  });

  renderParameters(null);

  renderKernel(null);

  setInfo({
    width: null,
    height: null,
    elapsedMs: null,
  });

  updateControls();
}
