const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const scenesDir = path.resolve('EDITORIAL_LIBRARY/BABEL_MASTER_SCENES');
const outPdfPath = path.resolve('Livro_Ilustrado_Torre_de_Babel_Completo.pdf');
const desktopPdfPath1 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Livro_Ilustrado_Torre_de_Babel_Completo.pdf';
const desktopPdfPath2 = 'C:\\Users\\lucia\\Desktop\\Livro_Ilustrado_Torre_de_Babel_Completo.pdf';

const doc = new PDFDocument({
  size: 'A4',
  margins: { top: 0, bottom: 0, left: 0, right: 0 },
  autoFirstPage: false
});

const writeStream = fs.createWriteStream(outPdfPath);
doc.pipe(writeStream);

const PAGE_W = 595.28;
const PAGE_H = 841.89;

// Warm Amber & Terracotta Palette
const NAVY = '#1E1B4B';
const DARK_SLATE = '#1E293B';
const AMBER = '#D97706';
const AMBER_DARK = '#B45309';
const AMBER_LIGHT = '#FEF3C7';
const CARD_BG = '#FFFBEB';
const CARD_BORDER = '#FDE68A';
const TEXT_MUTED = '#64748B';

function addPageHeader(doc, title, badgeText, pageNum) {
  if (badgeText) {
    doc.roundedRect(36, 24, 130, 22, 11)
       .fillAndStroke(AMBER_LIGHT, AMBER_DARK);
    doc.fillColor(AMBER_DARK)
       .font('Helvetica-Bold')
       .fontSize(9)
       .text(badgeText, 36, 30, { width: 130, align: 'center', lineBreak: false });
  }

  doc.fillColor(NAVY)
     .font('Helvetica-Bold')
     .fontSize(13)
     .text(title, 175, 27, { width: PAGE_W - 175 - 55, lineBreak: false });

  doc.roundedRect(PAGE_W - 36 - 40, 24, 40, 22, 11)
     .fillAndStroke('#FEF3C7', AMBER);
  doc.fillColor(AMBER_DARK)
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
       .strokeColor(AMBER)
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
       .fillColor(AMBER_DARK)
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
     .text('Toon Tales Kids - A Biblia em Audio Infantil | toon-tales-kids.vercel.app', 36, PAGE_H - 30, {
       width: PAGE_W - 72,
       align: 'center'
     });
}

