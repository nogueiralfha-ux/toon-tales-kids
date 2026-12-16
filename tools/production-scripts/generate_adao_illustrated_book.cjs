const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const scenesDir = path.resolve('EDITORIAL_LIBRARY/ADAO_SCENES_CORRECTED');
const outPdfPath = path.resolve('Livro_Ilustrado_Adao_Eva_Completo.pdf');
const desktopPdfPath1 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Livro_Ilustrado_Adao_Eva_Completo.pdf';
const desktopPdfPath2 = 'C:\\Users\\lucia\\Desktop\\Livro_Ilustrado_Adao_Eva_Completo.pdf';

const doc = new PDFDocument({
  size: 'A4', // 595.28 x 841.89 pt
  margins: { top: 0, bottom: 0, left: 0, right: 0 },
  autoFirstPage: false
});

const writeStream = fs.createWriteStream(outPdfPath);
doc.pipe(writeStream);

const PAGE_W = 595.28;
const PAGE_H = 841.89;

// Premium Color Palette
const NAVY = '#0F172A';
const DARK_SLATE = '#1E293B';
const EMERALD = '#059669';
const EMERALD_LIGHT = '#D1FAE5';
const SKY_BLUE = '#0284C7';
const TEXT_MUTED = '#475569';
const CARD_BG = '#F8FAFC';
const CARD_BORDER = '#CBD5E1';

function addPageHeader(doc, title, badgeText, pageNum) {
  // Top Badge
  if (badgeText) {
    doc.roundedRect(36, 24, 130, 22, 11)
       .fillAndStroke(EMERALD_LIGHT, EMERALD);
    doc.fillColor(EMERALD)
       .font('Helvetica-Bold')
       .fontSize(9)
       .text(badgeText, 36, 30, { width: 130, align: 'center', lineBreak: false });
  }

  // Header Title
  doc.fillColor(NAVY)
     .font('Helvetica-Bold')
     .fontSize(13)
     .text(title, 175, 27, { width: PAGE_W - 175 - 55, lineBreak: false });

  // Page number pill
  doc.roundedRect(PAGE_W - 36 - 40, 24, 40, 22, 11)
     .fillAndStroke('#E0F2FE', SKY_BLUE);
  doc.fillColor(SKY_BLUE)
     .font('Helvetica-Bold')
     .fontSize(9)
     .text(pageNum.toString(), PAGE_W - 36 - 40, 30, { width: 40, align: 'center', lineBreak: false });

  // Divider
  doc.strokeColor('#E2E8F0')
     .lineWidth(1)
     .moveTo(36, 52)
     .lineTo(PAGE_W - 36, 52)
     .stroke();
}

function addStoryPage(doc, imageFile, title, badgeText, narrativeParagraphs, moralHighlight, pageNum) {
  doc.addPage();
  addPageHeader(doc, title, badgeText, pageNum);

  // 16:9 Widescreen image (480 x 270 pt)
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
       .strokeColor('#E2E8F0')
       .lineWidth(1.5)
       .stroke();
  }

  // Narrative Card
  const cardX = 36;
  const cardY = 345;
  const cardW = PAGE_W - 72;
  const cardH = 430;

  doc.roundedRect(cardX, cardY, cardW, cardH, 10)
     .fillAndStroke(CARD_BG, CARD_BORDER);

  let currentY = cardY + 20;

  // Narrative Body
  doc.font('Helvetica')
     .fontSize(11.5)
     .lineGap(4)
     .fillColor(DARK_SLATE);

  narrativeParagraphs.forEach(p => {
    doc.text(p, cardX + 22, currentY, { width: cardW - 44, align: 'justify' });
    currentY += doc.heightOfString(p, { width: cardW - 44 }) + 14;
  });

  // Moral Callout
  if (moralHighlight) {
    const moralY = cardY + cardH - 80;
    doc.roundedRect(cardX + 16, moralY, cardW - 32, 62, 8)
       .fillAndStroke('#ECFDF5', '#A7F3D0');

    doc.font('Helvetica-Bold')
       .fontSize(10)
       .fillColor(EMERALD)
       .text('DICA DE LUZ', cardX + 26, moralY + 12, { lineBreak: false });

    doc.font('Helvetica-Oblique')
       .fontSize(10)
       .lineGap(2)
       .fillColor(DARK_SLATE)
       .text(moralHighlight, cardX + 26, moralY + 28, { width: cardW - 52 });
  }

  // Footer
  doc.font('Helvetica')
     .fontSize(8)
     .fillColor(TEXT_MUTED)
     .text('Toon Tales Kids - A Biblia em Audio Infantil | toon-tales-kids.vercel.app', 36, PAGE_H - 30, {
       width: PAGE_W - 72,
       align: 'center'
     });
}

