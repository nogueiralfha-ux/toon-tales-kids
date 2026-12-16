const { CREATION_SCENES } = require('./src/data/creationScript');
CREATION_SCENES.forEach((s, i) => {
  console.log(`Scene ${s.sceneNumber}: ${s.title} - ${s.estimatedDurationSec} sec`);
});
