const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const lineartsDir = path.resolve('EDITORIAL_LIBRARY/LINEARTS_MOISES');
const outPdfPath = path.resolve('Livro_Colorir_Moises_Completo.pdf');
const desktopPdfPath1 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Livro_Colorir_Moises_Completo.pdf';
const desktopPdfPath2 = 'C:\\Users\\lucia\\Desktop\\Livro_Colorir_Moises_Completo.pdf';

const doc = new PDFDocument({
  size: 'A4',
  margins: { top: 0, bottom: 0, left: 0, right: 0 },
  autoFirstPage: false
});

const writeStream = fs.createWriteStream(outPdfPath);
doc.pipe(writeStream);

const PAGE_W = 595.28;
const PAGE_H = 841.89;

const coloringScenes = [
  {
    file: '01_nascimento_secreto_bebe_lineart.jpg',
    title: '1. O Nascimento do Pequeno Bebê Especial',
    ref: 'Êxodo 2:1-2',
    instruction: '💡 Dica de Pintura: Pinte o quartinho com tons terrosos suaves e acolhedores, e os paninhos do bebê Moisés com azul bem clarinho!'
  },
  {
    file: '02_joquebede_cesto_papiro_lineart.jpg',
    title: '2. O Cestinho de Papiro e Fé',
    ref: 'Êxodo 2:3',
    instruction: '💡 Dica de Pintura: Pinte as fibras de papiro com tons de verde e marrom dourado, e o interior do bercinho com muito carinho!'
  },
  {
    file: '03_cestinho_nilo_miria_lineart.jpg',
    title: '3. O Cestinho Navegando nas Águas do Nilo',
    ref: 'Êxodo 2:3-4',
    instruction: '💡 Dica de Pintura: Pinte a água do Rio Nilo com um azul brilhante e transparente, as flores de lótus de rosa e branco e os papiros de verde vivo!'
  },
  {
    file: '04_princesa_encontra_bebe_lineart.jpg',
    title: '4. A Princesa do Egito Encontra o Bebê',
    ref: 'Êxodo 2:5-6',
    instruction: '💡 Dica de Pintura: Use dourado e azul turquesa para as joias da princesa e linho branco puro para o vestido dela!'
  },
  {
    file: '05_miria_princesa_joquebede_lineart.jpg',
    title: '5. A Coragem de Miriã e o Plano de Amor',
    ref: 'Êxodo 2:7-9',
    instruction: '💡 Dica de Pintura: Pinte os palácios de pedra ao fundo com tons de areia dourada e as palmeiras com verde frondoso!'
  },
  {
    file: '06_moises_palacio_egito_lineart.jpg',
    title: '6. Moisés Crescendo nos Pátios do Palácio',
    ref: 'Êxodo 2:10',
    instruction: '💡 Dica de Pintura: Capriche nas colunas de lótus com azul, vermelho e dourado nos relevos de hieróglifos egípcios!'
  },
  {
    file: '07_moises_partida_midia_lineart.jpg',
    title: '7. A Caminhada pelas Dunas de Midiã',
    ref: 'Êxodo 2:15',
    instruction: '💡 Dica de Pintura: Pinte as dunas onduladas com amarelo e laranja e o céu do entardecer com tons suaves de roxo e rosa!'
  },
  {
    file: '08_moises_pastor_deserto_lineart.jpg',
    title: '8. O Pastor Bondoso e Paciente no Oásis',
    ref: 'Êxodo 3:1',
    instruction: '💡 Dica de Pintura: Pinte o cordeirinho branco com sombra cinza bem clarinha, a grama verde perto da água e as tamareiras!'
  },
  {
    file: '09_sarca_ardente_sagrada_lineart.jpg',
    title: '9. O Santo Fogo da Sarça Ardente',
    ref: 'Êxodo 3:2-5',
    instruction: '💡 Dica de Pintura: Use amarelo forte, laranja e vermelho para as chamas da sarça, deixando as folhinhas verdes intactas!'
  },
  {
    file: '10_chamado_cajado_missao_lineart.jpg',
    title: '10. O Cajado da Fé e a Libertação',
    ref: 'Êxodo 3:10-12',
    instruction: '💡 Dica de Pintura: Pinte o céu da manhã com raios dourados de sol e dê vida e cor ao grande líder de Deus!'
  }
];

