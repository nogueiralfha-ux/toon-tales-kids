const fs = require('fs');
const data = JSON.parse(fs.readFileSync('audio_transcription.json'));
const chunks = data.chunks;

console.log('Total segments: ' + chunks.length);
chunks.forEach((c, i) => {
  const text = c.text.trim();
  const start = c.timestamp[0];
  const end = c.timestamp[1];
  console.log('[' + (start !== null ? start.toFixed(1) : '?') + 's - ' + (end !== null ? end.toFixed(1) : '?') + 's] (#' + i + ') ' + text);
});
