const { execSync } = require('child_process');
const path = require('path');
const ffmpeg = path.join(__dirname, 'node_modules', 'ffmpeg-static', 'ffmpeg.exe');
const input = path.join(__dirname, 'EDITORIAL_LIBRARY', 'ALL_FRAMES_10S', 'frame_031.jpg');
const output = path.join(__dirname, 'EDITORIAL_LIBRARY', 'test_lineart_fish.jpg');

execSync(`"${ffmpeg}" -y -i "${input}" -vf "edgedetect=low=0.06:high=0.18,negate" -frames:v 1 "${output}"`);
console.log('Fish line art done');
