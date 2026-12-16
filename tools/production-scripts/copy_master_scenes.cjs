const fs = require('fs');
const path = require('path');

const targetDir = path.resolve('EDITORIAL_LIBRARY/ADAO_MASTER_SCENES');
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

const names = [
  'scene_01_jardim_eden.jpg',
  'scene_02_folego_vida.jpg',
  'scene_03_adao_animais.jpg',
  'scene_04_criacao_eva.jpg',
  'scene_05_caminhando_harmonia.jpg',
  'scene_06_arvore_vida.jpg',
  'scene_07_a_escolha.jpg',
  'scene_08_tristeza_medo.jpg',
  'scene_09_amor_restaura.jpg',
  'scene_10_promessa_eterna.jpg'
];

names.forEach((name, idx) => {
  const src = `extracted_adao_img_${idx + 1}.jpg`;
  const dest = path.join(targetDir, name);
  fs.copyFileSync(src, dest);
  console.log(`Copied ${src} -> ${dest} (${(fs.statSync(dest).size / 1024).toFixed(1)} KB)`);
});
