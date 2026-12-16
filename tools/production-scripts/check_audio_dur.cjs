const path = require('path');
const { execSync } = require('child_process');
const ffmpeg = path.join(__dirname, 'node_modules', 'ffmpeg-static', 'ffmpeg.exe');
const dest = path.join(__dirname, 'EDITORIAL_LIBRARY', 'episode05-completo.mp3');

try {
  execSync(`"${ffmpeg}" -i "${dest}"`);
} catch (err) {
  const text = (err.stdout || '').toString() + (err.stderr || '').toString();
  const m = text.match(/Duration:\s*([0-9:.]+)/);
  console.log('DURATION:', m ? m[1] : 'unknown');
  console.log(text.split('\n').filter(l => l.includes('Duration') || l.includes('Audio:')).join('\n'));
}
