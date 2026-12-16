const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const lineartsDir = path.join(__dirname, 'EDITORIAL_LIBRARY', 'LINEARTS_CRIACAO');

const scenes = [
  { id: 'cover', title: 'A CRIAÇÃO - LIVRO PARA COLORIR', verse: 'Toon Tales Kids Oficial' },
  { id: 'p1', title: 'No Princípio: As Águas e a Escuridão', verse: 'Gênesis 1:1-2' },
  { id: 'p2', title: 'Primeiro Dia: As Mãos de Deus e a Luz', verse: 'Gênesis 1:3-5' },
  { id: 'p3', title: 'Segundo Dia: O Céu Azul e o Firmamento', verse: 'Gênesis 1:6-8' },
  { id: 'p4', title: 'Terceiro Dia: A Terra Seca e as Cascatas', verse: 'Gênesis 1:9-10' },
  { id: 'p5', title: 'Terceiro Dia: O Perfume das Flores', verse: 'Gênesis 1:11-13' },
  { id: 'p6', title: 'Quarto Dia: A Lua Cheia e as Estrelas', verse: 'Gênesis 1:14-19' },
  { id: 'p7', title: 'Quinto Dia: As Aves e os Peixinhos nos Corais', verse: 'Gênesis 1:20-23' },
  { id: 'p8', title: 'Sétimo Dia: O Descanso do Criador e a Paz', verse: 'Gênesis 2:1-3' },
  { id: 'p9', title: 'A Palavra Viva: Histórias Que Iluminam', verse: 'Toon Tales Kids' },
];

const outPdfPath = path.join(__dirname, 'Livro_Colorir_Criacao_Completo.pdf');
const desktopPdfPath = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Livro_Colorir_Criacao_Completo.pdf';

// Margins: 0 to prevent automatic blank overflow pages
const doc = new PDFDocument({
  size: 'A4',
  margins: { top: 0, bottom: 0, left: 0, right: 0 },
  autoFirstPage: false
});

const writeStream = fs.createWriteStream(outPdfPath);
doc.pipe(writeStream);

const PAGE_W = 595.28;
const PAGE_H = 841.89;

for (let i = 0; i < scenes.length; i++) {
  const sc = scenes[i];
  doc.addPage();

  const lineImgPath = path.join(lineartsDir, `${sc.id}_lineart.jpg`);

  if (i === 0) {
    // Coloring Cover Page
    doc.roundedRect(30, 30, PAGE_W - 60, PAGE_H - 60, 16)
       .lineWidth(3)
       .stroke('#1E293B');

    doc.fillColor('#0F172A')
       .font('Helvetica-Bold')
       .fontSize(22)
       .text('TOON TALES KIDS', 36, 48, { width: PAGE_W - 72, align: 'center', lineBreak: false });

    doc.fillColor('#475569')
       .font('Helvetica-Bold')
       .fontSize(15)
       .text('LIVRO OFICIAL PARA COLORIR', 36, 75, { width: PAGE_W - 72, align: 'center', lineBreak: false });

    doc.fillColor('#0F172A')
       .font('Helvetica-Bold')
       .fontSize(26)
       .text('A CRIAÇÃO', 36, 98, { width: PAGE_W - 72, align: 'center', lineBreak: false });

    // Cover Line Art
    const imgW = 270;
    const imgH = 480;
    const imgX = (PAGE_W - imgW) / 2;
    const imgY = 140;

    doc.roundedRect(imgX - 3, imgY - 3, imgW + 6, imgH + 6, 12)
       .lineWidth(2)
       .stroke('#94A3B8');

    doc.save();
    doc.roundedRect(imgX, imgY, imgW, imgH, 10).clip();
    doc.image(lineImgPath, imgX, imgY, { width: imgW, height: imgH });
    doc.restore();

    doc.fillColor('#64748B')
       .font('Helvetica')
       .fontSize(11)
       .text('Traços 100% fiéis às cenas da animação do episódio 1!', 36, PAGE_H - 120, { width: PAGE_W - 72, align: 'center', lineBreak: false });

    // Name field
    doc.fontSize(11).font('Helvetica-Bold').fillColor('#1E293B')
       .text('Artista: ____________________________________________________', 60, PAGE_H - 85, { lineBreak: false });
  } else {
    // Internal Coloring Page
    // Header
    doc.roundedRect(36, 26, 130, 20, 10)
       .lineWidth(1.5)
       .stroke('#1E293B');
    doc.fillColor('#1E293B')
       .font('Helvetica-Bold')
       .fontSize(9)
       .text(sc.verse, 36, 31, { width: 130, align: 'center', lineBreak: false });

    doc.fillColor('#0F172A')
       .font('Helvetica-Bold')
       .fontSize(13)
       .text(sc.title, 175, 27, { width: PAGE_W - 175 - 55, lineBreak: false });

    doc.roundedRect(PAGE_W - 36 - 36, 26, 36, 20, 10)
       .lineWidth(1.5)
       .stroke('#1E293B');
    doc.fillColor('#1E293B')
       .font('Helvetica-Bold')
       .fontSize(9)
       .text(`${i}`, PAGE_W - 36 - 36, 31, { width: 36, align: 'center', lineBreak: false });

    // Large Coloring Frame
    const imgW = 310;
    const imgH = 551.1;
    const imgX = (PAGE_W - imgW) / 2;
    const imgY = 60;

    doc.roundedRect(imgX - 3, imgY - 3, imgW + 6, imgH + 6, 10)
       .lineWidth(2)
       .stroke('#1E293B');

    doc.save();
    doc.roundedRect(imgX, imgY, imgW, imgH, 8).clip();
    doc.image(lineImgPath, imgX, imgY, { width: imgW, height: imgH });
    doc.restore();

    // Bottom banner for child
    doc.fillColor('#475569')
       .font('Helvetica-Bold')
       .fontSize(10)
       .text('Pinte com suas cores favoritas! Dica: use tons de dourado, verde, azul e rosa como no vídeo.', 36, PAGE_H - 120, { width: PAGE_W - 72, align: 'center', lineBreak: false });

    // Footer brand
    doc.fillColor('#94A3B8')
       .font('Helvetica')
       .fontSize(8)
       .text('TOON TALES KIDS • LIVRO OFICIAL PARA COLORIR • EPISÓDIO 1: A CRIAÇÃO', 36, PAGE_H - 30, { width: PAGE_W - 72, align: 'center', lineBreak: false });
  }
}

doc.end();

writeStream.on('finish', () => {
  console.log('Fixed Coloring book PDF generated at:', outPdfPath);
  fs.copyFileSync(outPdfPath, desktopPdfPath);
  console.log('Fixed Coloring book PDF copied to Desktop at:', desktopPdfPath);
});
