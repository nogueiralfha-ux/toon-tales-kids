const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const lineartsDir = path.resolve('EDITORIAL_LIBRARY/LINEARTS_JOSE');
const outPdfPath = path.resolve('Livro_Colorir_Jose_do_Egito_Completo.pdf');
const desktopPdfPath1 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Livro_Colorir_Jose_do_Egito_Completo.pdf';
const desktopPdfPath2 = 'C:\\Users\\lucia\\Desktop\\Livro_Colorir_Jose_do_Egito_Completo.pdf';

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
    file: '01_jose_jaco_canaa_lineart.jpg',
    title: '1. O Filho Amado nos Campos de Canaa',
    ref: 'Genesis 37:1-2',
    instruction: '* Dica de Pintura: Pinte as colinas de Canaa com verde vibrante, as ovelhas macias e o ceu com azul ensolarado!'
  },
  {
    file: '02_tunica_colorida_lineart.jpg',
    title: '2. A Tunica de Muitas Cores',
    ref: 'Genesis 37:3-4',
    instruction: '* Dica de Pintura: Capriche nas listras da tunica de Jose usando vermelho, azul celeste, amarelo brilhante, roxo e verde!'
  },
  {
    file: '03_sonhos_trigo_estrelas_lineart.jpg',
    title: '3. Os Sonhos Misteriosos e Profeticos',
    ref: 'Genesis 37:5-11',
    instruction: '* Dica de Pintura: Use dourado cintilante para os feixes de trigo e pinte o sol, a lua e as 11 estrelas reluzentes!'
  },
  {
    file: '04_inveja_cisterna_lineart.jpg',
    title: '4. A Inveja e a Cisterna no Deserto',
    ref: 'Genesis 37:18-24',
    instruction: '* Dica de Pintura: Pinte as pedras da cisterna com cinza e marrom e a tunica largada na borda com cores vivas!'
  },
  {
    file: '05_caravana_egito_lineart.jpg',
    title: '5. A Caravana Rumo a Terra do Egito',
    ref: 'Genesis 37:28-36',
    instruction: '* Dica de Pintura: Pinte o por do sol com tons quentes de laranja e rosa, e as silhuetas das piramides ao fundo!'
  },
  {
    file: '06_fidelidade_potifar_lineart.jpg',
    title: '6. Integridade na Casa de Potifar',
    ref: 'Genesis 39:1-6',
    instruction: '* Dica de Pintura: Pinte as colunas de lotus com tons de marfim e verde, a agua cristalina e a tunica de linho branco!'
  },
  {
    file: '07_interpretacao_prisao_lineart.jpg',
    title: '7. Esperanca e Revelacao na Prisao',
    ref: 'Genesis 40:1-8',
    instruction: '* Dica de Pintura: Destaque o facho de luz divina entrando pela janela alta com amarelo dourado radiante!'
  },
  {
    file: '08_diante_farao_lineart.jpg',
    title: '8. Diante do Trono de Farao',
    ref: 'Genesis 41:14-36',
    instruction: '* Dica de Pintura: Use muito dourado para o trono e a coroa do Farao, e pinte as paredes com belos hieroglifos coloridos!'
  },
  {
    file: '09_governador_celeiros_lineart.jpg',
    title: '9. O Grande Governador do Egito',
    ref: 'Genesis 41:39-49',
    instruction: '* Dica de Pintura: Pinte as montanhas de graos de trigo com amarelo ouro e as vestes nobres de Jose com azul real e ouro!'
  },
  {
    file: '10_perdao_abraço_irmaos_lineart.jpg',
    title: '10. O Abraco do Perdao e a Reconciliacao',
    ref: 'Genesis 45:1-15',
    instruction: '* Dica de Pintura: Pinte essa linda cena de reconciliacao com cores alegres e acolhedoras, celebrando o poder do perdao!'
  }
];

