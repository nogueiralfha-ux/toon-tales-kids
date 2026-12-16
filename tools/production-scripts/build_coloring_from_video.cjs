const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const ffmpeg = path.join(__dirname, 'node_modules', 'ffmpeg-static', 'ffmpeg.exe');
const framesDir = path.join(__dirname, 'EDITORIAL_LIBRARY', 'VIDEO_FRAMES_CRIACAO');
const lineartsDir = path.join(__dirname, 'EDITORIAL_LIBRARY', 'LINEARTS_CRIACAO');

if (!fs.existsSync(lineartsDir)) {
  fs.mkdirSync(lineartsDir, { recursive: true });
}

const scenes = [
  { id: 'cover', src: 'frame_345s.jpg', title: 'A CRIAÇÃO - LIVRO PARA COLORIR', verse: 'Toon Tales Kids Oficial' },
  { id: 'p1', src: 'frame_015s.jpg', title: 'No Princípio: As Águas e a Escuridão', verse: 'Gênesis 1:1-2' },
  { id: 'p2', src: 'frame_195s.jpg', title: 'Primeiro Dia: As Mãos de Deus e a Luz', verse: 'Gênesis 1:3-5' },
  { id: 'p3', src: 'frame_225s.jpg', title: 'Segundo Dia: O Céu Azul e o Firmamento', verse: 'Gênesis 1:6-8' },
  { id: 'p4', src: 'frame_075s.jpg', title: 'Terceiro Dia: A Terra Seca e as Cascatas', verse: 'Gênesis 1:9-10' },
  { id: 'p5', src: 'frame_105s.jpg', title: 'Terceiro Dia: O Perfume das Flores', verse: 'Gênesis 1:11-13' },
  { id: 'p6', src: 'frame_135s.jpg', title: 'Quarto Dia: A Lua Cheia e as Estrelas', verse: 'Gênesis 1:14-19' },
  { id: 'p7', src: 'frame_315s.jpg', title: 'Quinto Dia: As Aves e os Peixinhos nos Corais', verse: 'Gênesis 1:20-23' },
  { id: 'p8', src: 'frame_490s.jpg', title: 'Sétimo Dia: O Descanso do Criador e a Paz', verse: 'Gênesis 2:1-3' },
  { id: 'p9', src: 'frame_165s.jpg', title: 'A Palavra Viva: Histórias Que Iluminam', verse: 'Toon Tales Kids' },
];

console.log('Generating line arts from video frames...');
for (const sc of scenes) {
  const inImg = path.join(framesDir, sc.src);
  const outImg = path.join(lineartsDir, `${sc.id}_lineart.jpg`);
  execSync(`"${ffmpeg}" -y -i "${inImg}" -vf "edgedetect=low=0.07:high=0.22,negate" -frames:v 1 "${outImg}"`);
  console.log(`Generated: ${sc.id}_lineart.jpg`);
}

// Build PDF
const outPdfPath = path.join(__dirname, 'Livro_Colorir_Criacao_Completo.pdf');
const desktopPdfPath = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Livro_Colorir_Criacao_Completo.pdf';

const doc = new PDFDocument({
  size: 'A4',
  margins: { top: 30, bottom: 30, left: 36, right: 36 },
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
       .fontSize(24)
       .text('TOON TALES KIDS', 36, 50, { width: PAGE_W - 72, align: 'center' });

    doc.fillColor('#475569')
       .font('Helvetica-Bold')
       .fontSize(16)
       .text('LIVRO OFICIAL PARA COLORIR', 36, 80, { width: PAGE_W - 72, align: 'center' });

    doc.fillColor('#0F172A')
       .font('Helvetica-Bold')
       .fontSize(28)
       .text('A CRIAÇÃO', 36, 105, { width: PAGE_W - 72, align: 'center' });

    // Cover Line Art (300 x 533)
    const imgW = 290;
    const imgH = 515.5;
    const imgX = (PAGE_W - imgW) / 2;
    const imgY = 150;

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
       .text('Traços 100% fiéis às cenas da animação do episódio 1!', 36, PAGE_H - 120, { width: PAGE_W - 72, align: 'center' });

    // Name field
    doc.fontSize(11).font('Helvetica-Bold').fillColor('#1E293B')
       .text('Artista: ____________________________________________________', 60, PAGE_H - 85);
  } else {
    // Internal Coloring Page
    // Header
    doc.roundedRect(36, 26, 130, 20, 10)
       .lineWidth(1.5)
       .stroke('#1E293B');
    doc.fillColor('#1E293B')
       .font('Helvetica-Bold')
       .fontSize(9)
       .text(sc.verse, 36, 31, { width: 130, align: 'center' });

    doc.fillColor('#0F172A')
       .font('Helvetica-Bold')
       .fontSize(14)
       .text(sc.title, 175, 27, { width: PAGE_W - 175 - 60 });

    doc.roundedRect(PAGE_W - 36 - 40, 26, 40, 20, 10)
       .lineWidth(1.5)
       .stroke('#1E293B');
    doc.fillColor('#1E293B')
       .font('Helvetica-Bold')
       .fontSize(9)
       .text(`${i}`, PAGE_W - 36 - 40, 31, { width: 40, align: 'center' });

    // Large Coloring Frame
    const imgW = 330;
    const imgH = 586.6;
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
       .text('Pinte com suas cores favoritas! Dica: use tons de dourado, verde, azul e rosa como no vídeo.', 36, PAGE_H - 120, { width: PAGE_W - 72, align: 'center' });

    // Footer brand
    doc.fillColor('#94A3B8')
       .font('Helvetica')
       .fontSize(8)
       .text('TOON TALES KIDS • LIVRO OFICIAL PARA COLORIR • EPISÓDIO 1: A CRIAÇÃO', 36, PAGE_H - 30, { width: PAGE_W - 72, align: 'center' });
  }
}

doc.end();

writeStream.on('finish', () => {
  console.log('Coloring book PDF generated at:', outPdfPath);
  fs.copyFileSync(outPdfPath, desktopPdfPath);
  console.log('Coloring book PDF copied to Desktop at:', desktopPdfPath);
});
