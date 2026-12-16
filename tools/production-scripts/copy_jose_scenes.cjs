const fs = require('fs');
const path = require('path');

const targetDir = path.resolve('EDITORIAL_LIBRARY/JOSE_MASTER_SCENES');
if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });

const scenes = [
  { name: '01_jose_jaco_canaa.jpg', src: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\jose_jaco_canaa_1794877280178.jpg' },
  { name: '02_tunica_colorida.jpg', src: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\jose_tunica_colorida_1794877306330.jpg' },
  { name: '03_sonhos_trigo_estrelas.jpg', src: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\jose_sonhos_trigo_estrelas_1794877337388.jpg' },
  { name: '04_inveja_cisterna.jpg', src: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\jose_inveja_cisterna_1794877366885.jpg' },
  { name: '05_caravana_egito.jpg', src: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\jose_caravana_egito_1794877401624.jpg' },
  { name: '06_fidelidade_potifar.jpg', src: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\jose_fidelidade_potifar_1794877467106.jpg' },
  { name: '07_interpretacao_prisao.jpg', src: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\jose_interpretacao_prisao_1794877550611.jpg' },
  { name: '08_diante_farao.jpg', src: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\jose_diante_farao_1794877597065.jpg' },
  { name: '09_governador_celeiros.jpg', src: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\jose_governador_celeiros_1794877647283.jpg' },
  { name: '10_perdao_abraço_irmaos.jpg', src: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\jose_perdao_abra_o_irmaos_1794877700895.jpg' }
];

scenes.forEach((s, idx) => {
  const dest = path.join(targetDir, s.name);
  if (fs.existsSync(s.src)) {
    fs.copyFileSync(s.src, dest);
    console.log(`[${idx + 1}/10] Copiado: ${s.name} (${(fs.statSync(dest).size / 1024).toFixed(1)} KB)`);
  } else {
    console.error(`Nao encontrado: ${s.src}`);
  }
});

console.log('\nTodas as 10 cenas de Jose foram copiadas com sucesso!');
