const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const lineartsDir = path.resolve('EDITORIAL_LIBRARY/LINEARTS_ADAO_CORRECTED');
const outPdfPath = path.resolve('Livro_Colorir_Adao_Eva_Completo.pdf');
const desktopPdfPath1 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Livro_Colorir_Adao_Eva_Completo.pdf';
const desktopPdfPath2 = 'C:\\Users\\lucia\\Desktop\\Livro_Colorir_Adao_Eva_Completo.pdf';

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
    file: '01_jardim_sem_humanos_lineart.jpg',
    title: '1. O Jardim do Eden',
    ref: 'Genesis 2:8-9',
    instruction: '* Dica de Cor: Pinte as arvores com diferentes tons de verde, as flores bem coloridas e o rio de azul cristalino!'
  },
  {
    file: '02_criacao_adao_folego_lineart.jpg',
    title: '2. O Folego de Vida',
    ref: 'Genesis 2:7',
    instruction: '* Dica de Cor: Pinte a luz do folego da vida com amarelo radiante e dourado, e o solo com tons terrosos!'
  },
  {
    file: '03_adao_sozinho_animais_lineart.jpg',
    title: '3. Adao e os Animais no Eden',
    ref: 'Genesis 2:19-20',
    instruction: '* Dica de Cor: Use cores alegres para as aves, passarinhos e leaozinhos que conviviam em paz com Adao!'
  },
  {
    file: '04_criacao_eva_uniao_lineart.jpg',
    title: '4. A Criacao de Eva e a Uniao',
    ref: 'Genesis 2:21-23',
    instruction: '* Dica de Cor: Pinte com tons suaves e calorosos para celebrar a criacao da primeira familia!'
  },
  {
    file: '05_comunhao_plena_deus_lineart.jpg',
    title: '5. Caminhando em Harmonia',
    ref: 'Genesis 2:25; 3:8',
    instruction: '* Dica de Cor: Pinte o ceu azul e a luz suave do entardecer brilhando entre as arvores e os animais!'
  },
  {
    file: '06_arvore_mandamento_lineart.jpg',
    title: '6. A Arvore e o Mandamento',
    ref: 'Genesis 2:16-17',
    instruction: '* Dica de Cor: Destaque os frutos com cores vivas e douradas, e o riacho com tons de turquesa!'
  },
  {
    file: '07_escolha_fruto_lineart.jpg',
    title: '7. A Escolha e a Desobediencia',
    ref: 'Genesis 3:1-6',
    instruction: '* Dica de Cor: Pinte com cuidado os detalhes das folhagens e os contornos das arvores do Eden!'
  },
  {
    file: '08_medo_esconderijo_lineart.jpg',
    title: '8. O Medo e o Esconderijo',
    ref: 'Genesis 3:8-10',
    instruction: '* Dica de Cor: Use tons de verde escuro e sombra nas folhas onde Adao e Eva procuraram se esconder!'
  },
  {
    file: '09_saida_eden_anjo_lineart.jpg',
    title: '9. A Saida e o Cuidado de Deus',
    ref: 'Genesis 3:21-24',
    instruction: '* Dica de Cor: Pinte a espada de luz com amarelo brilhante e as vestes de carinho feitas por Deus com tons suaves!'
  },
  {
    file: '10_promessa_futuro_caminhada_lineart.jpg',
    title: '10. A Promessa e a Esperanca',
    ref: 'Genesis 3:15',
    instruction: '* Dica de Cor: Pinte o horizonte ao fundo com as cores de um lindo amanhecer, simbolo da promessa de Jesus!'
  }
];

