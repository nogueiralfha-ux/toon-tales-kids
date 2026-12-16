const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const framesDir = path.join(__dirname, 'EDITORIAL_LIBRARY', 'ALL_FRAMES_10S');
const outPdfPath = path.join(__dirname, 'Livro_Ilustrado_Criacao_Completo.pdf');
const desktopPdfPath = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Livro_Ilustrado_Criacao_Completo.pdf';

const doc = new PDFDocument({
  size: 'A4', // 595.28 x 841.89
  margins: { top: 30, bottom: 30, left: 36, right: 36 },
  autoFirstPage: false
});

const writeStream = fs.createWriteStream(outPdfPath);
doc.pipe(writeStream);

const PAGE_W = 595.28;
const PAGE_H = 841.89;

// Colors
const NAVY = '#0B132B';
const DARK_SLATE = '#1E293B';
const GOLD = '#D97706';
const GOLD_LIGHT = '#FEF3C7';
const SKY_BLUE = '#0284C7';
const TEXT_MUTED = '#64748B';
const CARD_BG = '#F8FAFC';
const CARD_BORDER = '#E2E8F0';

function addPageHeader(doc, title, badgeText, pageNum) {
  // Top Badge
  if (badgeText) {
    doc.roundedRect(36, 28, 140, 20, 10)
       .fillAndStroke(GOLD_LIGHT, GOLD);
    doc.fillColor(GOLD)
       .font('Helvetica-Bold')
       .fontSize(9)
       .text(badgeText, 36, 33, { width: 140, align: 'center' });
  }

  // Header Title
  doc.fillColor(NAVY)
     .font('Helvetica-Bold')
     .fontSize(16)
     .text(title, 190, 28, { width: PAGE_W - 190 - 70, align: 'left' });

  // Page number pill
  doc.roundedRect(PAGE_W - 36 - 45, 28, 45, 20, 10)
     .fillAndStroke('#E0F2FE', SKY_BLUE);
  doc.fillColor(SKY_BLUE)
     .font('Helvetica-Bold')
     .fontSize(9)
     .text(`${pageNum}`, PAGE_W - 36 - 45, 33, { width: 45, align: 'center' });

  // Subtle separator line
  doc.strokeColor('#E2E8F0')
     .lineWidth(1)
     .moveTo(36, 54)
     .lineTo(PAGE_W - 36, 54)
     .stroke();
}

function addIllustrationAndText(doc, imageFile, title, badgeText, storyText, pageNum) {
  doc.addPage();
  addPageHeader(doc, title, badgeText, pageNum);

  // Card for the 9:16 Video Frame
  // Frame original: 1080 x 1920 (aspect ratio 9:16 = 0.5625)
  // We want a large, crisp frame centered in upper half
  const imgW = 280;
  const imgH = 497.7;
  const imgX = (PAGE_W - imgW) / 2;
  const imgY = 66;

  // Background drop shadow / frame border
  doc.roundedRect(imgX - 4, imgY - 4, imgW + 8, imgH + 8, 12)
     .fillAndStroke('#FFFFFF', '#CBD5E1');

  // Embed image
  const imgPath = path.join(framesDir, imageFile);
  if (fs.existsSync(imgPath)) {
    doc.save();
    doc.roundedRect(imgX, imgY, imgW, imgH, 8).clip();
    doc.image(imgPath, imgX, imgY, { width: imgW, height: imgH });
    doc.restore();
  }

  // Story Box below image
  const boxX = 40;
  const boxY = imgY + imgH + 16; // ~580
  const boxW = PAGE_W - 80;
  const boxH = 175;

  doc.roundedRect(boxX, boxY, boxW, boxH, 12)
     .fillAndStroke(CARD_BG, CARD_BORDER);

  // Decorative side bar
  doc.roundedRect(boxX, boxY, 6, boxH, 3)
     .fill(GOLD);

  // Story title inside box
  doc.fillColor(NAVY)
     .font('Helvetica-Bold')
     .fontSize(13)
     .text(title, boxX + 20, boxY + 14, { width: boxW - 40 });

  // Story paragraph
  doc.fillColor(DARK_SLATE)
     .font('Helvetica')
     .fontSize(11)
     .lineGap(3.5)
     .text(storyText, boxX + 20, boxY + 36, { width: boxW - 40, align: 'justify' });

  // Footer footer brand
  doc.fillColor(TEXT_MUTED)
     .font('Helvetica')
     .fontSize(8)
     .text('TOON TALES KIDS • EPISÓDIO 1: A CRIAÇÃO • 100% FIEL À ANIMAÇÃO', 36, PAGE_H - 24, { width: PAGE_W - 72, align: 'center' });
}

// -------------------------------------------------------------
// 1. CAPA OFICIAL (Dark Celestial Luxury)
// -------------------------------------------------------------
doc.addPage();
// Deep space gradient / background
doc.rect(0, 0, PAGE_W, PAGE_H).fill('#070B19');