function buildColoringBook() {
  console.log('Gerando Livro de Colorir: Jose do Egito...');

  // COVER PAGE
  doc.addPage();
  doc.rect(0, 0, PAGE_W, PAGE_H).fill('#FFFFFF');

  // Decorative border
  doc.roundedRect(24, 24, PAGE_W - 48, PAGE_H - 48, 16)
     .strokeColor('#78350F')
     .lineWidth(3)
     .stroke();

  doc.roundedRect(30, 30, PAGE_W - 60, PAGE_H - 60, 12)
     .strokeColor('#FDE68A')
     .lineWidth(1)
     .stroke();

  // Cover Lineart
  const coverImg = path.join(lineartsDir, '02_tunica_colorida_lineart.jpg');
  if (fs.existsSync(coverImg)) {
    doc.save();
    doc.roundedRect(48, 130, PAGE_W - 96, 440, 10).clip();
    doc.image(coverImg, 48, 130, { width: PAGE_W - 96, height: 440 });
    doc.restore();

    doc.roundedRect(48, 130, PAGE_W - 96, 440, 10)
       .strokeColor('#B45309')
       .lineWidth(2)
       .stroke();
  }

  // Cover Titles
  doc.font('Helvetica-Bold')
     .fontSize(13)
     .fillColor('#D97706')
     .text('TOON TALES KIDS - TEMPORADA 2: GRANDES AVENTURAS', 0, 52, { width: PAGE_W, align: 'center' });

  doc.font('Helvetica-Bold')
     .fontSize(30)
     .fillColor('#78350F')
     .text('JOSE DO EGITO', 0, 72, { width: PAGE_W, align: 'center' });

  doc.font('Helvetica')
     .fontSize(12)
     .fillColor('#92400E')
     .text('Livro Oficial para Pintar, Aprender e Praticar o Perdao', 0, 106, { width: PAGE_W, align: 'center' });

  // Student Info Box
  const infoY = 590;
  doc.roundedRect(60, infoY, PAGE_W - 120, 110, 10)
     .fillAndStroke('#FFFBEB', '#FDE68A');

  doc.font('Helvetica-Bold')
     .fontSize(11)
     .fillColor('#B45309')
     .text('MEU LIVRO DE ATIVIDADES E ARTE DA FE', 80, infoY + 16);

  doc.font('Helvetica')
     .fontSize(10)
     .fillColor('#475569')
     .text('Nome do Artista: _____________________________________________', 80, infoY + 40)
     .text('Minha Idade: ________ Anos      Data: _____ / _____ / _________', 80, infoY + 65)
     .text('Minha Cor Favorita: __________________________________________', 80, infoY + 90);

  // Footer Cover
  doc.font('Helvetica-Bold')
     .fontSize(10)
     .fillColor('#D97706')
     .text('toon-tales-kids.vercel.app', 0, 755, { width: PAGE_W, align: 'center' });

  // 10 COLORING PAGES
  coloringScenes.forEach((scene, index) => {
    doc.addPage();
    doc.rect(0, 0, PAGE_W, PAGE_H).fill('#FFFFFF');

    // Page Header
    doc.roundedRect(36, 24, 110, 22, 11)
       .fillAndStroke('#FFFBEB', '#D97706');
    doc.fillColor('#B45309')
       .font('Helvetica-Bold')
       .fontSize(9)
       .text(scene.ref, 36, 30, { width: 110, align: 'center', lineBreak: false });

    doc.fillColor('#78350F')
       .font('Helvetica-Bold')
       .fontSize(13)
       .text(scene.title, 155, 27, { width: PAGE_W - 155 - 55, lineBreak: false });

    // Page Num Badge
    doc.roundedRect(PAGE_W - 36 - 36, 24, 36, 22, 11)
       .fillAndStroke('#FEF3C7', '#D97706');
    doc.fillColor('#B45309')
       .font('Helvetica-Bold')
       .fontSize(9)
       .text((index + 1).toString(), PAGE_W - 36 - 36, 30, { width: 36, align: 'center', lineBreak: false });

    doc.strokeColor('#CBD5E1')
       .lineWidth(1)
       .moveTo(36, 52)
       .lineTo(PAGE_W - 36, 52)
       .stroke();

    // Large Coloring Area (Line Art)
    const imgW = 510;
    const imgH = 560;
    const imgX = (PAGE_W - imgW) / 2;
    const imgY = 62;

    const fullImgPath = path.join(lineartsDir, scene.file);
    if (fs.existsSync(fullImgPath)) {
      doc.save();
      doc.roundedRect(imgX, imgY, imgW, imgH, 10).clip();
      doc.image(fullImgPath, imgX, imgY, { width: imgW, height: imgH });
      doc.restore();

      doc.roundedRect(imgX, imgY, imgW, imgH, 10)
         .strokeColor('#78350F')
         .lineWidth(1.5)
         .stroke();
    }

    // Color Instruction Box
    const boxY = 635;
    doc.roundedRect(36, boxY, PAGE_W - 72, 70, 8)
       .fillAndStroke('#FFFBEB', '#FDE68A');

    doc.font('Helvetica-Bold')
       .fontSize(9)
       .fillColor('#B45309')
       .text('DICA DE PINTURA:', 50, boxY + 12);

    doc.font('Helvetica')
       .fontSize(10)
       .lineGap(3)
       .fillColor('#1E293B')
       .text(scene.instruction, 50, boxY + 28, { width: PAGE_W - 100 });

    // Footer
    doc.font('Helvetica')
       .fontSize(8)
       .fillColor('#94A3B8')
       .text('Toon Tales Kids - Livro de Colorir Oficial | toon-tales-kids.vercel.app', 36, PAGE_H - 30, {
         width: PAGE_W - 72,
         align: 'center'
       });
  });

  // FINAL PAGE: CERTIFICATE
  doc.addPage();
  doc.rect(0, 0, PAGE_W, PAGE_H).fill('#FFFFFF');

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
     .text('Completou com talento, dedicacao e alegria todas as 10 paginas do livro oficial para colorir de Jose do Egito.', 68, certY + 130, { width: PAGE_W - 136, align: 'center', lineGap: 3 });

  doc.fillColor('#1E3A8A')
     .font('Helvetica-Bold')
     .fontSize(11)
     .text('"Voce aprendeu que o perdao e o amor de Deus vencem todas as dores!"', 68, certY + 180, { width: PAGE_W - 136, align: 'center' });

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
    console.log(`Livro de Colorir Jose do Egito finalizado com sucesso! (${(fs.statSync(outPdfPath).size / 1024 / 1024).toFixed(2)} MB)`);
    try {
      fs.copyFileSync(outPdfPath, desktopPdfPath1);
      console.log(`[COPIADO DESKTOP 1]: ${desktopPdfPath1}`);
    } catch(e) { console.error('Erro ao copiar Desktop 1:', e.message); }
    try {
      fs.copyFileSync(outPdfPath, desktopPdfPath2);
      console.log(`[COPIADO DESKTOP 2]: ${desktopPdfPath2}`);
    } catch(e) { console.error('Erro ao copiar Desktop 2:', e.message); }
  });
}

buildColoringBook();