function buildColoringBook() {
  console.log('Gerando Livro de Colorir: Adão e Eva...');

  // COVER PAGE
  doc.addPage();
  doc.rect(0, 0, PAGE_W, PAGE_H).fill('#FFFFFF');

  // Decorative border
  doc.roundedRect(24, 24, PAGE_W - 48, PAGE_H - 48, 16)
     .strokeColor('#1E293B')
     .lineWidth(3)
     .stroke();

  doc.roundedRect(30, 30, PAGE_W - 60, PAGE_H - 60, 12)
     .strokeColor('#CBD5E1')
     .lineWidth(1)
     .stroke();

  // Cover Lineart Image
  const coverLineart = path.join(lineartsDir, '05_comunhao_plena_deus_lineart.jpg');
  if (fs.existsSync(coverLineart)) {
    doc.save();
    doc.roundedRect(44, 130, PAGE_W - 88, 450, 10).clip();
    doc.image(coverLineart, 44, 130, { width: PAGE_W - 88, height: 450 });
    doc.restore();

    doc.roundedRect(44, 130, PAGE_W - 88, 450, 10)
       .strokeColor('#0F172A')
       .lineWidth(2)
       .stroke();
  }

  // Cover Titles
  doc.font('Helvetica-Bold')
     .fontSize(13)
     .fillColor('#047857')
     .text('TOON TALES KIDS - LIVRO DE COLORIR OFICIAL', 0, 50, { width: PAGE_W, align: 'center' });

  doc.font('Helvetica-Bold')
     .fontSize(32)
     .fillColor('#0F172A')
     .text('ADAO E EVA', 0, 72, { width: PAGE_W, align: 'center' });

  // Subtitle Pill
  doc.roundedRect((PAGE_W - 280) / 2, 600, 280, 34, 17)
     .fillAndStroke('#F1F5F9', '#334155');
  doc.font('Helvetica-Bold')
     .fontSize(14)
     .fillColor('#0F172A')
     .text('O JARDIM DO EDEN', (PAGE_W - 280) / 2, 610, { width: 280, align: 'center' });

  doc.font('Helvetica')
     .fontSize(11)
     .fillColor('#475569')
     .text('10 Lindos Desenhos para Pintar, Soltar a Imaginacao e Aprender a Palavra de Deus', 40, 650, { width: PAGE_W - 80, align: 'center' });

  doc.font('Helvetica-Bold')
     .fontSize(10)
     .fillColor('#047857')
     .text('toon-tales-kids.vercel.app', 0, 760, { width: PAGE_W, align: 'center' });

  // 10 COLORING PAGES
  coloringScenes.forEach((sc, idx) => {
    doc.addPage();
    doc.rect(0, 0, PAGE_W, PAGE_H).fill('#FFFFFF');

    // Outer Border
    doc.roundedRect(24, 24, PAGE_W - 48, PAGE_H - 48, 12)
       .strokeColor('#334155')
       .lineWidth(1.5)
       .stroke();

    // Header Badge
    doc.roundedRect(38, 36, 120, 22, 11)
       .fillAndStroke('#F1F5F9', '#64748B');
    doc.font('Helvetica-Bold')
       .fontSize(9)
       .fillColor('#334155')
       .text(sc.ref, 38, 42, { width: 120, align: 'center', lineBreak: false });

    // Page Title
    doc.font('Helvetica-Bold')
       .fontSize(14)
       .fillColor('#0F172A')
       .text(sc.title, 170, 38, { width: PAGE_W - 170 - 70, lineBreak: false });

    // Page Number
    doc.roundedRect(PAGE_W - 38 - 36, 36, 36, 22, 11)
       .fillAndStroke('#0F172A', '#0F172A');
    doc.font('Helvetica-Bold')
       .fontSize(9)
       .fillColor('#FFFFFF')
       .text((idx + 1).toString(), PAGE_W - 38 - 36, 42, { width: 36, align: 'center', lineBreak: false });

    // Header divider
    doc.strokeColor('#E2E8F0')
       .lineWidth(1)
       .moveTo(38, 66)
       .lineTo(PAGE_W - 38, 66)
       .stroke();

    // Huge Drawing Area (16:9 Widescreen image, 510 x 286 pt)
    const lineartPath = path.join(lineartsDir, sc.file);
    const imgW = 510;
    const imgH = 286;
    const imgX = (PAGE_W - imgW) / 2;
    const imgY = 80;

    if (fs.existsSync(lineartPath)) {
      doc.save();
      doc.roundedRect(imgX, imgY, imgW, imgH, 8).clip();
      doc.image(lineartPath, imgX, imgY, { width: imgW, height: imgH });
      doc.restore();

      doc.roundedRect(imgX, imgY, imgW, imgH, 8)
         .strokeColor('#0F172A')
         .lineWidth(2)
         .stroke();
    }

    // Coloring Box Note
    const boxY = 380;
    const boxW = PAGE_W - 76;
    const boxH = 390;

    doc.roundedRect(38, boxY, boxW, boxH, 10)
       .fillAndStroke('#FAFAFA', '#E2E8F0');

    // Instruction Title
    doc.font('Helvetica-Bold')
       .fontSize(12)
       .fillColor('#0F172A')
       .text('ESPACO PARA COLORIR E DESENHAR', 54, boxY + 16, { width: boxW - 32 });

    doc.font('Helvetica')
       .fontSize(10)
       .fillColor('#475569')
       .text(sc.instruction, 54, boxY + 36, { width: boxW - 32 });

    // Dotted drawing frame
    doc.roundedRect(54, boxY + 66, boxW - 32, boxH - 84, 8)
       .dash(4, { space: 4 })
       .strokeColor('#CBD5E1')
       .lineWidth(1.5)
       .stroke();
    doc.undash();

    doc.font('Helvetica-Oblique')
       .fontSize(9)
       .fillColor('#94A3B8')
       .text('Use este espaco para desenhar suas proprias flores, animais e detalhes do Eden!', 54, boxY + 76, { width: boxW - 32, align: 'center' });

    // Footer
    doc.font('Helvetica')
       .fontSize(8)
       .fillColor('#64748B')
       .text('Toon Tales Kids - A Biblia em Audio Infantil | toon-tales-kids.vercel.app', 38, PAGE_H - 26, {
         width: PAGE_W - 76,
         align: 'center'
       });
  });

  doc.end();

  writeStream.on('finish', () => {
    console.log(`Livro de Colorir finalizado com sucesso! (${(fs.statSync(outPdfPath).size / 1024 / 1024).toFixed(2)} MB)`);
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
