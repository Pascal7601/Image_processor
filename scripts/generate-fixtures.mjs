// Deterministically generate the original demo images in assets/.
import { writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';

const W = 320;
const H = 200;

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

function png(pixel) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(W, 0);
  header.writeUInt32BE(H, 4);
  header.set([8, 6, 0, 0, 0], 8); // 8-bit RGBA, no interlace
  const rows = Buffer.alloc(H * (W * 4 + 1)); // filter byte 0 per row
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) rows.set(pixel(x, y), y * (W * 4 + 1) + 1 + x * 4);
  }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]);
}

let seed = 8;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const grey = (v) => [v, v, v, 255];
const inCircle = (x, y) => (x - 220) ** 2 + (y - 100) ** 2 <= 55 ** 2;
const shapes = (x, y, back, fore) =>
  (x >= 40 && x < 130 && y >= 50 && y < 150) || inCircle(x, y) ? fore : back;

const images = {
  // Mid-grey shapes with 8% salt-and-pepper noise: compare blur and sharpen.
  'noise.png': (x, y) => {
    const n = random();
    return grey(n < 0.04 ? 0 : n < 0.08 ? 255 : shapes(x, y, 90, 170));
  },
  // Values confined to 100..155: contrast and equalisation.
  'low-contrast.png': (x, y) => grey(shapes(x, y, 100 + Math.floor((x * 30) / W), 155)),
  // Hard vertical, horizontal and curved edges: Sobel.
  'edges.png': (x, y) => grey(y >= 180 ? (Math.floor(x / 20) % 2) * 255 : shapes(x, y, 0, 255)),
};

for (const [name, pixel] of Object.entries(images)) {
  writeFileSync(new URL(`../assets/${name}`, import.meta.url), png(pixel));
}
