const fs = require('fs');
const path = require('path');
const jpeg = require('jpeg-js');

const inPath = path.join(__dirname, 'EDITORIAL_LIBRARY', 'VIDEO_FRAMES_CRIACAO', 'frame_315s.jpg');
const outPath = path.join(__dirname, 'EDITORIAL_LIBRARY', 'test_clean_lineart.jpg');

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

// 2. 3x3 Smooth Box Blur (removes tiny speckles and noise)
const smooth = new Uint8Array(w * h);
for (let y = 1; y < h - 1; y++) {
  for (let x = 1; x < w - 1; x++) {
    const sum = gray[(y-1)*w + (x-1)] + gray[(y-1)*w + x] + gray[(y-1)*w + (x+1)]
              + gray[y*w + (x-1)]     + gray[y*w + x]     + gray[y*w + (x+1)]
              + gray[(y+1)*w + (x-1)] + gray[(y+1)*w + x] + gray[(y+1)*w + (x+1)];
    smooth[y * w + x] = Math.round(sum / 9);
  }
}

// 3. Sobel Edge Detection
const edges = new Uint8Array(w * h);
const THRESHOLD = 38;

for (let y = 2; y < h - 2; y++) {
  for (let x = 2; x < w - 2; x++) {
    const idx = y * w + x;

    const gx = -smooth[idx - w - 1] + smooth[idx - w + 1]
               - 2 * smooth[idx - 1] + 2 * smooth[idx + 1]
               - smooth[idx + w - 1] + smooth[idx + w + 1];

    const gy = -smooth[idx - w - 1] - 2 * smooth[idx - w] - smooth[idx - w + 1]
               + smooth[idx + w - 1] + 2 * smooth[idx + w] + smooth[idx + w + 1];

    const mag = Math.sqrt(gx * gx + gy * gy);
    if (mag > THRESHOLD) {
      edges[idx] = 1;
    }
  }
}

// 4. Morphological Dilation (Radius 1 for crisp, clean cartoon outlines)
const RADIUS = 1;
const dilated = new Uint8Array(w * h);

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

// 5. Output JPEG
const outRaw = {
  width: w,
  height: h,
  data: Buffer.alloc(w * h * 4)
};

for (let i = 0; i < w * h; i++) {
  const isLine = dilated[i] === 1;
  const val = isLine ? 25 : 255;
  outRaw.data[i * 4] = val;
  outRaw.data[i * 4 + 1] = val;
  outRaw.data[i * 4 + 2] = val;
  outRaw.data[i * 4 + 3] = 255;
}

const encoded = jpeg.encode(outRaw, 90);
fs.writeFileSync(outPath, encoded.data);
console.log('Clean line art written to:', outPath);