// ==================== PÁGINA 1: CAPA DO LIVRO DE COLORIR ====================
doc.addPage();

// Fundo
doc.rect(0, 0, PAGE_W, PAGE_H).fill('#F0F9FF');

// Borda
doc.rect(20, 20, PAGE_W - 40, PAGE_H - 40)
   .strokeColor('#0284C7')
   .lineWidth(3)
   .stroke();

// Selo
doc.roundedRect((PAGE_W - 260) / 2, 45, 260, 32, 16)
   .fillAndStroke('#E0F2FE', '#0284C7');
doc.fillColor('#0369A1')
   .font('Helvetica-Bold')
   .fontSize(11)
   .text('LIVRO OFICIAL DE COLORIR • EDIÇÃO KIDS', (PAGE_W - 260) / 2, 55, { width: 260, align: 'center' });

doc.fillColor('#0C4A6E')
   .font('Helvetica-Bold')
   .fontSize(34)
   .text('MOISÉS', 0, 95, { width: PAGE_W, align: 'center' });

doc.fillColor('#0284C7')
   .font('Helvetica-Bold')
   .fontSize(15)
   .text('O Menino do Nilo • Aventuras para Colorir', 0, 138, { width: PAGE_W, align: 'center' });

// Moldura central de Destaque
const frameW = 460;
const frameH = 260;
const frameX = (PAGE_W - frameW) / 2;
const frameY = 175;

doc.roundedRect(frameX, frameY, frameW, frameH, 12)
   .fillAndStroke('#FFFFFF', '#BAE6FD');

const sampleLineArt = path.join(lineartsDir, '03_cestinho_nilo_miria_lineart.jpg');
if (fs.existsSync(sampleLineArt)) {
  doc.save();
  doc.roundedRect(frameX + 8, frameY + 8, frameW - 16, frameH - 16, 8).clip();
  doc.image(sampleLineArt, frameX + 8, frameY + 8, { width: frameW - 16, height: frameH - 16 });
  doc.restore();
}

// Ficha do Artista
const artistY = 465;
doc.roundedRect(45, artistY, PAGE_W - 90, 195, 12)
   .fillAndStroke('#FFFFFF', '#0284C7');

doc.fillColor('#0C4A6E')
   .font('Helvetica-Bold')
   .fontSize(14)
   .text('🎨 Ficha do Pequeno Artista de Deus', 55, artistY + 18, { width: PAGE_W - 110, align: 'center' });

doc.fillColor('#334155')
   .font('Helvetica')
   .fontSize(11)
   .text('Nome do Artista: ____________________________________________________', 65, artistY + 54);

doc.text('Idade: ____________ anos     Data de Início: _____ / _____ / 2026', 65, artistY + 88);

doc.text('Cores Favoritas: ____________________________________________________', 65, artistY + 122);

doc.fillColor('#0284C7')
   .font('Helvetica-Bold')
   .fontSize(10)
   .text('✨ "Cada cor que você pinta expressa a beleza da criação de Deus!" ✨', 55, artistY + 158, { width: PAGE_W - 110, align: 'center' });

doc.fillColor('#64748B')
   .font('Helvetica')
   .fontSize(9)
   .text('Toon Tales Kids • Temporada 2 • Grandes Aventuras Bíblicas', 0, PAGE_H - 45, { width: PAGE_W, align: 'center' });

