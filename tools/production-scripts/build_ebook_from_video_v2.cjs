const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const framesDir = path.join(__dirname, 'EDITORIAL_LIBRARY', 'VIDEO_FRAMES_CRIACAO');
const outPdfPath = path.join(__dirname, 'Livro_Ilustrado_Criacao_Completo.pdf');
const desktopPdfPath = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Livro_Ilustrado_Criacao_Completo.pdf';

const doc = new PDFDocument({
  size: 'A4', // 595.28 x 841.89 pt
  margins: { top: 25, bottom: 25, left: 32, right: 32 },
  autoFirstPage: false
});

const writeStream = fs.createWriteStream(outPdfPath);
doc.pipe(writeStream);

const PAGE_W = 595.28;
const PAGE_H = 841.89;

// Premium Editorial Colors
const NAVY = '#0B132B';
const DARK_SLATE = '#1E293B';
const GOLD = '#D97706';
const GOLD_LIGHT = '#FEF3C7';
const SKY_BLUE = '#0284C7';
const TEXT_MUTED = '#64748B';
const CARD_BG = '#F8FAFC';
const CARD_BORDER = '#CBD5E1';

function addPageHeader(doc, title, badgeText, pageNum) {
  // Top Badge
  if (badgeText) {
    doc.roundedRect(32, 24, 130, 22, 11)
       .fillAndStroke(GOLD_LIGHT, GOLD);
    doc.fillColor(GOLD)
       .font('Helvetica-Bold')
       .fontSize(9)
       .text(badgeText, 32, 30, { width: 130, align: 'center' });
  }

  // Header Title
  doc.fillColor(NAVY)
     .font('Helvetica-Bold')
     .fontSize(15)
     .text(title, 172, 25, { width: PAGE_W - 172 - 60, align: 'left' });

  // Page number pill
  doc.roundedRect(PAGE_W - 32 - 42, 24, 42, 22, 11)
     .fillAndStroke('#E0F2FE', SKY_BLUE);
  doc.fillColor(SKY_BLUE)
     .font('Helvetica-Bold')
     .fontSize(9)
     .text(`${pageNum}`, PAGE_W - 32 - 42, 30, { width: 42, align: 'center' });

  // Subtle line
  doc.strokeColor('#E2E8F0')
     .lineWidth(1)
     .moveTo(32, 52)
     .lineTo(PAGE_W - 32, 52)
     .stroke();
}

function addIllustrationAndText(doc, imageFile, title, badgeText, storyText, pageNum) {
  doc.addPage();
  addPageHeader(doc, title, badgeText, pageNum);

  // Exact 9:16 Video Frame (1080 x 1920)
  // Optimal A4 dimensions: width 280, height 497.7
  const imgW = 280;
  const imgH = 497.7;
  const imgX = (PAGE_W - imgW) / 2;
  const imgY = 62;

  // Frame container with outer border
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
  const boxX = 36;
  const boxY = imgY + imgH + 16;
  const boxW = PAGE_W - 72;
  const boxH = 175;

  doc.roundedRect(boxX, boxY, boxW, boxH, 12)
     .fillAndStroke(CARD_BG, CARD_BORDER);

  // Decorative gold indicator bar
  doc.roundedRect(boxX, boxY, 6, boxH, 3)
     .fill(GOLD);

  // Story title inside box
  doc.fillColor(NAVY)
     .font('Helvetica-Bold')
     .fontSize(13)
     .text(title, boxX + 18, boxY + 14, { width: boxW - 36 });

  // Story paragraph
  doc.fillColor(DARK_SLATE)
     .font('Helvetica')
     .fontSize(10.5)
     .lineGap(3.5)
     .text(storyText, boxX + 18, boxY + 36, { width: boxW - 36, align: 'justify' });

  // Footer brand
  doc.fillColor(TEXT_MUTED)
     .font('Helvetica')
     .fontSize(8)
     .text('TOON TALES KIDS • EPISÓDIO 1: A CRIAÇÃO • 100% FIEL AO VÍDEO OFICIAL', 32, PAGE_H - 22, { width: PAGE_W - 64, align: 'center' });
}

// -------------------------------------------------------------
// CAPA OFICIAL (frame_345s.jpg - Logotipo Dourado com Estrelas)
// -------------------------------------------------------------
doc.addPage();
doc.rect(0, 0, PAGE_W, PAGE_H).fill('#070B19');

const coverImgW = 320;
const coverImgH = 568.8;
const coverImgX = (PAGE_W - coverImgW) / 2;
const coverImgY = 100;

doc.roundedRect(coverImgX - 5, coverImgY - 5, coverImgW + 10, coverImgH + 10, 16)
   .fillAndStroke('#0F172A', GOLD);

