// WB-02: operation controls, status feedback and control state.
// Exports follow docs/architecture.md: bindUI, setStatus, setReady (plus setInfo).

const OPERATIONS = {
  grayscale: { label: 'Grayscale', params: [] },
  threshold: {
    label: 'Threshold',
    params: [{ key: 'threshold', label: 'Threshold', min: 0, max: 255, step: 1, value: 128, integer: true }],
  },
  brightness: {
    label: 'Brightness',
    params: [{ key: 'amount', label: 'Amount', min: -100, max: 100, step: 1, value: 0 }],
  },
  contrast: {
    label: 'Contrast',
    params: [{ key: 'factor', label: 'Factor', min: 0, max: 3, step: 0.1, value: 1 }],
  },
  gaussianBlur: {
    label: 'Gaussian blur',
    params: [],
    kernel: { weights: [1, 2, 1, 2, 4, 2, 1, 2, 1], divisor: 16 },
  },
  sharpen: {
    label: 'Sharpen',
    params: [],
    // TODO: confirm these numbers with M7 (owner of sharpen.js).
    kernel: { weights: [0, -1, 0, -1, 5, -1, 0, -1, 0], divisor: 1 },
  },
  sobel: { label: 'Sobel edges', params: [] },
  equalize: { label: 'Histogram equalisation', params: [] },
};

const state = { ready: false, busy: false };
const info = { width: null, height: null, elapsedMs: null };
let callbacks = {};

const $ = (id) => document.getElementById(id);

export function setStatus(message, isError = false) {
  const el = $('status');
  if (!el) return;
  el.textContent = isError ? `Error: ${message}` : message;
  el.classList.toggle('error', isError);
}

export function setReady(flag) {
  state.ready = Boolean(flag);
  updateControls();
}

export function setInfo({ width, height, elapsedMs } = {}) {
  if (width !== undefined) info.width = width;
  if (height !== undefined) info.height = height;
  if (elapsedMs !== undefined) info.elapsedMs = elapsedMs;
  renderInfo();
}

function renderInfo() {
  const el = $('info');
  if (!el) return;
  const size = info.width && info.height ? `${info.width}×${info.height} px` : '—';
  const time = info.elapsedMs == null ? '—' : `${info.elapsedMs.toFixed(1)} ms`;
  el.textContent = `Size: ${size} · Time: ${time}`;
}

function updateControls() {
  const hasOperation = Boolean(OPERATIONS[$('operation').value]);
  const available = state.ready && !state.busy;
  $('operation').disabled = !available;
  $('apply').disabled = !available || !hasOperation;
  $('reset').disabled = !available;
  $('export').disabled = !available;
}

function renderParameters(def) {
  const box = $('parameters');
  box.replaceChildren();
  if (!def) return;
  for (const p of def.params) {
    const wrap = document.createElement('div');
    wrap.className = 'param';
    const label = document.createElement('label');
    label.htmlFor = `param-${p.key}`;
    label.textContent = `${p.label} (${p.min} to ${p.max})`;
    const input = document.createElement('input');
    input.type = 'number';
    input.id = `param-${p.key}`;
    input.min = p.min;
    input.max = p.max;
    input.step = p.step;
    input.value = p.value;
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') handleApply();
    });
    wrap.append(label, input);
    box.append(wrap);
  }
}

function renderKernel(def) {
  const view = $('kernel-view');
  view.replaceChildren();
  if (!def || !def.kernel) {
    view.hidden = true;
    return;
  }
  const { weights, divisor } = def.kernel;
  const grid = document.createElement('div');
  grid.className = 'kernel-grid';
  grid.setAttribute('role', 'img');
  grid.setAttribute('aria-label', `${def.label} kernel: ${weights.join(', ')}, divisor ${divisor}`);
  for (const w of weights) {
    const cell = document.createElement('span');
    cell.textContent = String(w);
    grid.append(cell);
  }
  const note = document.createElement('span');
  note.textContent = `÷ ${divisor}`;
  view.append(grid, note);
  view.hidden = false;
}

function readOptions(def) {
  const options = {};
  for (const p of def.params) {
    const raw = $(`param-${p.key}`).value.trim();
    const value = Number(raw);
    if (raw === '' || !Number.isFinite(value)) throw new Error(`${p.label} must be a number.`);
    if (value < p.min || value > p.max) throw new Error(`${p.label} must be between ${p.min} and ${p.max}.`);
    if (p.integer && !Number.isInteger(value)) throw new Error(`${p.label} must be a whole number.`);
    options[p.key] = value;
  }
  return options;
}

async function run(name, ...args) {
  if (typeof callbacks[name] !== 'function') {
    throw new Error(`${name} is not connected yet.`);
  }
  return callbacks[name](...args);
}

async function handleApply() {
  const id = $('operation').value;
  const def = OPERATIONS[id];
  if (!def || !state.ready || state.busy) return;
  let options;
  try {
    options = readOptions(def);
  } catch (error) {
    setStatus(error.message, true);
    return;
  }
  state.busy = true;
  updateControls();
  const start = performance.now();
  try {
    await run('onApply', id, options);
    setInfo({ elapsedMs: performance.now() - start });
    setStatus(`${def.label} applied.`);
  } catch (error) {
    setStatus(error.message || 'The operation failed.', true);
  } finally {
    state.busy = false;
    updateControls();
  }
}

async function guarded(name, ...args) {
  try {
    await run(name, ...args);
  } catch (error) {
    setStatus(error.message || 'Something went wrong.', true);
  }
}

export function bindUI(handlers = {}) {
  callbacks = handlers;

  const fileInput = $('image-input');
  fileInput.disabled = false;
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    setStatus(`Loading ${file.name}…`);
    await guarded('onLoad', file);
    fileInput.value = '';
  });

  $('sample').disabled = false;
  $('sample').addEventListener('click', () => guarded('onSample'));
  $('reset').addEventListener('click', async () => {
    await guarded('onReset');
    setInfo({ elapsedMs: null });
  });
  $('export').addEventListener('click', () => guarded('onExport'));
  $('apply').addEventListener('click', handleApply);

  $('operation').addEventListener('change', () => {
    const def = OPERATIONS[$('operation').value];
    renderParameters(def);
    renderKernel(def);
    updateControls();
  });

  renderInfo();
  updateControls();
}