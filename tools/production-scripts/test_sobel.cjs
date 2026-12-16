const fs = require('fs');
const path = require('path');
const jpeg = require('jpeg-js');

const inPath = path.join(__dirname, 'EDITORIAL_LIBRARY', 'VIDEO_FRAMES_CRIACAO', 'frame_315s.jpg');
const outPath = path.join(__dirname, 'EDITORIAL_LIBRARY', 'test_sobel_lineart.jpg');

const jpegData = fs.readFileSync(inPath);
const raw = jpeg.decode(jpegData, { useTArray: true });
const w = raw.width;
const h = raw.height;

// 1. Convert to grayscale buffer
const gray = new Uint8Array(w * h);
for (let i = 0; i < w * h; i++) {
  const r = raw.data[i * 4];
  const g = raw.data[i * 4 + 1];
  const b = raw.data[i * 4 + 2];
  gray[i] = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
}

// 2. Sobel edge detection
const edges = new Uint8Array(w * h);
const THRESHOLD = 35; // sensitive threshold to catch all cartoon outlines

for (let y = 1; y < h - 1; y++) {
  for (let x = 1; x < w - 1; x++) {
    const idx = y * w + x;

    const gx = -gray[idx - w - 1] + gray[idx - w + 1]
               - 2 * gray[idx - 1] + 2 * gray[idx + 1]
               - gray[idx + w - 1] + gray[idx + w + 1];

    const gy = -gray[idx - w - 1] - 2 * gray[idx - w] - gray[idx - w + 1]
               + gray[idx + w - 1] + 2 * gray[idx + w] + gray[idx + w + 1];

    const mag = Math.sqrt(gx * gx + gy * gy);
    if (mag > THRESHOLD) {
      edges[idx] = 1; // edge detected!
    }
  }
}

// 3. Morphological Dilation (expand lines by radius 2 for thick, bold coloring outlines)
const RADIUS = 2;
const dilated = new Uint8Array(w * h); // 1 = black line, 0 = white paper

for (let y = RADIUS; y < h - RADIUS; y++) {
  for (let x = RADIUS; x < w - RADIUS; x++) {
    if (edges[y * w + x] === 1) {
      for (let dy = -RADIUS; dy <= RADIUS; dy++) {
        for (let dx = -RADIUS; dx <= RADIUS; dx++) {
          dilated[(y + dy) * w + (x + dx)] = 1;
        }
      }
    }
  }
}

// 4. Encode back to JPEG (pure white paper #FFFFFF, bold black lines #1E293B)
const outRaw = {
  width: w,
  height: h,
  data: Buffer.alloc(w * h * 4)
};

for (let i = 0; i < w * h; i++) {
  const isLine = dilated[i] === 1;
  const val = isLine ? 20 : 255; // 20 = dark black/slate, 255 = pure white
  outRaw.data[i * 4] = val;
  outRaw.data[i * 4 + 1] = val;
  outRaw.data[i * 4 + 2] = val;
  outRaw.data[i * 4 + 3] = 255;
}

const encoded = jpeg.encode(outRaw, 90);
fs.writeFileSync(outPath, encoded.data);
console.log('Sobel dilated line art written to:', outPath);
