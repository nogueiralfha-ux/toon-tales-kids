const { execSync } = require('child_process');
const path = require('path');
const ffmpeg = path.join(__dirname, 'node_modules', 'ffmpeg-static', 'ffmpeg.exe');
const inImg = path.join(__dirname, 'EDITORIAL_LIBRARY', 'VIDEO_FRAMES_CRIACAO', 'frame_315s.jpg');
const outImg = path.join(__dirname, 'EDITORIAL_LIBRARY', 'test_dodge_sketch.jpg');

execSync(`"${ffmpeg}" -y -i "${inImg}" -filter_complex "[0:v]format=gray,split=2[base][inv];[inv]negate,gblur=sigma=5[blur];[base][blur]blend=all_mode=dodge,curves=all='0/0 0.5/0.15 0.85/1 1/1'" -frames:v 1 "${outImg}"`);
console.log('Dodge sketch created at:', outImg);
