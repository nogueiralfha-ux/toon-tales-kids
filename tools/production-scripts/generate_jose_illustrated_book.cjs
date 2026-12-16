const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const scenesDir = path.resolve('EDITORIAL_LIBRARY/JOSE_MASTER_SCENES');
const outPdfPath = path.resolve('Livro_Ilustrado_Jose_do_Egito_Completo.pdf');
const desktopPdfPath1 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Livro_Ilustrado_Jose_do_Egito_Completo.pdf';
const desktopPdfPath2 = 'C:\\Users\\lucia\\Desktop\\Livro_Ilustrado_Jose_do_Egito_Completo.pdf';

const doc = new PDFDocument({
  size: 'A4',
  margins: { top: 0, bottom: 0, left: 0, right: 0 },
  autoFirstPage: false
});

const writeStream = fs.createWriteStream(outPdfPath);
doc.pipe(writeStream);

const PAGE_W = 595.28;
const PAGE_H = 841.89;

// Egyptian Royal Palette
const NAVY = '#1E1B4B';
const DARK_SLATE = '#1E293B';
const GOLD = '#D97706';
const GOLD_DARK = '#B45309';
const GOLD_LIGHT = '#FEF3C7';
const CARD_BG = '#FFFBEB';
const CARD_BORDER = '#FDE68A';
const TEXT_MUTED = '#64748B';

function addPageHeader(doc, title, badgeText, pageNum) {
  if (badgeText) {
    doc.roundedRect(36, 24, 130, 22, 11)
       .fillAndStroke(GOLD_LIGHT, GOLD_DARK);
    doc.fillColor(GOLD_DARK)
       .font('Helvetica-Bold')
       .fontSize(9)
       .text(badgeText, 36, 30, { width: 130, align: 'center', lineBreak: false });
  }

  doc.fillColor(NAVY)
     .font('Helvetica-Bold')
     .fontSize(13)
     .text(title, 175, 27, { width: PAGE_W - 175 - 55, lineBreak: false });

  doc.roundedRect(PAGE_W - 36 - 40, 24, 40, 22, 11)
     .fillAndStroke('#FEF3C7', GOLD);
  doc.fillColor(GOLD_DARK)
     .font('Helvetica-Bold')
     .fontSize(9)
     .text(pageNum.toString(), PAGE_W - 36 - 40, 30, { width: 40, align: 'center', lineBreak: false });

  doc.strokeColor('#E2E8F0')
     .lineWidth(1)
     .moveTo(36, 52)
     .lineTo(PAGE_W - 36, 52)
     .stroke();
}

function addStoryPage(doc, imageFile, title, badgeText, narrativeParagraphs, moralHighlight, pageNum) {
  doc.addPage();
  addPageHeader(doc, title, badgeText, pageNum);

  const imgW = 480;
  const imgH = 270;
  const imgX = (PAGE_W - imgW) / 2;
  const imgY = 62;

  const fullImgPath = path.join(scenesDir, imageFile);
  if (fs.existsSync(fullImgPath)) {
    doc.save();
    doc.roundedRect(imgX, imgY, imgW, imgH, 8).clip();
    doc.image(fullImgPath, imgX, imgY, { width: imgW, height: imgH });
    doc.restore();

    doc.roundedRect(imgX, imgY, imgW, imgH, 8)
       .strokeColor(GOLD)
       .lineWidth(1.5)
       .stroke();
  }

  const cardX = 36;
  const cardY = 345;
  const cardW = PAGE_W - 72;
  const cardH = 430;

  doc.roundedRect(cardX, cardY, cardW, cardH, 10)
     .fillAndStroke(CARD_BG, CARD_BORDER);

  let currentY = cardY + 20;

  doc.font('Helvetica')
     .fontSize(11.5)
     .lineGap(4)
     .fillColor(DARK_SLATE);

  narrativeParagraphs.forEach(p => {
    doc.text(p, cardX + 22, currentY, { width: cardW - 44, align: 'justify' });
    currentY += doc.heightOfString(p, { width: cardW - 44 }) + 14;
  });

  if (moralHighlight) {
    const moralY = cardY + cardH - 80;
    doc.roundedRect(cardX + 16, moralY, cardW - 32, 62, 8)
       .fillAndStroke('#FFF7ED', '#FDBA74');

    doc.font('Helvetica-Bold')
       .fontSize(10)
       .fillColor(GOLD_DARK)
       .text('DICA DE LUZ', cardX + 26, moralY + 12, { lineBreak: false });

    doc.font('Helvetica-Oblique')
       .fontSize(10)
       .lineGap(2)
       .fillColor(DARK_SLATE)
       .text(moralHighlight, cardX + 26, moralY + 28, { width: cardW - 52 });
  }

  doc.font('Helvetica')
     .fontSize(8)
     .fillColor(TEXT_MUTED)
     .text('Toon Tales Kids - Temporada 2: Grandes Aventuras | toon-tales-kids.vercel.app', 36, PAGE_H - 30, {
       width: PAGE_W - 72,
       align: 'center'
     });
}

