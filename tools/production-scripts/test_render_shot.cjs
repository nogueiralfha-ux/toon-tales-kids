const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');

const testDir = path.resolve('EDITORIAL_LIBRARY/TEMP_TEST_SHOTS');
if (!fs.existsSync(testDir)) fs.mkdirSync(testDir, { recursive: true });

const imgEden = path.resolve('EDITORIAL_LIBRARY/ADAO_MASTER_SCENES/scene_01_jardim_eden.jpg');
const testOut = path.join(testDir, 'test_shot_1.mp4');

console.log('Testing shot render...');
const frames = 25 * 3; // 3 seconds
execFileSync(ffmpegStatic, [
  '-y',
  '-i', imgEden,
  '-vf', `scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,zoompan=z='min(zoom+0.0005,1.08)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=1920x1080:fps=25`,
  '-c:v', 'libx264',
  '-preset', 'veryfast',
  '-crf', '19',
  '-pix_fmt', 'yuv420p',
  testOut
]);

console.log('Done! Size:', fs.statSync(testOut).size, 'bytes');
