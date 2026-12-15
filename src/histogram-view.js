export function renderHistogram(canvas, bins, maxCount) {
  if (!(bins instanceof Uint32Array) || bins.length !== 256) {
    throw new TypeError("Expected 256 histogram bins.");
  }

  const peak = Math.max(...bins);
  const scale = maxCount ?? peak;

  if (!Number.isFinite(scale) || scale < peak || scale < 0) {
    throw new RangeError("Invalid histogram scale.");
  }

  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Canvas is not supported.");
  }

  const { width, height } = canvas;

  ctx.clearRect(0, 0, width, height);

  // Background.
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(0, 0, width, height);

  // Chart grid.
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;

  for (let i = 1; i <= 4; i++) {
    const y = Math.round((height * i) / 5) + 0.5;

    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  if (scale === 0) return;

  // Histogram bars.
  ctx.fillStyle = "#2563eb";

  const barWidth = width / 256;

  for (let i = 0; i < 256; i++) {
    if (bins[i] === 0) continue;

    const barHeight = Math.max(1, Math.round((bins[i] / scale) * height));

    ctx.fillRect(i * barWidth, height - barHeight, barWidth, barHeight);
  }
}
