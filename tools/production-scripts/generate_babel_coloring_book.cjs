const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const lineartsDir = path.resolve('EDITORIAL_LIBRARY/LINEARTS_BABEL');
const outPdfPath = path.resolve('Livro_Colorir_Torre_de_Babel_Completo.pdf');
const desktopPdfPath1 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Livro_Colorir_Torre_de_Babel_Completo.pdf';
const desktopPdfPath2 = 'C:\\Users\\lucia\\Desktop\\Livro_Colorir_Torre_de_Babel_Completo.pdf';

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
    file: '01_uma_so_lingua_lineart.jpg',
    title: '1. Uma So Lingua e Um So Povo',
    ref: 'Genesis 11:1-2',
    instruction: '* Dica de Pintura: Pinte o ceu de azul claro, o vale com tons de verde suave e as túnicas das familias com cores bem alegres!'
  },
  {
    file: '02_tijolos_queimados_lineart.jpg',
    title: '2. O Segredo dos Tijolos e do Betume',
    ref: 'Genesis 11:3',
    instruction: '* Dica de Pintura: Use tons de terracota e laranja para os tijolos saindo dos fornos e preto ou cinza escuro para o betume!'
  },
  {
    file: '03_plano_torre_lineart.jpg',
    title: '3. O Grande Plano e o Orgulho',
    ref: 'Genesis 11:4',
    instruction: '* Dica de Pintura: Pinte a maquete da torre com tons de argila e o pergaminho dos planos com bege envelhecido!'
  },
  {
    file: '04_construcao_torre_lineart.jpg',
    title: '4. A Construcao Monumental',
    ref: 'Genesis 11:4-5',
    instruction: '* Dica de Pintura: Capriche nos detalhes dos andaimes de madeira em marrom e nos milhares de tijolos que sobem ate o ceu!'
  },
  {
    file: '05_olhar_deus_lineart.jpg',
    title: '5. O Olhar de Deus das Alturas',
    ref: 'Genesis 11:5',
    instruction: '* Dica de Pintura: Pinte as nuvens celestiais com branco e dourado, e o feixe de luz descendo com amarelo brilhante!'
  },
  {
    file: '06_confusao_linguas_lineart.jpg',
    title: '6. A Confusao das Novas Linguas',
    ref: 'Genesis 11:7',
    instruction: '* Dica de Pintura: Destaque as expressoes divertidas e confusas dos dois construtores com cores contrastantes em suas roupas!'
  },
  {
    file: '07_parada_obras_lineart.jpg',
    title: '7. A Parada das Obras e o Silencio',
    ref: 'Genesis 11:8',
    instruction: '* Dica de Pintura: Pinte o por do sol com tons quentes de laranja e dourado refletindo no rio ao fundo!'
  },
  {
    file: '08_dispersao_povos_lineart.jpg',
    title: '8. A Dispersao dos Povos pela Terra',
    ref: 'Genesis 11:8-9',
    instruction: '* Dica de Pintura: Use cores vibrantes para os camelos, carretas, cestos floridos e as belas colinas do horizonte!'
  },
  {
    file: '09_licao_humildade_lineart.jpg',
    title: '9. A Licao da Humildade ao Redor do Fogo',
    ref: 'Proverbios 16:18',
    instruction: '* Dica de Pintura: Pinte as chamas da fogueira com amarelo e vermelho vibrantes, criando um brilho acolhedor nos rostos!'
  },
  {
    file: '10_povos_unidos_deus_lineart.jpg',
    title: '10. Povos Unidos no Amor de Deus',
    ref: 'Salmos 117:1',
    instruction: '* Dica de Pintura: Use todas as suas cores favoritas para representar a linda diversidade das criancas e povos da Terra!'
  }
];

function buildColoringBook() {
  console.log('Gerando Livro de Colorir: A Torre de Babel...');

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
  const coverImg = path.join(lineartsDir, '04_construcao_torre_lineart.jpg');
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
     .text('TOON TALES KIDS - LIVRO DE COLORIR OFICIAL', 0, 52, { width: PAGE_W, align: 'center' });

  doc.font('Helvetica-Bold')
     .fontSize(30)
     .fillColor('#78350F')
     .text('A TORRE DE BABEL', 0, 72, { width: PAGE_W, align: 'center' });

  doc.font('Helvetica')
     .fontSize(12)
     .fillColor('#92400E')
     .text('Edicao Especial para Pintar, Aprender e Colecionar', 0, 106, { width: PAGE_W, align: 'center' });

  // Student Info Box
  const infoY = 590;
  doc.roundedRect(60, infoY, PAGE_W - 120, 110, 10)
     .fillAndStroke('#FFFBEB', '#FDE68A');

  doc.font('Helvetica-Bold')
     .fontSize(11)
     .fillColor('#B45309')
     .text('MEU LIVRO DE ATIVIDADES E ARTE', 80, infoY + 16);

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

  doc.end();

  writeStream.on('finish', () => {
    console.log(`Livro de Colorir Babel finalizado com sucesso! (${(fs.statSync(outPdfPath).size / 1024 / 1024).toFixed(2)} MB)`);
    try {
      fs.copyFileSync(outPdfPath, desktopPdfPath1);
      console.log(`Copiado para: ${desktopPdfPath1}`);
    } catch(e){}
    try {
      fs.copyFileSync(outPdfPath, desktopPdfPath2);
      console.log(`Copiado para: ${desktopPdfPath2}`);
    } catch(e){}
  });
}

buildColoringBook();
