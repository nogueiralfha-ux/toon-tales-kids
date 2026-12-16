const fs = require('fs');
const path = require('path');
const jpeg = require('jpeg-js');

const inDir = path.resolve('EDITORIAL_LIBRARY/MOISES_MASTER_SCENES');
const outDir = path.resolve('EDITORIAL_LIBRARY/LINEARTS_MOISES');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

function processLineArt(inPath, outPath) {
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

  // 2. 3x3 Smooth Box Blur (denoise)
  const smooth = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    const yw = y * w;
    const yPrev = yw - w;
    const yNext = yw + w;
    for (let x = 1; x < w - 1; x++) {
      const sum = gray[yPrev + (x - 1)] + gray[yPrev + x] + gray[yPrev + (x + 1)]
                + gray[yw + (x - 1)]    + gray[yw + x]    + gray[yw + (x + 1)]
                + gray[yNext + (x - 1)] + gray[yNext + x] + gray[yNext + (x + 1)];
      smooth[yw + x] = Math.round(sum / 9);
    }
  }

  // 3. Sobel Edge Detection
  const edges = new Uint8Array(w * h);
  const THRESHOLD = 36;

  for (let y = 2; y < h - 2; y++) {
    const yw = y * w;
    const yPrev = yw - w;
    const yNext = yw + w;
    for (let x = 2; x < w - 2; x++) {
      const gx = -1 * smooth[yPrev + (x - 1)] + 1 * smooth[yPrev + (x + 1)]
               + -2 * smooth[yw    + (x - 1)] + 2 * smooth[yw    + (x + 1)]
               + -1 * smooth[yNext + (x - 1)] + 1 * smooth[yNext + (x + 1)];

      const gy = -1 * smooth[yPrev + (x - 1)] - 2 * smooth[yPrev + x] - 1 * smooth[yPrev + (x + 1)]
               +  1 * smooth[yNext + (x - 1)] + 2 * smooth[yNext + x] + 1 * smooth[yNext + (x + 1)];

      const mag = Math.min(255, Math.sqrt(gx * gx + gy * gy));
      edges[yw + x] = mag > THRESHOLD ? 255 : 0;
    }
  }

  // 4. Invert & Dilate 2x2: White background, solid black line
  const outData = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const yw = y * w;
    for (let x = 0; x < w; x++) {
      const idx = (yw + x) * 4;
      let isEdge = false;

      for (let dy = 0; dy <= 1; dy++) {
        for (let dx = 0; dx <= 1; dx++) {
          const ny = y + dy;
          const nx = x + dx;
          if (ny < h && nx < w && edges[ny * w + nx] === 255) {
            isEdge = true;
            break;
          }
        }
        if (isEdge) break;
      }

      const val = isEdge ? 0 : 255;
      outData[idx] = val;
      outData[idx + 1] = val;
      outData[idx + 2] = val;
      outData[idx + 3] = 255;
    }
  }

  const encoded = jpeg.encode({ data: outData, width: w, height: h }, 92);
  fs.writeFileSync(outPath, encoded.data);
  console.log(`[OK] Line art gerada: ${path.basename(outPath)} (${(encoded.data.length / 1024).toFixed(1)} KB)`);
}

function run() {
  const files = fs.readdirSync(inDir).filter(f => f.endsWith('.jpg')).sort();
  console.log(`=== GERANDO LINE ARTS SOBEL PARA MOISES (${files.length} imagens) ===`);
  for (const f of files) {
    const inPath = path.join(inDir, f);
    const outName = f.replace('.jpg', '_lineart.jpg');
    const outPath = path.join(outDir, outName);
    processLineArt(inPath, outPath);
  }
  console.log('Todas as line arts de Moisés foram geradas com sucesso!');
}

run();
