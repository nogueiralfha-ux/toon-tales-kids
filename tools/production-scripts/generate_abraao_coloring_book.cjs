const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const lineartsDir = path.resolve('EDITORIAL_LIBRARY/LINEARTS_ABRAAO');
const outPdfPath = path.resolve('Livro_Colorir_Abraao_Completo.pdf');
const desktopPdfPath1 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Livro_Colorir_Abraao_Completo.pdf';
const desktopPdfPath2 = 'C:\\Users\\lucia\\Desktop\\Livro_Colorir_Abraao_Completo.pdf';

const doc = new PDFDocument({
  size: 'A4', // 595.28 x 841.89 pt
  margins: { top: 0, bottom: 0, left: 0, right: 0 },
  autoFirstPage: false
});

const writeStream = fs.createWriteStream(outPdfPath);
doc.pipe(writeStream);

const PAGE_W = 595.28;
const PAGE_H = 841.89;

const coloringScenes = [
  {
    file: 'scene_01_ur_deserto_lineart.jpg',
    title: '1. Uma Voz no Silencio do Deserto',
    ref: 'Genesis 12:1',
    instruction: '* Dica de Pintura: Pinte a noite estrelada com azul profundo e as tendas de Abrão com tons de bege e terra!'
  },
  {
    file: 'scene_02_chamado_lineart.jpg',
    title: '2. O Chamado do Criador no Deserto',
    ref: 'Genesis 12:1-2',
    instruction: '* Dica de Pintura: Destaque a luz divina descendo do ceu em amarelo dourado brilhante e a tunica de Abrão!'
  },
  {
    file: 'scene_03_sara_tenda_lineart.jpg',
    title: '3. A Decisao com Sara na Tenda',
    ref: 'Genesis 12:4',
    instruction: '* Dica de Pintura: Pinte a lamparina com cores quentes e aconchegantes, e os tapetes com lindos padroes!'
  },
  {
    file: 'scene_04_caravana_lineart.jpg',
    title: '4. A Grande Caravana no Deserto',
    ref: 'Genesis 12:5',
    instruction: '* Dica de Pintura: Use tons de areia dourada para as dunas e marrom suave para os simpaticos camelos!'
  },
  {
    file: 'scene_05_canaa_altar_lineart.jpg',
    title: '5. A Terra Prometida e o Altar de Gratidao',
    ref: 'Genesis 12:7',
    instruction: '* Dica de Pintura: Pinte as colinas de Canaã com verde vivo e as flores campestres com muitas cores alegres!'
  },
  {
    file: 'scene_06_estrelas_lineart.jpg',
    title: '6. As Estrelas e a Grande Promessa',
    ref: 'Genesis 15:5',
    instruction: '* Dica de Pintura: Pinte o ceu de azul marinho e cada estrelinha com lapis amarelo ou prata brilhante!'
  },
  {
    file: 'scene_07_alianca_futuro_lineart.jpg',
    title: '7. A Alianca Eterna e Novos Nomes',
    ref: 'Genesis 17:1-7',
    instruction: '* Dica de Pintura: Pinte o raio da alianca divina com cores reluzentes de dourado e paz celeste!'
  },
  {
    file: 'scene_08_visitantes_lineart.jpg',
    title: '8. Os Mensageiros sob os Carvalhos de Manre',
    ref: 'Genesis 18:1-10',
    instruction: '* Dica de Pintura: Pinte a copa frondosa do carvalho em verde e as vestes dos anjos com branco radiante!'
  },
  {
    file: 'scene_09_isaque_nascimento_lineart.jpg',
    title: '9. O Menino do Riso: Nasce Isaque!',
    ref: 'Genesis 21:1-3',
    instruction: '* Dica de Pintura: Pinte o bebe Isaque com muito carinho e os sorrisos felizes de Abraao e Sara!'
  },
  {
    file: 'scene_10_isaque_estrelas_lineart.jpg',
    title: '10. Abraao e Isaque sob as Estrelas',
    ref: 'Hebreus 11:12',
    instruction: '* Dica de Pintura: Pinte o ceu noturno repleto de constelacoes e as roupas de pai e filho em harmonia!'
  }
];

// ==========================================
// PÁGINA 1: CAPA PARA COLORIR
// ==========================================
doc.addPage();

// Outer border
doc.roundedRect(30, 30, PAGE_W - 60, PAGE_H - 60, 16)
   .lineWidth(3)
   .stroke('#1E293B');

// Inner fine line
doc.roundedRect(34, 34, PAGE_W - 68, PAGE_H - 68, 14)
   .lineWidth(1)
   .stroke('#94A3B8');

// Title Badge
doc.roundedRect(48, 50, PAGE_W - 96, 75, 12)
   .fillAndStroke('#F8FAFC', '#1E293B');

doc.fillColor('#0F172A')
   .font('Helvetica-Bold')
   .fontSize(22)
   .text('ABRAAO E AS ESTRELAS', 48, 62, { width: PAGE_W - 96, align: 'center', lineBreak: false });

