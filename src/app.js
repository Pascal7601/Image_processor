// WB-01: Application controller and system integration.

import { createState } from "./state.js";

import { decodeImage, renderImage, exportPNG } from "./canvas.js";

import { bindUI, setReady, setInfo, setStatus } from "./ui.js";

import { getOperation, getAvailableOperations } from "./operations/registry.js";

import { attachPixelInspector } from "./pixel-inspector.js";

// ========================================
// Application state
// ========================================

const state = createState();

const $ = (id) => document.getElementById(id);

const originalCanvas = $("original");
const processedCanvas = $("processed");

// ========================================
// Sample images
// ========================================

const samples = ["edges.png", "noise.png", "low-contrast.png"];

let sampleIndex = 0;

// ========================================
// Pixel inspectors
// ========================================

const inspectors = [
  attachPixelInspector(originalCanvas, $("original-pixel"), state.getOriginal),

  attachPixelInspector(processedCanvas, $("processed-pixel"), state.getWorking),
];

function clearInspectors() {
  inspectors.forEach((inspector) => inspector.clear());
}

function refreshInspectors() {
  inspectors.forEach((inspector) => inspector.refresh());
}

// ========================================
// Image rendering
// ========================================

function renderOriginal() {
  const image = state.getOriginal();

  if (image) {
    renderImage(originalCanvas, image);
  }
}

function renderProcessed() {
  const image = state.getWorking();

  if (image) {
    renderImage(processedCanvas, image);
  }
}

// ========================================
// Load image into application state
// ========================================

function loadBuffer(image) {
  state.load(image);

  renderOriginal();
  renderProcessed();

  clearInspectors();

  setInfo({
    width: image.width,
    height: image.height,
    elapsedMs: null,
  });

  setReady(true);
}

// ========================================
// Load local image
// ========================================

async function handleLoad(file) {
  // Decode before replacing application state.
  // Invalid files therefore preserve the current image.
  const image = await decodeImage(file);

  loadBuffer(image);
}

// ========================================
// Load sample image
// ========================================

async function handleSample() {
  const filename = samples[sampleIndex];

  const url = new URL(`../assets/${filename}`, import.meta.url);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Unable to load sample: ${filename}`);
  }

  const blob = await response.blob();

  const file = new File([blob], filename, { type: "image/png" });

  await handleLoad(file);

  // Advance only after successful loading.
  sampleIndex = (sampleIndex + 1) % samples.length;

  $("sample").title = `Next sample: ${samples[sampleIndex]}`;
}

// ========================================
// Apply graphics operation
// ========================================

function handleApply(operationId, options = {}) {
  const operation = getOperation(operationId);

  // State commits only a successfully validated result.
  const result = state.apply(operation, options);

  renderImage(processedCanvas, result);

  refreshInspectors();
}

// ========================================
// Reset processed image
// ========================================

function handleReset() {
  const restored = state.reset();

  renderImage(processedCanvas, restored);

  refreshInspectors();
}

// ========================================
// Export processed image
// ========================================

async function handleExport() {
  if (!state.getWorking()) {
    throw new Error("Load an image before exporting.");
  }

  const blob = await exportPNG(processedCanvas);

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = "processed-image.png";

  document.body.appendChild(link);

  try {
    link.click();
  } finally {
    link.remove();

    // Allow the browser to begin downloading
    // before releasing the object URL.
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }
}

// ========================================
// Initialise application
// ========================================

function initialiseApp() {
  bindUI(
    {
      onLoad: handleLoad,
      onSample: handleSample,
      onApply: handleApply,
      onReset: handleReset,
      onExport: handleExport,
    },
    {
      availableOperations: getAvailableOperations(),
    },
  );

  setReady(false);

  $("sample").title = `Next sample: ${samples[sampleIndex]}`;

  setStatus("Workbench ready. Upload an image or load a sample.");
}

initialiseApp();
