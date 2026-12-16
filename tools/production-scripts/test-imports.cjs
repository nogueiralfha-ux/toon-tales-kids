const fs = require('fs');
const path = require('path');
const tsNode = require('ts-node');

tsNode.register({
  compilerOptions: { module: 'commonjs' }
});

const files = fs.readdirSync('./src/data').filter(f => f.endsWith('Script.ts'));

for (const file of files) {
  try {
    const mod = require('./src/data/' + file);
    const sceneKey = Object.keys(mod).find(k => k.includes('_SCENES'));
    const metaKey = Object.keys(mod).find(k => k.includes('META'));
    if (sceneKey && metaKey) {
        console.log(`[${file}] Found scenes: ${sceneKey}, Meta ID: ${mod[metaKey].id}`);
    } else {
        console.log(`[${file}] Missing scene or meta export`);
    }
  } catch (e) {
    console.error(`Error loading ${file}:`, e.message);
  }
}