doc.fillColor('#D97706')
   .font('Helvetica-Bold')
   .fontSize(11)
   .text('LIVRO OFICIAL PARA COLORIR - EDICAO ESPECIAL MASTER', 48, 88, { width: PAGE_W - 96, align: 'center', lineBreak: false });

doc.fillColor('#64748B')
   .font('Helvetica')
   .fontSize(9.5)
   .text('10 Grandes Momentos Biblicos de Fe, Obediencia e Promessa para Pintar', 48, 104, { width: PAGE_W - 96, align: 'center', lineBreak: false });

// Cover Line Art Image (480 x 270)
const coverLineartPath = path.join(lineartsDir, 'cover_abraao_lineart.jpg');
const cImgW = 480;
const cImgH = 270;
const cImgX = (PAGE_W - cImgW) / 2;
const cImgY = 145;

doc.roundedRect(cImgX - 3, cImgY - 3, cImgW + 6, cImgH + 6, 12)
   .fillAndStroke('#FFFFFF', '#334155');

if (fs.existsSync(coverLineartPath)) {
  doc.save();
  doc.roundedRect(cImgX, cImgY, cImgW, cImgH, 10).clip();
  doc.image(coverLineartPath, cImgX, cImgY, { width: cImgW, height: cImgH });
  doc.restore();
}

// Student Info Box
const infoY = cImgY + cImgH + 20;
doc.roundedRect(48, infoY, PAGE_W - 96, 210, 12)
   .fillAndStroke('#F8FAFC', '#94A3B8');

doc.fillColor('#0F172A')
   .font('Helvetica-Bold')
   .fontSize(13)
   .text('FICHA DO PEQUENO ARTISTA DA FE', 48, infoY + 16, { width: PAGE_W - 96, align: 'center' });

doc.fillColor('#334155')
   .font('Helvetica')
   .fontSize(11)
   .text('Este livro de colorir pertence ao brilhante artista:', 68, infoY + 45);

doc.fillColor('#0F172A')
   .font('Helvetica-Bold')
   .fontSize(11)
   .text('Nome: ____________________________________________________', 68, infoY + 70);

doc.fillColor('#0F172A')
   .font('Helvetica-Bold')
   .fontSize(11)
   .text('Idade: ________ anos       Data de Inicio: _____ / _____ / 2026', 68, infoY + 105);

doc.fillColor('#475569')
   .font('Helvetica-Oblique')
   .fontSize(10)
   .text('Use lapis de cor, canetinhas, giz de cera e muita imaginacao!', 68, infoY + 145, { width: PAGE_W - 136, align: 'center' });

doc.fillColor('#94A3B8')
   .font('Helvetica')
   .fontSize(8.5)
   .text('Toon Tales Kids Studios - Episodio 5: Abraao e as Estrelas', 36, PAGE_H - 50, { width: PAGE_W - 72, align: 'center', lineBreak: false });

// ==========================================
// PÁGINAS 2 a 11: 10 CENAS PARA COLORIR
// ==========================================
coloringScenes.forEach((scene, index) => {
  doc.addPage();

  // Page border
  doc.roundedRect(30, 30, PAGE_W - 60, PAGE_H - 60, 12)
     .lineWidth(1.5)
     .stroke('#334155');

  // Header Title Box
  doc.roundedRect(44, 42, PAGE_W - 88, 44, 8)
     .fillAndStroke('#F8FAFC', '#CBD5E1');

  // Page number badge
  doc.roundedRect(50, 48, 30, 32, 6)
     .fillAndStroke('#0F172A', '#D97706');
  doc.fillColor('#FDE047')
     .font('Helvetica-Bold')
     .fontSize(14)
     .text(`${index + 1}`, 50, 56, { width: 30, align: 'center', lineBreak: false });

  // Title text
  doc.fillColor('#0F172A')
     .font('Helvetica-Bold')
     .fontSize(13)
     .text(scene.title, 90, 50, { width: PAGE_W - 190, lineBreak: false });

  // Biblical reference
  doc.fillColor('#D97706')
     .font('Helvetica-Bold')
     .fontSize(9.5)
     .text(scene.ref, 90, 68, { width: PAGE_W - 190, lineBreak: false });

  // Scene Line Art Image
  const imgPath = path.join(lineartsDir, scene.file);
  const imgW = 490;
  const imgH = 490 * (768 / 1376); // ~273.5 pt
  const imgX = (PAGE_W - imgW) / 2;
  const imgY = 100;

  doc.roundedRect(imgX - 3, imgY - 3, imgW + 6, imgH + 6, 10)
     .fillAndStroke('#FFFFFF', '#475569');

  if (fs.existsSync(imgPath)) {
    doc.save();
    doc.roundedRect(imgX, imgY, imgW, imgH, 8).clip();
    doc.image(imgPath, imgX, imgY, { width: imgW, height: imgH });
    doc.restore();
  }

  // Color Guide & Pedagogical Box
  const guideY = imgY + imgH + 16;
  const guideH = 140;

  doc.roundedRect(44, guideY, PAGE_W - 88, guideH, 10)
     .fillAndStroke('#F8FAFC', '#E2E8F0');

  doc.roundedRect(44, guideY, 5, guideH, 3).fill('#D97706');

  doc.fillColor('#D97706')
     .font('Helvetica-Bold')
     .fontSize(11)
     .text('DICA DE CORES E INSPIRACAO:', 60, guideY + 12);

  doc.fillColor('#334155')
     .font('Helvetica')
     .fontSize(10.5)
     .text(scene.instruction, 60, guideY + 32, { width: PAGE_W - 120, lineGap: 3 });

  // Mini checklist
  doc.roundedRect(60, guideY + 80, PAGE_W - 120, 42, 6)
     .fillAndStroke('#FFFFFF', '#CBD5E1');

  doc.fillColor('#475569')
     .font('Helvetica')
     .fontSize(9.5)
     .text('[   ] Pintei os personagens principais      [   ] Pintei o cenario e o fundo      [   ] Fiz meu melhor!', 68, guideY + 95, { width: PAGE_W - 136, align: 'center', lineBreak: false });

  // Page Footer
  doc.fillColor('#94A3B8')
     .font('Helvetica')
     .fontSize(8)
     .text(`Toon Tales Kids - Livro de Colorir Oficial - Cena ${index + 1} de 10`, 36, PAGE_H - 45, { width: PAGE_W - 72, align: 'center', lineBreak: false });
});

