
import { createState } from './state.js';
import {
  decodeImage,
  renderImage,
  exportPNG
} from './canvas.js';

const state = createState();

const imageInput = document.querySelector('#image-input');
const originalCanvas = document.querySelector('#original');
const processedCanvas = document.querySelector('#processed');
const resetButton = document.querySelector('#reset');
const exportButton = document.querySelector('#export');
const status = document.querySelector('#status');

// Enable image selection.
imageInput.disabled = false;

imageInput.addEventListener('change', async () => {
  const file = imageInput.files[0];
  if (!file) return;

  status.textContent = 'Loading image...';

  try {
    const image = await decodeImage(file);
    const workingImage = state.load(image);

    renderImage(originalCanvas, image);
    renderImage(processedCanvas, workingImage);

    resetButton.disabled = false;
    exportButton.disabled = false;

    status.textContent = 'Image loaded successfully.';
  } catch (error) {
    status.textContent = error.message;
  }
});

// Restore the original image.
resetButton.addEventListener('click', () => {
  try {
    const original = state.getOriginal();
    const working = state.reset();

    renderImage(originalCanvas, original);
    renderImage(processedCanvas, working);

    status.textContent = 'Image reset successfully.';
  } catch (error) {
    status.textContent = error.message;
  }
});

// Download the processed image as PNG.
exportButton.addEventListener('click', async () => {
  try {
    const blob = await exportPNG(processedCanvas);
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'processed-image.png';
    link.click();

    URL.revokeObjectURL(url);
    status.textContent = 'PNG export completed.';
  } catch (error) {
    status.textContent = error.message;
  }
});
