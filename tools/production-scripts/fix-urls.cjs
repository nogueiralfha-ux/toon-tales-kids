const fs = require('fs');

const path = 'src/data/catalog.ts';
let content = fs.readFileSync(path, 'utf8');

// 1. Remove all existing fullAudioUrl lines
content = content.replace(/\s*fullAudioUrl:\s*'.*?',?/g, '');

// 2. Loop through all episodes and inject the correct URL
let inEpisode = false;
let currentEpNum = 0;
let currentSeasonNum = 0;

const lines = content.split('\n');
const newLines = [];

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  
  if (line.includes('episodeNumber:')) {
    const match = line.match(/episodeNumber:\s*(\d+)/);
    if (match) currentEpNum = parseInt(match[1], 10);
  }
  if (line.includes('seasonNumber:')) {
    const match = line.match(/seasonNumber:\s*(\d+)/);
    if (match) currentSeasonNum = parseInt(match[1], 10);
  }
  
  // se for o fechamento do objeto do episódio (que tem tags antes)
  if (line.trim() === '},' && newLines[newLines.length - 1].includes('tags:')) {
    const paddedEp = String(currentEpNum).padStart(2, '0');
    const url = `https://pub-bf22f5d21d6d4607a123c603ac5632d1.r2.dev/season${currentSeasonNum}/episode${paddedEp}/episode${paddedEp}-completo.mp3`;
    newLines.push(`        fullAudioUrl: '${url}',`);
  }
  
  // also handle the case where it ends with '}' without comma if it's the last one, though catalog.ts usually has trailing commas.
  if (line.trim() === '}' && newLines[newLines.length - 1].includes('tags:')) {
    const paddedEp = String(currentEpNum).padStart(2, '0');
    const url = `https://pub-bf22f5d21d6d4607a123c603ac5632d1.r2.dev/season${currentSeasonNum}/episode${paddedEp}/episode${paddedEp}-completo.mp3`;
    newLines.push(`        fullAudioUrl: '${url}',`);
  }

  newLines.push(line);
}

fs.writeFileSync(path, newLines.join('\n'));
console.log('Catalog fixed!');
