const Jimp = require('jimp');
const path = require('path');

async function testSketch() {
  const inPath = path.join(__dirname, 'EDITORIAL_LIBRARY', 'VIDEO_FRAMES_CRIACAO', 'frame_315s.jpg');
  const outPath = path.join(__dirname, 'EDITORIAL_LIBRARY', 'test_sketch_dodge.jpg');

  const img = await Jimp.read(inPath);
  const width = img.bitmap.width;
  const height = img.bitmap.height;

  // Clone to create blurred inverted image
  const gray = img.clone().grayscale();
  const invertedBlur = gray.clone().invert().gaussian(4);

  // Color Dodge: result = min(255, (base * 256) / (255 - blend + 1))
  const sketch = new Jimp(width, height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const baseIdx = (y * width + x) * 4;
      const baseVal = gray.bitmap.data[baseIdx]; // gray 0-255
      const blendVal = invertedBlur.bitmap.data[baseIdx]; // inverted blur 0-255

      let val = Math.floor((baseVal * 256) / (255 - blendVal + 1));
      if (val > 255) val = 255;

      // Increase contrast / threshold so paper is pure white and lines are clear
      if (val > 220) {
        val = 255; // pure white paper
      } else if (val < 130) {
        val = 0; // solid black line
      } else {
        // smooth gradient between 0 and 255
        val = Math.floor(((val - 130) / (220 - 130)) * 255);
      }

      sketch.bitmap.data[baseIdx] = val;
      sketch.bitmap.data[baseIdx + 1] = val;
      sketch.bitmap.data[baseIdx + 2] = val;
      sketch.bitmap.data[baseIdx + 3] = 255;
    }
  }

  await sketch.writeAsync(outPath);
  console.log('Color dodge sketch written successfully to:', outPath);
}

testSketch().catch(console.error);
