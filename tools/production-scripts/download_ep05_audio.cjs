const https = require('https');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const url = 'https://pub-bf22f5d21d6d4607a123c603ac5632d1.r2.dev/season1/episode05/episode05-completo.mp3';
const dest = path.join(__dirname, 'EDITORIAL_LIBRARY', 'episode05-completo.mp3');
const ffmpeg = path.join(__dirname, 'node_modules', 'ffmpeg-static', 'ffmpeg.exe');

console.log('Downloading episode05-completo.mp3...');
const file = fs.createWriteStream(dest);

https.get(url, (res) => {
  res.pipe(file);
  file.on('finish', () => {
    file.close(() => {
      console.log('Downloaded! Checking duration with FFmpeg...');
      const out = execSync(`"${ffmpeg}" -i "${dest}" 2>&1`).toString();
      const durMatch = out.match(/Duration:\s*(\d+:\d+:\d+\.\d+)/);
      console.log('Audio Duration:', durMatch ? durMatch[1] : 'Unknown');
    });
  });
}).on('error', (err) => {
  console.error('Download error:', err.message);
});