function buildIllustratedBook() {
  console.log('Gerando Livro Ilustrado: Adão e Eva...');

  // COVER PAGE
  doc.addPage();
  doc.rect(0, 0, PAGE_W, PAGE_H).fill('#064E3B'); // Deep Emerald

  // Cover Image
  const coverImgPath = path.join(scenesDir, '05_comunhao_plena_deus.jpg');
  if (fs.existsSync(coverImgPath)) {
    doc.save();
    doc.roundedRect(40, 110, PAGE_W - 80, 480, 12).clip();
    doc.image(coverImgPath, 40, 110, { width: PAGE_W - 80, height: 480 });
    doc.restore();

    doc.roundedRect(40, 110, PAGE_W - 80, 480, 12)
       .strokeColor('#34D399')
       .lineWidth(3)
       .stroke();
  }

  // Title Banner
  doc.font('Helvetica-Bold')
     .fontSize(14)
     .fillColor('#A7F3D0')
     .text('COLECAO A BIBLIA EM AUDIO INFANTIL - TEMPORADA 1', 0, 48, { width: PAGE_W, align: 'center' });

  doc.font('Helvetica-Bold')
     .fontSize(36)
     .fillColor('#FFFFFF')
     .text('ADAO E EVA', 0, 68, { width: PAGE_W, align: 'center' });

  // Subtitle Pill
  doc.roundedRect((PAGE_W - 320) / 2, 608, 320, 36, 18)
     .fillAndStroke('#047857', '#6EE7B7');
  doc.font('Helvetica-Bold')
     .fontSize(15)
     .fillColor('#FFFFFF')
     .text('O JARDIM PERFEITO', (PAGE_W - 320) / 2, 618, { width: 320, align: 'center' });

  // Description
  doc.font('Helvetica')
     .fontSize(12)
     .fillColor('#D1FAE5')
     .text('A vida no Eden, as escolhas e a promessa de amor eterno de Deus.', 50, 660, { width: PAGE_W - 100, align: 'center' });

  // Footer Badge
  doc.font('Helvetica-Bold')
     .fontSize(11)
     .fillColor('#FDE047')
     .text('TOON TALES KIDS - EDICAO COLECIONADOR MASTER', 0, 770, { width: PAGE_W, align: 'center' });

  // 10 STORY PAGES (CRONOLOGIA CORRETA)
  const storyPages = [
    {
      file: '01_jardim_sem_humanos.jpg',
      title: '1. O Jardim do Eden',
      badge: 'Genesis 2:8-9',
      narrative: [
        'Depois de criar os ceus e a Terra, Deus plantou um jardim extraordinario no oriente, no Eden.',
        'Ali brotavam arvores majestosas com frutos deliciosos, rios de aguas cristalinas e campos floridos.',
        'Era o cenario perfeito, criado com zelo infinito pelo Criador para acolher a Sua mais linda criacao.'
      ],
      moral: 'Deus planejou cada detalhe do mundo com amor e bondade para nos abencoar!'
    },
    {
      file: '02_criacao_adao_folego.jpg',
      title: '2. O Folego de Vida',
      badge: 'Genesis 2:7',
      narrative: [
        'Entao o Senhor Deus formou o homem do po da terra com extremo carinho paternal.',
        'E soprou em suas narinas o folego de vida, e o homem passou a ser alma vivente cheia de luz.',
        'Adao abriu os olhos pela primeira vez, sorriu diante do Criador e sentiu a paz do sopro divino.'
      ],
      moral: 'A nossa vida e um presente sagrado que veio diretamente do coracao de Deus!'
    },
    {
      file: '03_adao_sozinho_animais.jpg',
      title: '3. Adao e os Animais no Eden',
      badge: 'Genesis 2:19-20',
      narrative: [
        'Deus trouxe a Adao todas as aves do ceu e os animais do campo para ver que nome lhes daria.',
        'Adao contemplava cada criatura com ternura, dando nome aos leozinhos mansos, girafas e passaros.',
        'Mas, para o homem, ainda nao se encontrava uma companheira que o compreendesse por completo.'
      ],
      moral: 'Cuidar dos animais e da criacao e expressar o amor e a responsabilidade que Deus nos deu!'
    },
    {
      file: '04_criacao_eva_uniao.jpg',
      title: '4. A Criacao de Eva e a Uniao',
      badge: 'Genesis 2:21-23',
      narrative: [
        'Disse Deus: "Nao e bom que o homem esteja so; farei para ele uma auxiliadora que lhe seja idonea."',
        'Deus formou Eva com delicadeza e a apresentou a Adao, abencoando e unindo as suas maos.',
        'Adao exclamou com emocao: "Esta e agora osso dos meus ossos e carne da minha carne!"'
      ],
      moral: 'A amizade verdadeira e a uniao da familia sao tesouros preciosos dados pelo Criador!'
    },
    {
      file: '05_comunhao_plena_deus.jpg',
      title: '5. Caminhando em Harmonia',
      badge: 'Genesis 2:25; 3:8',
      narrative: [
        'Adao e Eva viviam em harmonia perfeita com a natureza, os animais e com o proprio Deus.',
        'Todos os dias, na brisa fresca da tarde, caminhavam e conversavam com o Criador como grandes amigos.',
        'Nao havia tristeza, medo ou solidao: apenas a alegria radiante da presenca divina.'
      ],
      moral: 'Quando andamos em amizade com Deus, nosso coracao se enche de paz e confianca!'
    },
    {
      file: '06_arvore_mandamento.jpg',
      title: '6. A Arvore e o Mandamento',
      badge: 'Genesis 2:16-17',
      narrative: [
        'No meio do jardim estavam a Arvore da Vida e a Arvore do Conhecimento do Bem e do Mal.',
        'Deus deu liberdade para comerem de todos os frutos saborosos, mas deu uma orientacao de protecao:',
        '"Da arvore do conhecimento nao comam, pois a obediencia e a raiz que mantem o coracao vivo e seguro."'
      ],
      moral: 'Os ensinamentos de Deus sao como cercas de amor para nos guardar de todo perigo!'
    },
    {
      file: '07_escolha_fruto.jpg',
      title: '7. A Escolha e a Desobediencia',
      badge: 'Genesis 3:1-6',
      narrative: [
        'A serpente astuta aproximou-se e tentou plantar a duvida: "Sera que Deus disse mesmo isso?".',
        'Eva olhou para o fruto proibido, deixou a curiosidade falar mais alto e comeu, dando tambem a Adao.',
        'Pela primeira vez, a desobediencia quebrou a doce harmonia que existia no jardim.'
      ],
      moral: 'Nem tudo o que parece atraente e bom. Ouvir a voz de Deus nos livra de armadilhas!'
    },
    {
      file: '08_medo_esconderijo.jpg',
      title: '8. O Medo e o Esconderijo',
      badge: 'Genesis 3:8-10',
      narrative: [
        'Ao ouvirem o som dos passos de Deus passeando pelo jardim no entardecer, sentiram medo.',
        'Pela primeira vez na vida, Adao e Eva correram para se esconder entre as arvores frondosas.',
        'Deus chamou carinhosamente: "Onde estas?". O pecado havia trazido a vergonha e a distancia.'
      ],
      moral: 'Quando erramos, nunca devemos nos esconder de Deus, mas ser sinceros e pedir perdao!'
    },
    {
      file: '09_saida_eden_anjo.jpg',
      title: '9. A Saida e o Cuidado de Deus',
      badge: 'Genesis 3:21-24',
      narrative: [
        'Por causa da desobediencia, eles precisaram sair do Eden, guardado agora por anjos celestiais.',
        'Mas o amor de Deus nao os abandonou! Com Suas proprias maos, Ele fez roupas quentes para protege-los.',
        'Mesmo no momento da despedida e das lagrimas, o Pai celestial cuidou deles com misericordia.'
      ],
      moral: 'Mesmo quando enfrentamos as consequencias de nossos erros, o amor de Deus nunca nos abandona!'
    },
    {
      file: '10_promessa_futuro_caminhada.jpg',
      title: '10. A Promessa e a Esperanca',
      badge: 'Genesis 3:15',
      narrative: [
        'Adao e Eva caminharam juntos de maos dadas rumo a uma nova jornada com fe e esperanca no olhar.',
        'Deus lhes fez a primeira grande promessa da Biblia: um Salvador nasceria para vencer o mal e restaurar o paraiso!',
        'A jornada continuava com a certeza de que Deus continuaria caminhando ao lado da humanidade.'
      ],
      moral: 'A historia de Deus com voce nunca termina na tristeza: Ele sempre prepara um recomeco abencoado!'
    }
  ];

  storyPages.forEach((p, idx) => {
    addStoryPage(doc, p.file, p.title, p.badge, p.narrative, p.moral, idx + 1);
  });

  // BACK COVER
  doc.addPage();
  doc.rect(0, 0, PAGE_W, PAGE_H).fill('#064E3B');

  doc.font('Helvetica-Bold')
     .fontSize(28)
     .fillColor('#FFFFFF')
     .text('TOON TALES KIDS', 0, 160, { width: PAGE_W, align: 'center' });

  doc.font('Helvetica-Bold')
     .fontSize(14)
     .fillColor('#A7F3D0')
     .text('A BIBLIA EM AUDIO INFANTIL', 0, 200, { width: PAGE_W, align: 'center' });

  doc.roundedRect((PAGE_W - 460) / 2, 260, 460, 200, 12)
     .fillAndStroke('#047857', '#34D399');

  doc.font('Helvetica-Bold')
     .fontSize(14)
     .fillColor('#FDE047')
     .text('TEMPORADA 1: O COMECo', 0, 285, { width: PAGE_W, align: 'center' });

  const epList = [
    'Episodio 1: A Criacao do Mundo',
    'Episodio 2: Adao e Eva - O Jardim Perfeito',
    'Episodio 3: A Arca de Noe e a Grande Promessa',
    'Episodio 4: A Torre de Babel',
    'Episodio 5: Abraao e as Estrelas'
  ];

  let epY = 320;
  doc.font('Helvetica')
     .fontSize(11)
     .fillColor('#FFFFFF');
  epList.forEach(ep => {
    doc.text(ep, (PAGE_W - 400) / 2, epY, { width: 400, align: 'center' });
    epY += 20;
  });

  doc.font('Helvetica-Bold')
     .fontSize(12)
     .fillColor('#6EE7B7')
     .text('Acesse a plataforma completa e assista aos filmes:', 0, 520, { width: PAGE_W, align: 'center' });

  doc.roundedRect((PAGE_W - 280) / 2, 545, 280, 36, 18)
     .fillAndStroke('#0F172A', '#38BDF8');
  doc.font('Helvetica-Bold')
     .fontSize(13)
     .fillColor('#38BDF8')
     .text('toon-tales-kids.vercel.app', 0, 556, { width: PAGE_W, align: 'center' });

  doc.font('Helvetica-Oblique')
     .fontSize(10)
     .fillColor('#A7F3D0')
     .text('Historias que ensinam, aventuras que transformam.', 0, 660, { width: PAGE_W, align: 'center' });

  doc.end();

  writeStream.on('finish', () => {
    console.log(`Livro Ilustrado finalizado com sucesso! (${(fs.statSync(outPdfPath).size / 1024 / 1024).toFixed(2)} MB)`);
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