function buildIllustratedBook() {
  console.log('Gerando Livro Ilustrado: Jose do Egito...');

  // COVER PAGE
  doc.addPage();
  doc.rect(0, 0, PAGE_W, PAGE_H).fill('#1E1B4B'); // Deep Indigo & Gold

  // Cover Image
  const coverImgPath = path.join(scenesDir, '02_tunica_colorida.jpg');
  if (fs.existsSync(coverImgPath)) {
    doc.save();
    doc.roundedRect(40, 110, PAGE_W - 80, 480, 12).clip();
    doc.image(coverImgPath, 40, 110, { width: PAGE_W - 80, height: 480 });
    doc.restore();

    doc.roundedRect(40, 110, PAGE_W - 80, 480, 12)
       .strokeColor('#F59E0B')
       .lineWidth(3)
       .stroke();
  }

  // Title Banner
  doc.font('Helvetica-Bold')
     .fontSize(14)
     .fillColor('#FDE047')
     .text('COLECAO A BIBLIA EM AUDIO INFANTIL - TEMPORADA 2', 0, 48, { width: PAGE_W, align: 'center' });

  doc.font('Helvetica-Bold')
     .fontSize(36)
     .fillColor('#FFFFFF')
     .text('JOSE DO EGITO', 0, 68, { width: PAGE_W, align: 'center' });

  // Subtitle Pill
  doc.roundedRect((PAGE_W - 390) / 2, 608, 390, 36, 18)
     .fillAndStroke('#78350F', '#F59E0B');
  doc.font('Helvetica-Bold')
     .fontSize(13)
     .fillColor('#FFFFFF')
     .text('DE SONHADOR A GOVERNADOR: UMA HISTORIA DE PERDAO', (PAGE_W - 390) / 2, 619, { width: 390, align: 'center' });

  // Description
  doc.font('Helvetica')
     .fontSize(12)
     .fillColor('#FEF3C7')
     .text('A tunica de muitas cores, os sonhos profeticos e o perdao que salvou nacoes inteiras.', 50, 660, { width: PAGE_W - 100, align: 'center' });

  // Footer Badge
  doc.font('Helvetica-Bold')
     .fontSize(11)
     .fillColor('#FDE047')
     .text('TOON TALES KIDS - EDICAO COLECIONADOR MASTER', 0, 770, { width: PAGE_W, align: 'center' });

  // 10 STORY PAGES
  const storyPages = [
    {
      file: '01_jose_jaco_canaa.jpg',
      title: '1. O Filho Amado nos Campos de Canaa',
      badge: 'Genesis 37:1-2',
      narrative: [
        'Na linda e ensolarada terra de Canaa, vivia o jovem Jose junto a seu pai Jaco e seus muitos irmaos.',
        'Jose tinha um coracao puro, sincero e obediente, sempre pronto a ajudar no pastoreio das ovelhas com alegria e dedicacao.',
        'Jaco amava muito a Jose e via nele uma fe viva e um carater reto diante de Deus.'
      ],
      moral: 'A retidao e a bondade no coracao sao luzes que agradam a Deus desde a nossa juventude!'
    },
    {
      file: '02_tunica_colorida.jpg',
      title: '2. A Tunica de Muitas Cores',
      badge: 'Genesis 37:3-4',
      narrative: [
        'Como demonstracao especial de carinho, Jaco presenteou Jose com uma belissima tunica longa e multicolorida.',
        'As faixas de azul, vermelho, amarelo e dourado brilhavam ao sol como um arco-iris de amor paternal.',
        'Mas ao verem a tunica especial, seus irmaos mais velhos foram tomados por um sentimento perigoso: o ciume e a inveja.'
      ],
      moral: 'A inveja machuca quem a sente. Devemos nos alegrar de coracao pelas conquistas dos nossos irmaos!'
    },
    {
      file: '03_sonhos_trigo_estrelas.jpg',
      title: '3. Os Sonhos Misteriosos e Profeticos',
      badge: 'Genesis 37:5-11',
      narrative: [
        'Certa noite, Jose teve um sonho singular: feixes de trigo no campo se curvavam diante do seu proprio feixe.',
        'Em outro sonho ainda mais glorioso, o sol, a lua e onze estrelas se inclinavam respeitosamente diante dele.',
        'Ao contar seus sonhos com inocencia infantil, seus irmaos se enfureceram ainda mais com o jovem sonhador.'
      ],
      moral: 'Os planos que Deus coloca em nosso coracao sao maiores do que qualquer incompreensao humana!'
    },
    {
      file: '04_inveja_cisterna.jpg',
      title: '4. A Inveja e a Cisterna no Deserto',
      badge: 'Genesis 37:18-24',
      narrative: [
        'Quando Jose foi enviado pelo pai para levar mantimentos aos irmaos nos pastos de Dota, eles armaram uma armadilha.',
        'Tomados de amargura, tiraram a tunica colorida de Jose e o jogaram em uma profunda e seca cisterna de pedras.',
        'Jose chorou no fundo do poco, mas mesmo ali no escuro, sua oracao e fe continuavam firmes no Senhor.'
      ],
      moral: 'Mesmo nos momentos mais dificeis e escuros, Deus nunca nos abandona no fundo do poco!'
    },
    {
      file: '05_caravana_egito.jpg',
      title: '5. A Caravana Rumo a Terra do Egito',
      badge: 'Genesis 37:28-36',
      narrative: [
        'Uma caravana de mercadores com camelos carregados de especiarias se aproximou rumo as terras do Egito.',
        'Os irmaos venderam Jose por vinte moedas de prata, pensando que nunca mais ouviriam falar de seus sonhos.',
        'Atravessando as dunas douradas, Jose sentia a dor da separacao, mas confiava que Deus tinha um plano maior.'
      ],
      moral: 'Nenhuma situacao injusta consegue impedir o proposito glorioso que Deus desenhou para sua vida!'
    },
    {
      file: '06_fidelidade_potifar.jpg',
      title: '6. Integridade e Bencao na Casa de Potifar',
      badge: 'Genesis 39:1-6',
      narrative: [
        'Chegando ao Egito, Jose foi comprado por Potifar, oficial da guarda real de Farao.',
        'Em pouco tempo, Potifar percebeu que tudo o que Jose fazia prosperava porque o Senhor era com ele.',
        'Com extrema fidelidade, sabedoria e honestidade, Jose foi colocado como administrador de toda a casa.'
      ],
      moral: 'Trabalhar com dedicacao e carater honesto atrai as bencaos de Deus em qualquer lugar onde estivermos!'
    },
    {
      file: '07_interpretacao_prisao.jpg',
      title: '7. Esperanca e Revelacao na Prisao',
      badge: 'Genesis 40:1-8',
      narrative: [
        'Apos uma falsa acusacao, Jose foi injustamente preso, mas manteve sua nobreza e bondade inalteradas.',
        'Na prisao, cuidou com amor dos outros prisioneiros e interpretou os sonhos do copeiro e do padeiro do palacio.',
        'Jose sempre dizia com humildade: Nao pertencem a Deus todas as interpretacoes? A verdade vencera!'
      ],
      moral: 'A paciencia na fe nos sustenta. Deus usa ate as salas de espera da vida para nos treinar!'
    },
    {
      file: '08_diante_farao.jpg',
      title: '8. Diante do Trono de Farao',
      badge: 'Genesis 41:14-36',
      narrative: [
        'Dois anos depois, o proprio Farao teve sonhos perturbadores sobre vacas gordas e magras que ninguem conseguia decifrar.',
        'Lembrando-se de Jose, o Farao mandou chama-lo depressa. Jose revelou: Sete anos de fartura virao, seguidos de sete anos de seca.',
        'Jose aconselhou com sabedoria divina a guardar trigo durante a abundancia para salvar o povo da fome.'
      ],
      moral: 'Quando o tempo certo de Deus chega, Ele nos tira da sombra e nos coloca para iluminar muitos!'
    },
    {
      file: '09_governador_celeiros.jpg',
      title: '9. O Grande Governador do Egito',
      badge: 'Genesis 41:39-49',
      narrative: [
        'Impressionado com tanta sabedoria e presenca de Deus, Farao colocou Jose como Primeiro-Ministro sobre todo o Egito.',
        'Vestido com linho fino e o anel real, Jose construiu celeiros colossais que se encheram de trigo dourado.',
        'Quando a grande seca assolou o mundo, as nacoes vizinhas vieram ao Egito e encontraram pao e vida.'
      ],
      moral: 'Deus transforma o sofrimento de ontem na abundancia e protecao de hoje para salvar vidas!'
    },
    {
      file: '10_perdao_abraço_irmaos.jpg',
      title: '10. O Abraco do Perdao e a Reconciliacao',
      badge: 'Genesis 45:1-15',
      narrative: [
        'Quando seus irmaos vieram de Canaa buscando pao, ajoelharam-se sem saber que o governador era aquele irmao vendido.',
        'Emocionado ate as lagrimas, Jose nao buscou vinganca. Ele chorou de alegria e disse: Eu sou Jose, o irmao de voces!',
        'Abrakando cada um com perdao incondicional, Jose ensinou: Voces pensaram o mal, mas Deus transformou tudo em bem!'
      ],
      moral: 'O perdao e o maior poder da fe. Ele cura feridas antigas e restaura as familias no amor divino!'
    }
  ];

  storyPages.forEach((sp, idx) => {
    addStoryPage(doc, sp.file, sp.title, sp.badge, sp.narrative, sp.moral, idx + 1);
  });

  // BACK COVER
  doc.addPage();
  doc.rect(0, 0, PAGE_W, PAGE_H).fill('#1E1B4B');

  doc.font('Helvetica-Bold')
     .fontSize(22)
     .fillColor('#FDE047')
     .text('TOON TALES KIDS', 0, 100, { width: PAGE_W, align: 'center' });

  doc.font('Helvetica')
     .fontSize(14)
     .fillColor('#FFFFFF')
     .text('Colecao A Biblia em Audio Infantil', 0, 130, { width: PAGE_W, align: 'center' });

  doc.roundedRect((PAGE_W - 440) / 2, 170, 440, 310, 12)
     .fillAndStroke('#78350F', '#F59E0B');

  doc.font('Helvetica-Bold')
     .fontSize(14)
     .fillColor('#FDE047')
     .text('TEMPORADA 2 - GRANDES AVENTURAS', 0, 195, { width: PAGE_W, align: 'center' });

  const epList = [
    'Episodio 1: Jose do Egito (Este Volume)',
    'Episodio 2: Moises e o Cesto do Nilo',
    'Episodio 3: A Abertura do Mar Vermelho',
    'Episodio 4: Josue e as Muralhas de Jerico',
    'Episodio 5: Davi e o Gigante Golias'
  ];

  let epY = 240;
  doc.font('Helvetica')
     .fontSize(11)
     .fillColor('#FFFFFF');
  epList.forEach(ep => {
    doc.text(ep, (PAGE_W - 400) / 2, epY, { width: 400, align: 'center' });
    epY += 20;
  });

  doc.font('Helvetica-Bold')
     .fontSize(12)
     .fillColor('#FDE047')
     .text('Acesse a plataforma completa e assista aos filmes:', 0, 520, { width: PAGE_W, align: 'center' });

  doc.roundedRect((PAGE_W - 280) / 2, 545, 280, 36, 18)
     .fillAndStroke('#111827', '#F59E0B');
  doc.font('Helvetica-Bold')
     .fontSize(13)
     .fillColor('#FDE047')
     .text('toon-tales-kids.vercel.app', 0, 556, { width: PAGE_W, align: 'center' });

  doc.font('Helvetica-Oblique')
     .fontSize(10)
     .fillColor('#FEF3C7')
     .text('Historias que ensinam, aventuras que transformam.', 0, 660, { width: PAGE_W, align: 'center' });

  doc.end();

  writeStream.on('finish', () => {
    console.log(`Livro Ilustrado Jose do Egito finalizado com sucesso! (${(fs.statSync(outPdfPath).size / 1024 / 1024).toFixed(2)} MB)`);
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

buildIllustratedBook();
