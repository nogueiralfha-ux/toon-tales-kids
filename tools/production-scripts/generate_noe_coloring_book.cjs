const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const lineartsDir = path.resolve('EDITORIAL_LIBRARY/LINEARTS_NOE');
const outPdfPath = path.resolve('Livro_Colorir_Arca_de_Noe_Completo.pdf');
const desktopPdfPath1 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Livro_Colorir_Arca_de_Noe_Completo.pdf';
const desktopPdfPath2 = 'C:\\Users\\lucia\\Desktop\\Livro_Colorir_Arca_de_Noe_Completo.pdf';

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
    file: '01_chamado_deus_lineart.jpg',
    title: '1. O Chamado no Meio da Tempestade',
    ref: 'Genesis 6:8-9',
    instruction: '* Dica de Cor: Pinte o feixe de luz descendo do ceu com amarelo brilhante e as oliveiras com tons de verde!'
  },
  {
    file: '02_projeto_arca_lineart.jpg',
    title: '2. O Projeto da Grande Arca',
    ref: 'Genesis 6:14-16',
    instruction: '* Dica de Cor: Use tons de madeira e pergaminho envelhecido para o desenho da arca na mesa!'
  },
  {
    file: '03_construcao_arca_lineart.jpg',
    title: '3. A Construcao e a Fe',
    ref: 'Genesis 6:22',
    instruction: '* Dica de Cor: Pinte as tabuas de madeira com tons quentes de castanho e o ceu com azul vivo!'
  },
  {
    file: '04_animais_pares_lineart.jpg',
    title: '4. A Marcha dos Animais em Pares',
    ref: 'Genesis 7:8-9',
    instruction: '* Dica de Cor: Use cores bem alegres para as girafas, leoes, passaros coloridos e a linda campina de flores!'
  },
  {
    file: '05_fechamento_porta_lineart.jpg',
    title: '5. A Familia Entra e Deus Fecha a Porta',
    ref: 'Genesis 7:16',
    instruction: '* Dica de Cor: Destaque a mao de protecao divina com amarelo dourado radiante!'
  },
  {
    file: '06_grande_diluvio_lineart.jpg',
    title: '6. A Grande Tempestade e a Seguranca',
    ref: 'Genesis 7:17-18',
    instruction: '* Dica de Cor: Pinte as ondas com azul escuro e turquesa, e as janelas da arca com luz amarela aconchegante!'
  },
  {
    file: '07_espera_pomba_lineart.jpg',
    title: '7. A Espera e a Pomba Branca',
    ref: 'Genesis 8:8-9',
    instruction: '* Dica de Cor: Pinte o ceu com tons de alvorada suave e a pomba com contornos brancos e brilhantes!'
  },
  {
    file: '08_ramo_oliveira_lineart.jpg',
    title: '8. O Ramo de Oliveira e a Esperanca',
    ref: 'Genesis 8:11',
    instruction: '* Dica de Cor: Pinte o raminho de oliveira com verde folha fresco e as roupas da familia com cores festivas!'
  },
  {
    file: '09_saida_ararate_lineart.jpg',
    title: '9. A Saida da Arca no Monte Ararate',
    ref: 'Genesis 8:15-17',
    instruction: '* Dica de Cor: Use verde brilhante para o gramado e muitas cores para as flores da terra renovada!'
  },
  {
    file: '10_arco_iris_lineart.jpg',
    title: '10. O Altar e a Alianca do Arco-Iris',
    ref: 'Genesis 9:12-15',
    instruction: '* Dica de Cor: Pinte as 7 cores do arco-iris com capricho: vermelho, laranja, amarelo, verde, azul, anil e violeta!'
  }
];

function buildColoringBook() {
  console.log('Gerando Livro de Colorir: A Arca de Noé...');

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
  const coverLineart = path.join(lineartsDir, '10_arco_iris_lineart.jpg');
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
     .fillColor('#2563EB')
     .text('TOON TALES KIDS - LIVRO DE COLORIR OFICIAL', 0, 50, { width: PAGE_W, align: 'center' });

  doc.font('Helvetica-Bold')
     .fontSize(32)
     .fillColor('#0F172A')
     .text('A ARCA DE NOE', 0, 70, { width: PAGE_W, align: 'center' });

  doc.font('Helvetica')
     .fontSize(11)
     .fillColor('#475569')
     .text('10 Lindas Cenas para Colorir, Sonhar e Aprender sobre a Fidelidade de Deus', 0, 600, { width: PAGE_W, align: 'center' });

  // Call to action pill
  doc.roundedRect((PAGE_W - 300) / 2, 635, 300, 34, 17)
     .fillAndStroke('#FEF3C7', '#D97706');
  doc.font('Helvetica-Bold')
     .fontSize(12)
     .fillColor('#D97706')
     .text('ESCOLHA SUAS CORES E DIVIRTA-SE!', (PAGE_W - 300) / 2, 646, { width: 300, align: 'center' });

  // 10 COLORING PAGES
  coloringScenes.forEach((scene, index) => {
    doc.addPage();
    doc.rect(0, 0, PAGE_W, PAGE_H).fill('#FFFFFF');

    // Page number
    doc.roundedRect(PAGE_W - 36 - 36, 24, 36, 20, 10)
       .fillAndStroke('#F1F5F9', '#CBD5E1');
    doc.font('Helvetica-Bold')
       .fontSize(9)
       .fillColor('#475569')
       .text((index + 1).toString(), PAGE_W - 36 - 36, 29, { width: 36, align: 'center' });

    // Header Title
    doc.font('Helvetica-Bold')
       .fontSize(15)
       .fillColor('#0F172A')
       .text(scene.title, 36, 24, { lineBreak: false });

    // Bible reference
    doc.font('Helvetica')
       .fontSize(10)
       .fillColor('#2563EB')
       .text(scene.ref, 36, 44, { lineBreak: false });

    // Line Art Image
    const lineartPath = path.join(lineartsDir, scene.file);
    const imgW = 520;
    const imgH = 550;
    const imgX = (PAGE_W - imgW) / 2;
    const imgY = 70;

    if (fs.existsSync(lineartPath)) {
      doc.save();
      doc.roundedRect(imgX, imgY, imgW, imgH, 10).clip();
      doc.image(lineartPath, imgX, imgY, { width: imgW, height: imgH });
      doc.restore();

      doc.roundedRect(imgX, imgY, imgW, imgH, 10)
         .strokeColor('#0F172A')
         .lineWidth(1.5)
         .stroke();
    }

    // Color Instruction Box
    const boxY = 635;
    doc.roundedRect(36, boxY, PAGE_W - 72, 70, 8)
       .fillAndStroke('#F8FAFC', '#E2E8F0');

    doc.font('Helvetica-Bold')
       .fontSize(9)
       .fillColor('#D97706')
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
    console.log(`Livro de Colorir Noé finalizado com sucesso! (${(fs.statSync(outPdfPath).size / 1024 / 1024).toFixed(2)} MB)`);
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
