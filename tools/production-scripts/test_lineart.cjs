const { execSync } = require('child_process');
const path = require('path');
const ffmpeg = path.join(__dirname, 'node_modules', 'ffmpeg-static', 'ffmpeg.exe');
const input = path.join(__dirname, 'EDITORIAL_LIBRARY', 'ALL_FRAMES_10S', 'frame_031.jpg');
const output = path.join(__dirname, 'EDITORIAL_LIBRARY', 'test_lineart_031.jpg');

// Test edge detection filter
execSync(`"${ffmpeg}" -y -i "${input}" -vf "edgedetect=low=0.08:high=0.25,negate" "${output}"`);
console.log('Line art generated successfully at:', output);
