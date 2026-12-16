const { execSync } = require('child_process');
const path = require('path');
const ffmpeg = path.join(__dirname, 'node_modules', 'ffmpeg-static', 'ffmpeg.exe');
const inImg = path.join(__dirname, 'EDITORIAL_LIBRARY', 'VIDEO_FRAMES_CRIACAO', 'frame_315s.jpg');

// Variation 1: edgedetect + dilation (thicken lines) + negate + strong contrast
const out1 = path.join(__dirname, 'EDITORIAL_LIBRARY', 'test_lineart_v1.jpg');
// In ffmpeg: dilation expands bright pixels. Edgedetect produces bright lines on black background.
// So dilation thickens the white lines! Then negate makes them thick black lines!
// Then curves ensures white is 100% white (#FFFFFF) and lines are 100% solid black (#000000)!
execSync(`"${ffmpeg}" -y -i "${inImg}" -vf "edgedetect=low=0.03:high=0.08,dilation,dilation,negate,curves=all='0/0 0.3/0 0.7/1 1/1'" -frames:v 1 "${out1}"`);

console.log('Tested filter v1');
