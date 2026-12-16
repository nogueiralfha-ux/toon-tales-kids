const fs = require('fs');

const catalogPath = 'src/data/catalog.ts';
let catalogStr = fs.readFileSync(catalogPath, 'utf8');

// Regex para encontrar cada bloco de episódio e substituir/adicionar o fullAudioUrl correto.
let epCounter = 1;
let fixedCatalog = catalogStr.replace(/episodeNumber:\s*(\d+),[\s\S]*?(?=},?\s*\{|\])/g, (match, epNumStr) => {
  const epNum = parseInt(epNumStr, 10);
  
  // Encontra a season correta
  let seasonMatch = match.match(/seasonNumber:\s*(\d+)/);
  let seasonNum = seasonMatch ? parseInt(seasonMatch[1], 10) : 1;
  
  const paddedEp = epNum.toString().padStart(2, '0');
  const correctUrl = `https://pub-bf22f5d21d6d4607a123c603ac5632d1.r2.dev/season${seasonNum}/episode${paddedEp}/episode${paddedEp}-completo.mp3`;

  // Se já tem fullAudioUrl, substitui. Se não tem, insere antes do final do match.
  if (match.includes('fullAudioUrl:')) {
    // Remove múltiplos se tiver
    match = match.replace(/\s*fullAudioUrl:.*?,?/g, '');
  }
  
  // Insere a URL no final do bloco do episódio
  return match + `\n        fullAudioUrl: '${correctUrl}',`;
});

fs.writeFileSync('src/data/catalog.ts', fixedCatalog);
console.log('Catalog updated!');