// ==========================================
// PÁGINA 12: CERTIFICADO DE ARTISTA DA FÉ
// ==========================================
doc.addPage();

doc.roundedRect(30, 30, PAGE_W - 60, PAGE_H - 60, 16)
   .lineWidth(3)
   .stroke('#D97706');

doc.roundedRect(36, 36, PAGE_W - 72, PAGE_H - 72, 12)
   .lineWidth(1)
   .stroke('#1E293B');

const certY = 80;
doc.roundedRect(48, certY, PAGE_W - 96, 320, 14)
   .fillAndStroke('#FFFBEB', '#F59E0B');

doc.fillColor('#B45309')
   .font('Helvetica-Bold')
   .fontSize(22)
   .text('CERTIFICADO OFICIAL DE CONCLUSAO', 48, certY + 20, { width: PAGE_W - 96, align: 'center' });

doc.fillColor('#0F172A')
   .font('Helvetica-Bold')
   .fontSize(14)
   .text('Certificamos com alegria que o(a) jovem artista:', 48, certY + 60, { width: PAGE_W - 96, align: 'center' });

doc.fillColor('#1E293B')
   .font('Helvetica-Bold')
   .fontSize(14)
   .text('____________________________________________________', 48, certY + 95, { width: PAGE_W - 96, align: 'center' });

doc.fillColor('#475569')
   .font('Helvetica')
   .fontSize(11)
   .text('Completou com talento, dedicacao e alegria todas as 10 paginas do livro oficial para colorir de Abraao e as Estrelas.', 68, certY + 130, { width: PAGE_W - 136, align: 'center', lineGap: 3 });

doc.fillColor('#1E3A8A')
   .font('Helvetica-Bold')
   .fontSize(11)
   .text('"Voce aprendeu que a fe e confiar no amor e nas promessas de Deus!"', 68, certY + 180, { width: PAGE_W - 136, align: 'center' });

// Signatures block
const sigY = certY + 235;
doc.strokeColor('#334155').lineWidth(1).moveTo(80, sigY).lineTo(230, sigY).stroke();
doc.fillColor('#475569').font('Helvetica-Bold').fontSize(9).text('Familia / Responsavel', 80, sigY + 6, { width: 150, align: 'center', lineBreak: false });

doc.strokeColor('#334155').lineWidth(1).moveTo(PAGE_W - 230, sigY).lineTo(PAGE_W - 80, sigY).stroke();
doc.fillColor('#475569').font('Helvetica-Bold').fontSize(9).text('Toon Tales Kids Studios', PAGE_W - 230, sigY + 6, { width: 150, align: 'center', lineBreak: false });

// Data block
doc.fillColor('#64748B')
   .font('Helvetica')
   .fontSize(9.5)
   .text('Data de Conclusao: _____ / _____ / 2026', 48, certY + 280, { width: PAGE_W - 96, align: 'center', lineBreak: false });

// Footer
doc.fillColor('#94A3B8')
   .font('Helvetica-Bold')
   .fontSize(8.5)
   .text('TOON TALES KIDS - PLATAFORMA BIBLICA OFICIAL - TODOS OS DIREITOS RESERVADOS', 36, PAGE_H - 45, { width: PAGE_W - 72, align: 'center', lineBreak: false });

doc.end();

writeStream.on('finish', () => {
  console.log('[SUCCESS] Livro de Colorir generated:', outPdfPath);
  try {
    fs.copyFileSync(outPdfPath, desktopPdfPath1);
    console.log('[COPIED TO DESKTOP 1]:', desktopPdfPath1);
  } catch(e) { console.error('Erro ao copiar Desktop 1:', e.message); }
  try {
    fs.copyFileSync(outPdfPath, desktopPdfPath2);
    console.log('[COPIED TO DESKTOP 2]:', desktopPdfPath2);
  } catch(e) { console.error('Erro ao copiar Desktop 2:', e.message); }
});
