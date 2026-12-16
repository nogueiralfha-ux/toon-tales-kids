const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ffmpeg = path.join(__dirname, 'node_modules', 'ffmpeg-static', 'ffmpeg.exe');
const video = path.join(__dirname, 'EDITORIAL_LIBRARY', 'TEMPORA  EPISODIO A CRIAÇAO.mp4');
const outDir = path.join(__dirname, 'EDITORIAL_LIBRARY', 'ALL_FRAMES_10S');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

console.log('Extracting frames every 10 seconds...');
execSync(`"${ffmpeg}" -y -i "${video}" -vf fps=1/10 -q:v 2 "${path.join(outDir, 'frame_%03d.jpg')}"`, { stdio: 'inherit' });
console.log('Extraction complete!');
