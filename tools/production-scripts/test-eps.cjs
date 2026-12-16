require('ts-node').register({ transpileOnly: true });
const { ALL_EPISODES } = require('./src/data/catalog');
console.log('Total episodes:', ALL_EPISODES.length);
ALL_EPISODES.forEach((ep, i) => {
  console.log(`${i+1}: ${ep.id} - ${ep.title} (Season ${ep.seasonNumber}, Ep ${ep.episodeNumber})`);
});