function buildIllustratedBook() {
  console.log('Gerando Livro Ilustrado: A Torre de Babel...');

  // COVER PAGE
  doc.addPage();
  doc.rect(0, 0, PAGE_W, PAGE_H).fill('#451A03'); // Deep Warm Terracotta

  // Cover Image
  const coverImgPath = path.join(scenesDir, '04_construcao_torre.jpg');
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
     .text('COLECAO A BIBLIA EM AUDIO INFANTIL - TEMPORADA 1', 0, 48, { width: PAGE_W, align: 'center' });

  doc.font('Helvetica-Bold')
     .fontSize(36)
     .fillColor('#FFFFFF')
     .text('A TORRE DE BABEL', 0, 68, { width: PAGE_W, align: 'center' });

  // Subtitle Pill
  doc.roundedRect((PAGE_W - 380) / 2, 608, 380, 36, 18)
     .fillAndStroke('#78350F', '#F59E0B');
  doc.font('Helvetica-Bold')
     .fontSize(13)
     .fillColor('#FFFFFF')
     .text('A VERDADEIRA GRANDEZA ESTA NA HUMILDADE', (PAGE_W - 380) / 2, 619, { width: 380, align: 'center' });

  // Description
  doc.font('Helvetica')
     .fontSize(12)
     .fillColor('#FEF3C7')
     .text('A historia da cidade de Sinear, a confusao das linguas e a licao eterna da simplicidade.', 50, 660, { width: PAGE_W - 100, align: 'center' });

  // Footer Badge
  doc.font('Helvetica-Bold')
     .fontSize(11)
     .fillColor('#FDE047')
     .text('TOON TALES KIDS - EDICAO COLECIONADOR MASTER', 0, 770, { width: PAGE_W, align: 'center' });

  // 10 STORY PAGES
  const storyPages = [
    {
      file: '01_uma_so_lingua.jpg',
      title: '1. Uma So Lingua e Um So Povo',
      badge: 'Genesis 11:1-2',
      narrative: [
        'No comeco da historia, toda a humanidade viajava junta e falava uma unica lingua cheia de harmonia e fraternidade.',
        'Ao encontrarem uma planicie fertil e ensolarada na terra de Sinear, decidiram morar ali e construir uma grande comunidade.',
        'Familias, criancas e trabalhadores viviam em paz, desfrutando dos frutos da terra e da comunhao diaria.'
      ],
      moral: 'Falar a mesma lingua e maravilhoso, mas o mais importante e que nossos coracoes estejam unidos no amor!'
    },
    {
      file: '02_tijolos_queimados.jpg',
      title: '2. O Segredo dos Tijolos e do Betume',
      badge: 'Genesis 11:3',
      narrative: [
        'Com grande habilidade e engenhosidade, os mestres de obras descobriram como moldar e cozer tijolos fortes no fogo.',
        'Em vez de usar pedras soltas, passaram a usar esses tijolos resistentes unidos com betume impermeavel.',
        'O entusiasmo tomou conta de todos: agora tinham a capacidade tecnica de construir monumentos gigantescos.'
      ],
      moral: 'Toda a inteligencia e capacidade que temos sao presentes de Deus para serem usados com sabedoria!'
    },
    {
      file: '03_plano_torre.jpg',
      title: '3. O Grande Plano e o Orgulho',
      badge: 'Genesis 11:4',
      narrative: [
        'Em vez de agradecer a Deus por suas conquistas, os lideres se reuniram e tiveram uma ideia movida pelo orgulho.',
        'Eles disseram: Venham, vamos construir uma cidade com uma torre tao alta que seu topo chegue ate os ceus!',
        'Eles nao queriam honrar ao Senhor, mas apenas ficar famosos e exaltar seu proprio nome na terra.'
      ],
      moral: 'O orgulho cega nossos olhos. A verdadeira grandeza nunca esta em querer aparecer, mas em servir com amor!'
    },
    {
      file: '04_construcao_torre.jpg',
      title: '4. A Construcao Monumental',
      badge: 'Genesis 11:4-5',
      narrative: [
        'Milhares de pessoas se empenharam dia e noite empilhando tijolos, subindo rampas e erguendo andaimes.',
        'A torre subia cada vez mais alto em direcao as nuvens, como uma imensa serpente de pedra e terracota.',
        'Os trabalhadores se orgulhavam de suas proprias forcas, esquecendo-se de Quem lhes dava a vida e o ar para respirar.'
      ],
      moral: 'Sem as bencaos de Deus, os maiores palacios e projetos nao passam de castelos de areia!'
    },
    {
      file: '05_olhar_deus.jpg',
      title: '5. O Olhar de Deus das Alturas',
      badge: 'Genesis 11:5',
      narrative: [
        'Do alto dos ceus, o Senhor desceu com olhar de pura sabedoria e justica para contemplar a cidade e a torre.',
        'Para Deus, aquela torre que os homens achavam colossal era tao pequenina quanto um grao de areia no deserto.',
        'O Pai celestial viu com tristeza que o orgulho e a vaidade humana iriam afastar as familias do Seu plano de amor.'
      ],
      moral: 'Deus ve tudo o que fazemos e conhece as verdadeiras intencoes do nosso coracao!'
    },
    {
      file: '06_confusao_linguas.jpg',
      title: '6. A Confusao das Novas Linguas',
      badge: 'Genesis 11:7',
      narrative: [
        'Deus disse: Eis que sao um so povo e tem uma so lingua... vamos descer e confundir a sua linguagem.',
        'De repente, no alto dos andaimes, quando um construtor pedia um balde de argamassa, o outro respondia numa lingua diferente!',
        'Eles gesticulavam, tentavam apontar com as maos, mas ninguem mais conseguia se entender. A confusao foi total!'
      ],
      moral: 'Quando falta a compreensao e a humildade, nenhuma obra consegue seguir em frente!'
    },
    {
      file: '07_parada_obras.jpg',
      title: '7. A Parada das Obras e o Silencio',
      badge: 'Genesis 11:8',
      narrative: [
        'Sem conseguir se comunicar para erguer as paredes, as marteladas cessaram e a obra da grande torre parou.',
        'Andaimes vazios, ferramentas espalhadas e fornos apagados marcaram o fim daquele projeto vaidoso.',
        'Um grande silencio caiu sobre a planicie, convidando cada pessoa a refletir sobre o verdadeiro sentido da vida.'
      ],
      moral: 'As vezes, uma parada no nosso caminho e o cuidado de Deus nos ensinando a recomecar do jeito certo!'
    },
    {
      file: '08_dispersao_povos.jpg',
      title: '8. A Dispersao dos Povos pela Terra',
      badge: 'Genesis 11:8-9',
      narrative: [
        'As familias que falavam o mesmo idioma se juntaram em caravanas com camelos, carrocas e seus pertences.',
        'Elas partiram em direcoes diferentes, povoando novas montanhas, vales verdejantes, rios e costas marinhas.',
        'Aquele lugar passou a se chamar Babel, que significa confusao, pois ali Deus espalhou a rica diversidade pela Terra.'
      ],
      moral: 'Mesmo quando nossos planos mudam, os propositos de Deus sempre abrem novos caminhos e horizontes!'
    },
    {
      file: '09_licao_humildade.jpg',
      title: '9. A Licao da Humildade ao Redor do Fogo',
      badge: 'Proverbios 16:18',
      narrative: [
        'Em um novo lar simples e acolhedor sob as estrelas, o mestre construtor reuniu seus filhos ao redor da fogueira.',
        'Segurando um simples tijolo nas maos com serenidade, ele ensinou com carinho sobre o perigo do orgulho.',
        'Filhos, disse ele com ternura, construir paredes e facil. O que realmente importa e edificar o amor e a humildade diante de Deus.'
      ],
      moral: 'A humildade nos aproxima de Deus e nos faz valorizar as coisas simples e eternas da vida!'
    },
    {
      file: '10_povos_unidos_deus.jpg',
      title: '10. Povos Unidos no Amor de Deus',
      badge: 'Salmos 117:1',
      narrative: [
        'Com o passar dos tempos, muitas culturas e povos coloridos floresceram pelos quatro cantos do mundo.',
        'Mesmo falando linguas diferentes, todos os seres humanos compartilham a mesma filiacao divina e o mesmo carinho do Criador.',
        'Quando nos unimos pelo amor, pela fe e pela bondade, todas as linguas se encontram no mesmo louvor de gratidao!'
      ],
      moral: 'Diante de Deus somos uma so grande familia de irmaos, chamados a viver em paz e respeito mutuo!'
    }
  ];

  storyPages.forEach((sp, idx) => {
    addStoryPage(doc, sp.file, sp.title, sp.badge, sp.narrative, sp.moral, idx + 1);
  });

  // BACK COVER
  doc.addPage();
  doc.rect(0, 0, PAGE_W, PAGE_H).fill('#451A03');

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
     .text('TEMPORADA 1 - O COMEC O', 0, 195, { width: PAGE_W, align: 'center' });

  const epList = [
    'Episodio 1: A Criacao do Mundo',
    'Episodio 2: Adao e Eva no Jardim do Eden',
    'Episodio 3: A Arca de Noe',
    'Episodio 4: A Torre de Babel (Este Volume)',
    'Episodio 5: Abraao e as Estrelas'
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
     .fillAndStroke('#1E1B4B', '#F59E0B');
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
    console.log(`Livro Ilustrado Babel finalizado com sucesso! (${(fs.statSync(outPdfPath).size / 1024 / 1024).toFixed(2)} MB)`);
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

buildIllustratedBook();
