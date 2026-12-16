const { ALL_EPISODES } = require('./src/data/catalog');
console.log('t1e5 (Abraão) URL:', ALL_EPISODES.find(e => e.id === 't1e5').fullAudioUrl);
console.log('t2e4 (Josué) URL:', ALL_EPISODES.find(e => e.id === 't2e4').fullAudioUrl);