// ==================== PÁGINAS 2 A 11: AS 10 CENAS DE COLORIR ====================
coloringScenes.forEach((scene, index) => {
  doc.addPage();
  const pageNum = index + 2;

  // Header
  doc.roundedRect(36, 24, 110, 22, 11)
     .fillAndStroke('#E0F2FE', '#0284C7');
  doc.fillColor('#0369A1')
     .font('Helvetica-Bold')
     .fontSize(9)
     .text('PINTURA 3D', 36, 30, { width: 110, align: 'center' });

  doc.fillColor('#0C4A6E')
     .font('Helvetica-Bold')
     .fontSize(13)
     .text(scene.title, 155, 27, { width: PAGE_W - 155 - 55, lineBreak: false });

  doc.roundedRect(PAGE_W - 36 - 40, 24, 40, 22, 11)
     .fillAndStroke('#FEF3C7', '#D97706');
  doc.fillColor('#B45309')
     .font('Helvetica-Bold')
     .fontSize(9)
     .text(pageNum.toString(), PAGE_W - 36 - 40, 30, { width: 40, align: 'center' });

  doc.strokeColor('#E2E8F0')
     .lineWidth(1)
     .moveTo(36, 52)
     .lineTo(PAGE_W - 36, 52)
     .stroke();

  // Imagem Line Art em Grande Destaque (490 x 275)
  const imgW = 490;
  const imgH = 275;
  const imgX = (PAGE_W - imgW) / 2;
  const imgY = 64;

  const fullLinePath = path.join(lineartsDir, scene.file);
  if (fs.existsSync(fullLinePath)) {
    doc.save();
    doc.roundedRect(imgX, imgY, imgW, imgH, 10).clip();
    doc.image(fullLinePath, imgX, imgY, { width: imgW, height: imgH });
    doc.restore();

    doc.roundedRect(imgX, imgY, imgW, imgH, 10)
       .strokeColor('#94A3B8')
       .lineWidth(1.5)
       .stroke();
  } else {
    doc.roundedRect(imgX, imgY, imgW, imgH, 10)
       .fillAndStroke('#F8FAFC', '#CBD5E1');
    doc.fillColor('#64748B')
       .font('Helvetica-Bold')
       .fontSize(14)
       .text(scene.title, imgX, imgY + 120, { width: imgW, align: 'center' });
  }

  // Caixa de Instruções Pedagógicas
  const boxY = imgY + imgH + 16;
  doc.roundedRect(36, boxY, PAGE_W - 72, 80, 8)
     .fillAndStroke('#F0F9FF', '#BAE6FD');

  doc.fillColor('#0284C7')
     .font('Helvetica-Bold')
     .fontSize(10.5)
     .text(`Passagem Bíblica: ${scene.ref}`, 48, boxY + 12);

  doc.fillColor('#1E293B')
     .font('Helvetica')
     .fontSize(10)
     .text(scene.instruction, 48, boxY + 34, { width: PAGE_W - 96, lineGap: 3 });

  // Espaço de Assinatura do Artista na Página
  const signY = boxY + 95;
  doc.fillColor('#64748B')
     .font('Helvetica')
     .fontSize(9)
     .text('Pintado com carinho por: ____________________________________   Data: _____ / _____ / ________', 36, signY, { width: PAGE_W - 72, align: 'center' });

  // Rodapé
  doc.fillColor('#94A3B8')
     .font('Helvetica')
     .fontSize(8)
     .text('Toon Tales Kids • Coleção Livros de Colorir da Bíblia', 36, PAGE_H - 25, { width: PAGE_W - 72, align: 'center' });
});

// ==================== PÁGINA 12: CERTIFICADO DO ARTISTA MIRIM ====================
doc.addPage();

// Fundo
doc.rect(0, 0, PAGE_W, PAGE_H).fill('#F8FAFC');

// Borda dupla dourada e azul
doc.rect(25, 25, PAGE_W - 50, PAGE_H - 50)
   .strokeColor('#0284C7')
   .lineWidth(3)
   .stroke();

doc.rect(32, 32, PAGE_W - 64, PAGE_H - 64)
   .strokeColor('#D97706')
   .lineWidth(1.5)
   .stroke();

// Título do Certificado
doc.fillColor('#0C4A6E')
   .font('Helvetica-Bold')
   .fontSize(28)
   .text('CERTIFICADO OFICIAL', 0, 75, { width: PAGE_W, align: 'center' });