// Glowing stars frame from video (frame_001.jpg)
const coverImgW = 320;
const coverImgH = 568.8;
const coverImgX = (PAGE_W - coverImgW) / 2;
const coverImgY = 110;

doc.roundedRect(coverImgX - 5, coverImgY - 5, coverImgW + 10, coverImgH + 10, 16)
   .fillAndStroke('#0F172A', GOLD);

doc.save();
doc.roundedRect(coverImgX, coverImgY, coverImgW, coverImgH, 12).clip();
doc.image(path.join(framesDir, 'frame_001.jpg'), coverImgX, coverImgY, { width: coverImgW, height: coverImgH });
doc.restore();

// Cover Header
doc.roundedRect((PAGE_W - 200) / 2, 45, 200, 26, 13)
   .fillAndStroke('#1E293B', GOLD);
doc.fillColor('#FDE047')
   .font('Helvetica-Bold')
   .fontSize(10)
   .text('COLEÇÃO BÍBLIA INFANTIL', (PAGE_W - 200) / 2, 53, { width: 200, align: 'center' });

// Cover Footer Typography
doc.fillColor('#FFFFFF')
   .font('Helvetica-Bold')
   .fontSize(28)
   .text('A CRIAÇÃO', 36, coverImgY + coverImgH + 20, { width: PAGE_W - 72, align: 'center' });

doc.fillColor('#FDE047')
   .font('Helvetica-Bold')
   .fontSize(13)
   .text('LIVRO ILUSTRADO OFICIAL • FOTOGRAMAS DA ANIMAÇÃO', 36, coverImgY + coverImgH + 56, { width: PAGE_W - 72, align: 'center' });

doc.fillColor('#94A3B8')
   .font('Helvetica')
   .fontSize(10)
   .text('Temporada 1 • Episódio 01 • Toon Tales Kids Studios', 36, coverImgY + coverImgH + 78, { width: PAGE_W - 72, align: 'center' });

// -------------------------------------------------------------
// PÁGINA 1: No Princípio (frame_002.jpg)
// -------------------------------------------------------------
addIllustrationAndText(
  doc,
  'frame_002.jpg',
  'No Princípio: A Escuridão e o Abismo',
  'Gênesis 1:1-2',
  'No começo de todas as coisas, não havia terra, nem céu azul, nem pessoas e nem animais. Havia apenas uma profunda imensidão de águas cobertas por escuridão e um grande silêncio. Mas Deus estava ali desde a eternidade! O Espírito do Senhor pairava suavemente com infinito amor sobre a superfície daquele abismo, preparando um plano maravilhoso que estava a ponto de começar!',
  1
);

// -------------------------------------------------------------
// PÁGINA 2: As Mãos do Criador e o Primeiro Dia (frame_020.jpg)
// -------------------------------------------------------------
addIllustrationAndText(
  doc,
  'frame_020.jpg',
  'Primeiro Dia: As Mãos de Deus e a Luz',
  'Gênesis 1:3-5',
  'O Deus Todo-Poderoso abriu Suas mãos gloriosas e ordenou com autoridade e ternura: "Haja Luz!" Naquele mesmo segundo, centelhas de ouro e um clarão cintilante rasgaram a escuridão absoluta. A luz preencheu todo o espaço com calor e vida. Deus separou a luz das trevas, chamando à luz "Dia" e às trevas "Noite". Houve tarde e manhã: o primeiro dia!',
  2
);

// -------------------------------------------------------------
// PÁGINA 3: O Segundo Dia - Céu e Firmamento (frame_021.jpg)
// -------------------------------------------------------------
addIllustrationAndText(
  doc,
  'frame_021.jpg',
  'Segundo Dia: O Céu Azul e o Firmamento',
  'Gênesis 1:6-8',
  'No segundo dia, Deus disse: "Haja um firmamento no meio das águas para separar as águas de cima das águas de baixo." O céu se desdobrou em um lindo manto azul, fresco e límpido. Nuvens fofas e alvas começaram a pairar pacificamente na brisa suave. Deus chamou ao firmamento "Céu". A atmosfera perfeita da terra estava pronta!',
  3
);

// -------------------------------------------------------------
// PÁGINA 4: O Terceiro Dia - A Terra Seca e os Mares (frame_008.jpg)
// -------------------------------------------------------------
addIllustrationAndText(
  doc,
  'frame_008.jpg',
  'Terceiro Dia: O Surgimento da Terra e dos Mares',
  'Gênesis 1:9-10',
  'Deus falou: "Juntem-se as águas que estão debaixo do céu num só lugar, e apareça a terra seca!" E assim foi feito! O oceano obedeceu e recuou, revelando colinas verdejantes, rochedos imponentes e praias de areia macia. Das montanhas, cascatas de água pura e cristalina desciam correndo em direção ao mar azul. Deus viu que isso era muito bom!',
  4
);

