const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const lineartsDir = path.resolve('EDITORIAL_LIBRARY/LINEARTS_MAR_VERMELHO');
const outPdfPath = path.resolve('Livro_Colorir_Mar_Vermelho_Completo.pdf');
const desktopPdfPath1 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Livro_Colorir_Mar_Vermelho_Completo.pdf';
const desktopPdfPath2 = 'C:\\Users\\lucia\\Desktop\\Livro_Colorir_Mar_Vermelho_Completo.pdf';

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
    file: '01_saida_egito_coluna_nuvem_lineart.jpg',
    title: '1. A Saída com a Coluna de Nuvem',
    ref: 'Êxodo 13:21-22',
    instruction: '💡 Dica de Pintura: Pinte a nuvem celestial com azul bem suave e branco brilhante, e as roupinhas das crianças com cores bem alegres!'
  },
  {
    file: '02_acampamento_beira_mar_lineart.jpg',
    title: '2. O Acampamento na Areia do Mar',
    ref: 'Êxodo 14:1-2',
    instruction: '💡 Dica de Pintura: Pinte o mar com azul esmeralda, as tendas de linho cru e o céu com o pôr do sol em tons de amarelo e rosa!'
  },
  {
    file: '03_carruagens_farao_aproximando_lineart.jpg',
    title: '3. As Carruagens de Faraó no Deserto',
    ref: 'Êxodo 14:5-9',
    instruction: '💡 Dica de Pintura: Use dourado para a carruagem do Faraó, pinte os cavalos fortes de marrom e preto e a poeira de bege claro!'
  },
  {
    file: '04_povo_clamor_moises_fe_lineart.jpg',
    title: '4. Não Temais: Fiquem Firmes!',
    ref: 'Êxodo 14:13-14',
    instruction: '💡 Dica de Pintura: Pinte as vestes de Moisés com azul e branco, e a rocha onde ele pisa com cinza e marrom textura de pedra!'
  },
  {
    file: '05_coluna_fogo_protecao_lineart.jpg',
    title: '5. A Santa Coluna de Fogo Protetora',
    ref: 'Êxodo 14:19-20',
    instruction: '💡 Dica de Pintura: Pinte a coluna de fogo com amarelo radiante, laranja e vermelho vivo, fazendo-a brilhar no meio da noite!'
  },
  {
    file: '06_moises_estende_cajado_lineart.jpg',
    title: '6. Moisés Ergue o Cajado sobre o Mar',
    ref: 'Êxodo 14:15-16',
    instruction: '💡 Dica de Pintura: Pinte o cajado de madeira rústica e desenhe feixes de luz saindo dele em direção às ondas agitadas!'
  },
  {
    file: '07_abertura_mar_muralhas_agua_lineart.jpg',
    title: '7. O Grande Milagre das Muralhas de Água',
    ref: 'Êxodo 14:21-22',
    instruction: '💡 Dica de Pintura: Use vários tons de azul e verde água para as muralhas de cristal e deixe a espuma no topo branquinha!'
  },
  {
    file: '08_travessia_pe_enxuto_lineart.jpg',
    title: '8. A Travessia a Pé Enxuto pelo Meio do Mar',
    ref: 'Êxodo 14:22',
    instruction: '💡 Dica de Pintura: Pinte os peixinhos e corais na parede de água com amarelo, roxo e laranja, e o chão com areia seca e clara!'
  },
  {
    file: '09_fechamento_aguas_vitoria_lineart.jpg',
    title: '9. As Águas se Fecham em Salvação',
    ref: 'Êxodo 14:26-28',
    instruction: '💡 Dica de Pintura: Pinte o estrondo das ondas com azul profundo e muita espuma, destacando o alívio e a vitória na praia!'
  },
  {
    file: '10_cantico_miria_celebracao_lineart.jpg',
    title: '10. O Cântico de Louvor e Gratidão de Miriã',
    ref: 'Êxodo 15:20-21',
    instruction: '💡 Dica de Pintura: Capriche nas fitas coloridas do tamborim de Miriã e pinte os rostos com sorrisos radiantes de muita alegria!'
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
   .fontSize(30)
   .text('ABERTURA DO MAR VERMELHO', 0, 95, { width: PAGE_W, align: 'center' });

doc.fillColor('#0284C7')
   .font('Helvetica-Bold')
   .fontSize(15)
   .text('O Grande Milagre da Travessia • Para Colorir', 0, 138, { width: PAGE_W, align: 'center' });

// Moldura central de Destaque
const frameW = 460;
const frameH = 260;
const frameX = (PAGE_W - frameW) / 2;
const frameY = 175;

doc.roundedRect(frameX, frameY, frameW, frameH, 12)
   .fillAndStroke('#FFFFFF', '#BAE6FD');

const sampleLineArt = path.join(lineartsDir, '07_abertura_mar_muralhas_agua_lineart.jpg');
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
   .text('✨ "Cada cor expressa a fé em um Deus que abre caminhos no meio do mar!" ✨', 55, artistY + 158, { width: PAGE_W - 110, align: 'center' });

doc.fillColor('#64748B')
   .font('Helvetica')
   .fontSize(9)
   .text('Toon Tales Kids • Temporada 2 • Grandes Aventuras Bíblicas', 0, PAGE_H - 45, { width: PAGE_W, align: 'center' });

// ==================== PÁGINAS 2 A 11: AS 10 CENAS ====================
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

  // Imagem Line Art (490 x 275)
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

  // Caixa Pedagógica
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

  // Assinatura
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

// Borda dupla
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
     '"ABERTURA DO MAR VERMELHO: AVENTURAS PARA COLORIR"\n\n' +
     'aprendendo que o Senhor sempre peleja por nós e abre caminhos no meio do mar!',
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

doc.strokeColor('#475569')
   .lineWidth(1)
   .moveTo(70, signBlockY)
   .lineTo(240, signBlockY)
   .stroke();

doc.fillColor('#334155')
   .font('Helvetica-Bold')
   .fontSize(10)
   .text('Papai / Mamãe / Responsável', 70, signBlockY + 6, { width: 170, align: 'center' });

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
   .text('Parabéns pelo lindo trabalho! Que o Senhor continue abençoando suas mãos e seu talento!', 0, PAGE_H - 50, { width: PAGE_W, align: 'center' });

doc.end();

writeStream.on('finish', () => {
  const sizeMb = (fs.statSync(outPdfPath).size / (1024 * 1024)).toFixed(2);
  console.log(`Livro de Colorir Mar Vermelho finalizado com sucesso! (${sizeMb} MB)`);

  try {
    fs.copyFileSync(outPdfPath, desktopPdfPath1);
    console.log(`[COPIADO DESKTOP 1]: ${desktopPdfPath1}`);
  } catch(e) { console.error('Erro Desktop 1:', e.message); }

  try {
    fs.copyFileSync(outPdfPath, desktopPdfPath2);
    console.log(`[COPIADO DESKTOP 2]: ${desktopPdfPath2}`);
  } catch(e) { console.error('Erro Desktop 2:', e.message); }
});
