const fs = require('fs');
const path = require('path');
const jpeg = require('jpeg-js');

const framesDir = path.join(__dirname, 'EDITORIAL_LIBRARY', 'VIDEO_FRAMES_CRIACAO');
const outDir = path.join(__dirname, 'EDITORIAL_LIBRARY', 'LINEARTS_CRIACAO');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const scenes = [
  { id: 'cover', file: 'frame_345s.jpg', thresh: 35 },
  { id: 'p1', file: 'frame_015s.jpg', thresh: 25 }, // dark water needs lower thresh
  { id: 'p2', file: 'frame_195s.jpg', thresh: 32 },
  { id: 'p3', file: 'frame_225s.jpg', thresh: 28 }, // cloud needs sensitive thresh
  { id: 'p4', file: 'frame_075s.jpg', thresh: 36 },
  { id: 'p5', file: 'frame_105s.jpg', thresh: 36 },
  { id: 'p6', file: 'frame_135s.jpg', thresh: 30 },
  { id: 'p7', file: 'frame_315s.jpg', thresh: 36 },
  { id: 'p8', file: 'frame_490s.jpg', thresh: 32 },
  { id: 'p9', file: 'frame_165s.jpg', thresh: 34 },
];

function processImage(inPath, outPath, threshold) {
  const jpegData = fs.readFileSync(inPath);
  const raw = jpeg.decode(jpegData, { useTArray: true });
  const w = raw.width;
  const h = raw.height;

  // 1. Grayscale
  const gray = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const r = raw.data[i * 4];
    const g = raw.data[i * 4 + 1];
    const b = raw.data[i * 4 + 2];
    gray[i] = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
  }

  // 2. 3x3 Smooth Box Blur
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
  for (let y = 2; y < h - 2; y++) {
    for (let x = 2; x < w - 2; x++) {
      const idx = y * w + x;
      const gx = -smooth[idx - w - 1] + smooth[idx - w + 1]
                 - 2 * smooth[idx - 1] + 2 * smooth[idx + 1]
                 - smooth[idx + w - 1] + smooth[idx + w + 1];

      const gy = -smooth[idx - w - 1] - 2 * smooth[idx - w] - smooth[idx - w + 1]
                 + smooth[idx + w - 1] + 2 * smooth[idx + w] + smooth[idx + w + 1];

      const mag = Math.sqrt(gx * gx + gy * gy);
      if (mag > threshold) {
        edges[idx] = 1;
      }
    }
  }

  // 4. Morphological Dilation (Radius 1)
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
    const val = isLine ? 20 : 255;
    outRaw.data[i * 4] = val;
    outRaw.data[i * 4 + 1] = val;
    outRaw.data[i * 4 + 2] = val;
    outRaw.data[i * 4 + 3] = 255;
  }

  const encoded = jpeg.encode(outRaw, 90);
  fs.writeFileSync(outPath, encoded.data);
}

console.log('Processing all 10 scenes with bold cartoon outlines...');
for (const sc of scenes) {
  const inPath = path.join(framesDir, sc.file);
  const outPath = path.join(outDir, `${sc.id}_lineart.jpg`);
  processImage(inPath, outPath, sc.thresh);
  console.log(`Processed: ${sc.id}_lineart.jpg (from ${sc.file})`);
}
console.log('All line arts generated successfully!');