// -------------------------------------------------------------
// PÁGINA 5: O Terceiro Dia - Flores e Frutos (frame_010.jpg)
// -------------------------------------------------------------
addIllustrationAndText(
  doc,
  'frame_010.jpg',
  'Terceiro Dia: O Desabrochar das Flores e Pomares',
  'Gênesis 1:11-13',
  'Deus continuou decorando o mundo: "Produza a terra relva, ervas que deem sementes e árvores com frutos suculentos!" Imediatamente o planeta se encheu de perfume: girassóis amarelos abriram suas pétalas com gotas de orvalho, rosas vermelhas perfumaram o ar e macieiras e laranjeiras se cobriram de frutos doces e coloridos!',
  5
);

// -------------------------------------------------------------
// PÁGINA 6: O Quarto Dia - O Sol, a Lua e as Estrelas (frame_014.jpg)
// -------------------------------------------------------------
addIllustrationAndText(
  doc,
  'frame_014.jpg',
  'Quarto Dia: Os Astros e o Manto Estrelado',
  'Gênesis 1:14-19',
  'Deus ordenou: "Haja luzeiros na expansão dos céus para governar os dias e as noites!" Ele acendeu o Sol radiante para aquecer as manhãs com seus raios de ouro, e colocou no céu a Lua cheia redonda e prateada. Ao lado da Lua, Deus espalhou milhares de estrelas faiscantes para iluminar a noite como pequeninas luzes dançantes no infinito!',
  6
);

// -------------------------------------------------------------
// PÁGINA 7: O Quinto Dia - Pássaros e Criaturas Marinhas (frame_031.jpg)
// -------------------------------------------------------------
addIllustrationAndText(
  doc,
  'frame_031.jpg',
  'Quinto Dia: As Aves dos Céus e os Peixes do Mar',
  'Gênesis 1:20-23',
  'Deus disse: "Encham-se as águas de seres vivos e voem as aves sobre a terra sob o firmamento do céu!" Em um instante, o mar ganhou vida: cardumes de peixinhos reluzentes começaram a nadar pelos recifes de corais. E no ar, beija-flores velozes bateram asas coloridas, enchendo a Criação com seu canto feliz e encantador!',
  7
);

// -------------------------------------------------------------
// PÁGINA 8: O Sétimo Dia - O Descanso e a Bênção (frame_050.jpg)
// -------------------------------------------------------------
addIllustrationAndText(
  doc,
  'frame_050.jpg',
  'Sétimo Dia: O Descanso do Criador e a Paz',
  'Gênesis 2:1-3',
  'Assim se completaram os céus, a terra e tudo o que neles há. No sétimo dia, Deus contemplou com imenso amor e ternura toda a Sua Criação. Tudo estava em perfeita paz, beleza e harmonia. O Senhor então abençoou o sétimo dia e o santificou, descansando de toda a Sua maravilhosa obra criadora!',
  8
);

// -------------------------------------------------------------
// PÁGINA 9: CONTRACAPA - O Livro Sagrado da Vida (frame_051.jpg)
// -------------------------------------------------------------
doc.addPage();
doc.rect(0, 0, PAGE_W, PAGE_H).fill('#070B19');

const backImgW = 320;
const backImgH = 568.8;
const backImgX = (PAGE_W - backImgW) / 2;
const backImgY = 100;

doc.roundedRect(backImgX - 5, backImgY - 5, backImgW + 10, backImgH + 10, 16)
   .fillAndStroke('#0F172A', GOLD);

doc.save();
doc.roundedRect(backImgX, backImgY, backImgW, backImgH, 12).clip();
doc.image(path.join(framesDir, 'frame_051.jpg'), backImgX, backImgY, { width: backImgW, height: backImgH });
doc.restore();

// Message
doc.fillColor('#FFFFFF')
   .font('Helvetica-Bold')
   .fontSize(18)
   .text('Histórias Que Edificam o Coração', 36, backImgY + backImgH + 20, { width: PAGE_W - 72, align: 'center' });

doc.fillColor('#CBD5E1')
   .font('Helvetica')
   .fontSize(11)
   .text('Toon Tales Kids conecta o universo visual da animação com a leitura familiar, audiolivro e teleprompter em uma experiência interativa sem precedentes.', 40, backImgY + backImgH + 46, { width: PAGE_W - 80, align: 'center' });

doc.fillColor('#FDE047')
   .font('Helvetica-Bold')
   .fontSize(10)
   .text('WWW.TOONTALESKIDS.COM • TODOS OS DIREITOS RESERVADOS', 36, PAGE_H - 30, { width: PAGE_W - 72, align: 'center' });

// End PDF
doc.end();

writeStream.on('finish', () => {
  console.log('PDF generated successfully at:', outPdfPath);
  // Copy to Desktop
  fs.copyFileSync(outPdfPath, desktopPdfPath);
  console.log('PDF copied to Desktop at:', desktopPdfPath);
});