doc.fillColor('#D97706')
   .font('Helvetica-Bold')
   .fontSize(15)
   .text('★ GRANDE ARTISTA MIRIM DA BÍBLIA ★', 0, 115, { width: PAGE_W, align: 'center' });

doc.fillColor('#334155')
   .font('Helvetica')
   .fontSize(12)
   .text('Certificamos com imensa alegria e louvor a Deus que', 0, 165, { width: PAGE_W, align: 'center' });

// Linha do Nome
doc.strokeColor('#94A3B8')
   .lineWidth(1)
   .moveTo(80, 235)
   .lineTo(PAGE_W - 80, 235)
   .stroke();

doc.fillColor('#64748B')
   .font('Helvetica-Oblique')
   .fontSize(10)
   .text('(Nome da Criança)', 0, 242, { width: PAGE_W, align: 'center' });

// Texto de Conclusão
doc.fillColor('#1E293B')
   .font('Helvetica')
   .fontSize(11)
   .text(
     'concluiu com dedicação, talento e criatividade todas as ilustrações do livro\n\n' +
     '"MOISÉS — O MENINO DO NILO: AVENTURAS PARA COLORIR"\n\n' +
     'aprendendo as virtudes da fé, da coragem, da paciência e da obediência a Deus!',
     70, 275, { width: PAGE_W - 140, align: 'center', lineGap: 4 }
   );

// Selo Ilustrado
const sealY = 390;
doc.circle(PAGE_W / 2, sealY + 45, 45)
   .fillAndStroke('#FEF3C7', '#D97706');

doc.fillColor('#B45309')
   .font('Helvetica-Bold')
   .fontSize(10)
   .text('SELO DE\nEXCELÊNCIA\n★ ★ ★\nTOON TALES', PAGE_W / 2 - 40, sealY + 22, { width: 80, align: 'center' });

// Assinaturas
const signBlockY = 540;

// Assinatura Pais / Responsáveis
doc.strokeColor('#475569')
   .lineWidth(1)
   .moveTo(70, signBlockY)
   .lineTo(240, signBlockY)
   .stroke();

doc.fillColor('#334155')
   .font('Helvetica-Bold')
   .fontSize(10)
   .text('Papai / Mamãe / Responsável', 70, signBlockY + 6, { width: 170, align: 'center' });

// Assinatura Toon Tales
doc.strokeColor('#475569')
   .lineWidth(1)
   .moveTo(PAGE_W - 240, signBlockY)
   .lineTo(PAGE_W - 70, signBlockY)
   .stroke();

doc.fillColor('#334155')
   .font('Helvetica-Bold')
   .fontSize(10)
   .text('Equipe Toon Tales Kids', PAGE_W - 240, signBlockY + 6, { width: 170, align: 'center' });

doc.fillColor('#0284C7')
   .font('Helvetica-Bold')
   .fontSize(10)
   .text('Data: _____ de _____________________ de 2026', 0, 620, { width: PAGE_W, align: 'center' });

doc.fillColor('#94A3B8')
   .font('Helvetica')
   .fontSize(8.5)
   .text('Parabéns pelo lindo trabalho! Continue usando sua criatividade para a glória do Senhor!', 0, PAGE_H - 50, { width: PAGE_W, align: 'center' });

doc.end();

writeStream.on('finish', () => {
  const sizeMb = (fs.statSync(outPdfPath).size / (1024 * 1024)).toFixed(2);
  console.log(`Livro de Colorir Moises finalizado com sucesso! (${sizeMb} MB)`);

  try {
    fs.copyFileSync(outPdfPath, desktopPdfPath1);
    console.log(`[COPIADO DESKTOP 1]: ${desktopPdfPath1}`);
  } catch(e) { console.error('Erro Desktop 1:', e.message); }

  try {
    fs.copyFileSync(outPdfPath, desktopPdfPath2);
    console.log(`[COPIADO DESKTOP 2]: ${desktopPdfPath2}`);
  } catch(e) { console.error('Erro Desktop 2:', e.message); }
});
