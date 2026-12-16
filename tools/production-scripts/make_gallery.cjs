const fs = require('fs');
const path = require('path');
const dir = path.join(process.cwd(), 'EDITORIAL_LIBRARY', 'ALL_FRAMES_10S');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.jpg'));

let html = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Video Frames</title></head><body style="background:#111;color:#fff;font-family:sans-serif;display:flex;flex-wrap:wrap;gap:12px;padding:20px;">';
files.forEach((f, idx) => {
  const time = idx * 10;
  const mins = Math.floor(time / 60);
  const secs = time % 60;
  const timeStr = String(mins).padStart(2,'0') + ':' + String(secs).padStart(2,'0');
  html += '<div style="width:160px;background:#222;padding:6px;border-radius:8px;text-align:center;">' +
    '<img src="' + f + '" style="width:100%;border-radius:4px;" />' +
    '<div style="margin-top:6px;font-size:12px;font-weight:bold;">' + f + '</div>' +
    '<div style="font-size:11px;color:#aaa;">' + timeStr + '</div>' +
  '</div>';
});
html += '</body></html>';
fs.writeFileSync(path.join(dir, 'gallery.html'), html);
console.log('Gallery written with ' + files.length + ' frames.');