doc.save();
doc.roundedRect(coverImgX, coverImgY, coverImgW, coverImgH, 12).clip();
doc.image(path.join(framesDir, 'frame_345s.jpg'), coverImgX, coverImgY, { width: coverImgW, height: coverImgH });
doc.restore();

// Top Badge
doc.roundedRect((PAGE_W - 220) / 2, 40, 220, 28, 14)
   .fillAndStroke('#1E293B', GOLD);
doc.fillColor('#FDE047')
   .font('Helvetica-Bold')
   .fontSize(10)
   .text('COLEÇÃO BÍBLIA EM VÍDEO & ÁUDIO', (PAGE_W - 220) / 2, 49, { width: 220, align: 'center' });

// Bottom Typography
doc.fillColor('#FFFFFF')
   .font('Helvetica-Bold')
   .fontSize(30)
   .text('A CRIAÇÃO', 32, coverImgY + coverImgH + 18, { width: PAGE_W - 64, align: 'center' });

doc.fillColor('#FDE047')
   .font('Helvetica-Bold')
   .fontSize(13)
   .text('LIVRO ILUSTRADO OFICIAL • CENAS 100% DO VÍDEO', 32, coverImgY + coverImgH + 54, { width: PAGE_W - 64, align: 'center' });

doc.fillColor('#94A3B8')
   .font('Helvetica')
   .fontSize(10)
   .text('Temporada 1 • Episódio 01 • Toon Tales Kids Studios', 32, coverImgY + coverImgH + 76, { width: PAGE_W - 64, align: 'center' });

// -------------------------------------------------------------
// PÁGINA 1: No Princípio (frame_015s.jpg)
// -------------------------------------------------------------
addIllustrationAndText(
  doc,
  'frame_015s.jpg',
  'No Princípio: A Escuridão e o Abismo das Águas',
  'Gênesis 1:1-2',
  'Antes de haver o mundo que conhecemos, não havia o sol para brilhar, nem montanhas verdes, nem o canto dos passarinhos. Havia apenas uma grande imensidão de águas profundas e silenciosas, cobertas pela escuridão. Mas Deus já estava ali com Seu infinito amor! O Espírito do Senhor pairava suavemente sobre a face das águas, preparando o início de uma história cheia de milagres e surpresas.',
  1
);

// -------------------------------------------------------------
// PÁGINA 2: Dia 1 - As Mãos do Criador e a Luz (frame_195s.jpg)
// -------------------------------------------------------------
addIllustrationAndText(
  doc,
  'frame_195s.jpg',
  'O Primeiro Dia: "Haja Luz!" e o Brilho da Vida',
  'Gênesis 1:3-5',
  'Então Deus estendeu Suas mãos poderosas e falou com amor: "Haja Luz!" Num relance triunfante, raios dourados e feixes cintilantes romperam toda a escuridão. A luz trouxe calor, esperança e vida a todo o universo. Deus separou a luz das trevas, chamando à luz "Dia" e às trevas "Noite". E Deus viu que a luz era muito boa! Foi o primeiro dia.',
  2
);

// -------------------------------------------------------------
// PÁGINA 3: Dia 2 - O Firmamento Azul (frame_225s.jpg)
// -------------------------------------------------------------
addIllustrationAndText(
  doc,
  'frame_225s.jpg',
  'O Segundo Dia: O Firmamento e o Céu Infinito',
  'Gênesis 1:6-8',
  'No segundo dia, Deus olhou para as águas e disse: "Haja um firmamento para separar as águas de cima das águas de baixo." O céu então se abriu em um manto azul puro e límpido. Nuvens brancas e macias começaram a flutuar na brisa calma. Deus chamou ao firmamento "Céu". O ar fresco e limpo estava preparado para abraçar o novo mundo com carinho!',
  3
);

// -------------------------------------------------------------
// PÁGINA 4: Dia 3 - Terra Seca e Cascatas (frame_075s.jpg)
// -------------------------------------------------------------
addIllustrationAndText(
  doc,
  'frame_075s.jpg',
  'O Terceiro Dia: O Surgimento da Terra e dos Mares',
  'Gênesis 1:9-10',
  'Deus ordenou com majestade: "Juntem-se as águas que estão debaixo do céu num só lugar, e apareça a porção seca!" E assim aconteceu! As águas cristalinas correram em rios velozes e formaram os mares azuis. Da terra surgiram colinas onduladas, montanhas imponentes e cascatas de água pura descendo alegremente entre os rochedos.',
  4
);

