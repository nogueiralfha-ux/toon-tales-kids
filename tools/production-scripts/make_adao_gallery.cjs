const fs = require('fs');
let html = '<!DOCTYPE html><html><body style="background:#1e293b;color:#f8fafc;font-family:sans-serif;padding:20px;">';
html += '<h1 style="text-align:center;">Galeria Cenas Oficiais - Adão e Eva</h1>';
html += '<div style="display:flex;flex-wrap:wrap;gap:20px;justify-content:center;">';
const titles = [
  '01. O Jardim do Éden',
  '02. O Fôlego de Vida',
  '03. Adão e os Animais',
  '04. A Criação de Eva',
  '05. Caminhando em Harmonia',
  '06. A Árvore da Vida',
  '07. A Escolha',
  '08. A Tristeza do Medo',
  '09. O Amor que Restaura',
  '10. A Promessa Eterna'
];
for (let i = 1; i <= 10; i++) {
  const f = 'extracted_adao_img_' + i + '.jpg';
  html += '<div style="background:#0f172a;padding:12px;border-radius:8px;max-width:560px;">';
  html += '<h3>' + titles[i-1] + '</h3>';
  html += '<img src="' + f + '" style="width:100%;border-radius:4px;display:block;"/>';
  html += '</div>';
}
html += '</div></body></html>';
fs.writeFileSync('gallery_adao.html', html);
console.log('Gallery written successfully to gallery_adao.html');
