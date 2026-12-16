const fs = require('fs');

const catalogPath = './src/data/catalog.ts';
let content = fs.readFileSync(catalogPath, 'utf8');

// Match every episode block and insert fullAudioUrl if missing
const regex = /id:\s*'([^']+)',[\s\S]*?seasonNumber:\s*(\d+),[\s\S]*?episodeNumber:\s*(\d+),[\s\S]*?(?:fullAudioUrl:\s*'[^']+',\s*)?durationLabel:\s*'[^']+',/g;

content = content.replace(regex, (match, id, season, ep) => {
  const paddedEp = ep.padStart(2, '0');
  const expectedUrl = `https://pub-bf22f5d21d6d4607a123c603ac5632d1.r2.dev/season${season}/episode${paddedEp}/episode${paddedEp}-completo.mp3`;
  
  if (match.includes('fullAudioUrl:')) {
    // replace existing
    return match.replace(/fullAudioUrl:\s*'[^']+',/, `fullAudioUrl: '${expectedUrl}',`);
  } else {
    // insert before durationLabel
    return match.replace(/durationLabel:/, `fullAudioUrl: '${expectedUrl}',\n          durationLabel:`);
  }
});

fs.writeFileSync(catalogPath, content, 'utf8');
console.log('Catalog updated successfully!');