// -------------------------------------------------------------
// PÁGINA 5: Dia 3 - Flores e Pomares Frutíferos (frame_105s.jpg)
// -------------------------------------------------------------
addIllustrationAndText(
  doc,
  'frame_105s.jpg',
  'O Terceiro Dia: Flores Perfumadas e Frutos Doces',
  'Gênesis 1:11-13',
  'A terra não ficou vazia: Deus ordenou que brotasse relva verdejante, ervas com sementes e árvores cheias de frutos saborosos. Naquele instante desabrocharam girassóis amarelos banhados pelo orvalho da manhã, rosas vermelhas aveludadas e margaridas brilhantes. O mundo ficou colorido, perfumado e cheio de doçura para todos nós!',
  5
);

// -------------------------------------------------------------
// PÁGINA 6: Dia 4 - O Manto Estrelado e a Lua (frame_135s.jpg)
// -------------------------------------------------------------
addIllustrationAndText(
  doc,
  'frame_135s.jpg',
  'O Quarto Dia: O Sol, a Lua Cheia e as Estrelas',
  'Gênesis 1:14-19',
  'Deus olhou para o céu e colocou grandes luzeiros para governar os tempos e as estações: acendeu o Sol resplandecente para iluminar e aquecer o dia com raios de ouro, e no céu noturno colocou a Lua cheia redonda e majestosa. Ao redor da Lua, Deus espalhou miríades de estrelas faiscantes para enfeitar a noite como um teto de diamantes!',
  6
);

// -------------------------------------------------------------
// PÁGINA 7: Dia 5 - O Beija-Flor e os Peixinhos (frame_315s.jpg)
// -------------------------------------------------------------
addIllustrationAndText(
  doc,
  'frame_315s.jpg',
  'O Quinto Dia: Criaturas dos Oceanos e Aves do Céu',
  'Gênesis 1:20-23',
  'Deus declarou com alegria: "Povoem-se as águas de seres viventes e voem as aves sobre a terra!" No mesmo instante, o mar se iluminou com peixinhos de todas as cores deslizando entre corais multicoloridos. E no ar livre, graciosos beija-flores bateram suas asinhas rápidas, entoando o primeiro hino de gratidão ao Criador!',
  7
);

// -------------------------------------------------------------
// PÁGINA 8: Dia 7 - A Paz do Sétimo Dia (frame_490s.jpg)
// -------------------------------------------------------------
addIllustrationAndText(
  doc,
  'frame_490s.jpg',
  'O Sétimo Dia: O Descanso do Criador e a Paz no Mundo',
  'Gênesis 2:1-3',
  'Assim foram terminados o céu, a terra e todas as maravilhas da Criação. Deus contemplou tudo o que havia feito e viu que era excelente e muito bom! No sétimo dia, o Senhor descansou de toda a Sua obra criadora, abençoando e santificando esse dia como um memorial eterno de paz, adoração e amor em família.',
  8
);

// -------------------------------------------------------------
// CONTRACAPA: A Bíblia Viva no Jardim (frame_165s.jpg)
// -------------------------------------------------------------
doc.addPage();
doc.rect(0, 0, PAGE_W, PAGE_H).fill('#070B19');

const backImgW = 320;
const backImgH = 568.8;
const backImgX = (PAGE_W - backImgW) / 2;
const backImgY = 95;

doc.roundedRect(backImgX - 5, backImgY - 5, backImgW + 10, backImgH + 10, 16)
   .fillAndStroke('#0F172A', GOLD);

doc.save();
doc.roundedRect(backImgX, backImgY, backImgW, backImgH, 12).clip();
doc.image(path.join(framesDir, 'frame_165s.jpg'), backImgX, backImgY, { width: backImgW, height: backImgH });
doc.restore();

// Message
doc.fillColor('#FFFFFF')
   .font('Helvetica-Bold')
   .fontSize(19)
   .text('A Bíblia Que Ganha Vida Para Nossos Filhos', 32, backImgY + backImgH + 20, { width: PAGE_W - 64, align: 'center' });

doc.fillColor('#CBD5E1')
   .font('Helvetica')
   .fontSize(11)
   .lineGap(3)
   .text('Toon Tales Kids integra cinema de animação, leitura ilustrada, teleprompter com narração bíblica e livros para colorir. Toda a experiência visual é 100% conectada.', 36, backImgY + backImgH + 46, { width: PAGE_W - 72, align: 'center' });

doc.fillColor('#FDE047')
   .font('Helvetica-Bold')
   .fontSize(10)
   .text('WWW.TOONTALESKIDS.COM • COLEÇÃO OFICIAL BÍBLIA EM ÁUDIO', 32, PAGE_H - 28, { width: PAGE_W - 64, align: 'center' });

doc.end();

writeStream.on('finish', () => {
  console.log('PDF generated successfully at:', outPdfPath);
  fs.copyFileSync(outPdfPath, desktopPdfPath);
  console.log('PDF copied to Desktop at:', desktopPdfPath);
});
