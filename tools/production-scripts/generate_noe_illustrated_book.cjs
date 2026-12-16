const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const scenesDir = path.resolve('EDITORIAL_LIBRARY/NOE_MASTER_SCENES');
const outPdfPath = path.resolve('Livro_Ilustrado_Arca_de_Noe_Completo.pdf');
const desktopPdfPath1 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Livro_Ilustrado_Arca_de_Noe_Completo.pdf';
const desktopPdfPath2 = 'C:\\Users\\lucia\\Desktop\\Livro_Ilustrado_Arca_de_Noe_Completo.pdf';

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
const BLUE = '#2563EB';
const BLUE_LIGHT = '#DBEAFE';
const GOLD = '#D97706';
const TEXT_MUTED = '#475569';
const CARD_BG = '#F8FAFC';
const CARD_BORDER = '#CBD5E1';

function addPageHeader(doc, title, badgeText, pageNum) {
  if (badgeText) {
    doc.roundedRect(36, 24, 130, 22, 11)
       .fillAndStroke(BLUE_LIGHT, BLUE);
    doc.fillColor(BLUE)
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
  doc.fillColor(GOLD)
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
       .strokeColor('#CBD5E1')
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
       .fillAndStroke('#EFF6FF', '#BFDBFE');

    doc.font('Helvetica-Bold')
       .fontSize(10)
       .fillColor(BLUE)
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
  console.log('Gerando Livro Ilustrado: A Arca de Noé...');

  // COVER PAGE
  doc.addPage();
  doc.rect(0, 0, PAGE_W, PAGE_H).fill('#1E1B4B'); // Deep Indigo

  // Cover Image
  const coverImgPath = path.join(scenesDir, '10_arco_iris.jpg');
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
     .text('A ARCA DE NOE', 0, 68, { width: PAGE_W, align: 'center' });

  // Subtitle Pill
  doc.roundedRect((PAGE_W - 340) / 2, 608, 340, 36, 18)
     .fillAndStroke('#312E81', '#6366F1');
  doc.font('Helvetica-Bold')
     .fontSize(14)
     .fillColor('#FFFFFF')
     .text('A GRANDE PROMESSA NO ARCO-IRIS', (PAGE_W - 340) / 2, 618, { width: 340, align: 'center' });

  // Description
  doc.font('Helvetica')
     .fontSize(12)
     .fillColor('#E0E7FF')
     .text('A historia de fe de Noe, a protecao divina na tempestade e a alianca eterna de amor.', 50, 660, { width: PAGE_W - 100, align: 'center' });

  // Footer Badge
  doc.font('Helvetica-Bold')
     .fontSize(11)
     .fillColor('#FDE047')
     .text('TOON TALES KIDS - EDICAO COLECIONADOR MASTER', 0, 770, { width: PAGE_W, align: 'center' });

  // 10 STORY PAGES
  const storyPages = [
    {
      file: '01_chamado_deus.jpg',
      title: '1. O Chamado no Meio da Tempestade',
      badge: 'Genesis 6:8-9',
      narrative: [
        'Em uma epoca em que o mundo havia esquecido a bondade de Deus, vivia um homem justo e obediente chamado Noe.',
        'Noe conversava diariamente com o Senhor e ensinava sua familia a viver em retidao, verdade e amor.',
        'Deus olhou para o coracao puro de Noe e decidiu fazer dele e de sua casa um abrigo sagrado para o recomeco da vida.'
      ],
      moral: 'Mesmo quando todos ao redor fizerem o errado, ser fiel a Deus traz paz e bencao para sua familia!'
    },
    {
      file: '02_projeto_arca.jpg',
      title: '2. O Projeto da Grande Arca',
      badge: 'Genesis 6:14-16',
      narrative: [
        'O Senhor revelou a Noe as medidas exatas de uma gigantesca embarcacao de madeira, a Arca.',
        'Noe reuniu sua esposa e seus tres filhos para compartilhar os planos celestiais com entusiasmo e oracao.',
        'Sua familia acolheu a mensagem com fe inabalavel, pronta para colocar as maos na obra com amor e dedicacao.'
      ],
      moral: 'Quando a familia se une em oracao e obediencia a Deus, grandes milagres acontecem!'
    },
    {
      file: '03_construcao_arca.jpg',
      title: '3. A Construcao e a Fe',
      badge: 'Genesis 6:22',
      narrative: [
        'Durante muitos anos, Noe e seus filhos cortaram madeiras de cipreste, assentaram vigas e impermeabilizaram a arca.',
        'Muitos passavam e zombavam daquele barco gigante longe do mar, mas Noe nao se abalava: continuava fiel.',
        'A cada martelada, a fe daquela familia brilhava como um exemplo vivo de paciencia e confianca.'
      ],
      moral: 'Nao se importe com as risadas de quem duvida: a palavra de Deus nunca falha!'
    },
    {
      file: '04_animais_pares.jpg',
      title: '4. A Marcha dos Animais em Pares',
      badge: 'Genesis 7:8-9',
      narrative: [
        'Quando a arca ficou pronta, aconteceu um dos espetaculos mais lindos de toda a criacao!',
        'Guiados de forma milagrosa pelo Criador, animais de todas as especies vieram mansamente em pares.',
        'Leoes e ovelhas caminhavam lado a lado, elefantes e girafas subiam a rampa em perfeita paz e harmonia.'
      ],
      moral: 'Deus cuida com infinito carinho de todas as Suas criaturas, das maiores ate as menores!'
    },
    {
      file: '05_fechamento_porta.jpg',
      title: '5. A Familia Entra e Deus Fecha a Porta',
      badge: 'Genesis 7:16',
      narrative: [
        'Noe, sua esposa, seus filhos Sem, Cam e Jafe, e suas noras entraram com gratidao no grande refugio.',
        'Quando todos os animais e a familia estavam seguros, uma luz celestial desceu suavemente.',
        'E a Biblia nos conta que o proprio Deus, com Suas maos de amor e protecao, fechou a porta pelo lado de fora.'
      ],
      moral: 'Quando estamos guardados no amor de Deus, nenhuma tempestade pode nos alcancar!'
    },
    {
      file: '06_grande_diluvio.jpg',
      title: '6. A Grande Tempestade e a Seguranca',
      badge: 'Genesis 7:17-18',
      narrative: [
        'As comportas dos ceus se abriram e as aguas subiram cobrindo os vales e as montanhas mais altas da terra.',
        'Choveu intensamente durante quarenta dias e quarenta noites, mas a arca flutuava com serenidade e firmeza.',
        'Lá dentro, iluminada por candeeiros e pela paz do Senhor, a vida estava salva e protegida.'
      ],
      moral: 'As tempestades da vida podem ser fortes, mas a mao de Deus nos mantem firmes e seguros!'
    },
    {
      file: '07_espera_pomba.jpg',
      title: '7. A Espera e a Pomba Branca',
      badge: 'Genesis 8:8-9',
      narrative: [
        'A chuva cessou e um vento suave de Deus comecou a secar a superficie das aguas da terra.',
        'Noe abriu a janela superior da arca e soltou uma linda pomba branca para ver se havia terra firme.',
        'Na primeira vez, nao encontrando onde pousar os pes, a ave retornou para a seguranca da mao de Noe.'
      ],
      moral: 'Esperar o tempo certo de Deus exige paciencia, mas a resposta dEle sempre vem perfeita!'
    },
    {
      file: '08_ramo_oliveira.jpg',
      title: '8. O Ramo de Oliveira e a Esperanca',
      badge: 'Genesis 8:11',
      narrative: [
        'Sete dias depois, Noe soltou a pomba novamente ao cair da tarde com o coracao cheio de expectativa.',
        'Para a alegria de todos, a ave retornou trazendo no bico uma folhinha verde de oliveira recem-brotada!',
        'A arca inteira se encheu de lagrimas de felicidade e louvor: a vida estava florescendo outra vez!'
      ],
      moral: 'Mesmo apos a tempestade mais escura, Deus sempre faz brotar uma nova esperanca verdejante!'
    },
    {
      file: '09_saida_ararate.jpg',
      title: '9. A Saida da Arca no Monte Ararate',
      badge: 'Genesis 8:15-17',
      narrative: [
        'A arca repousou com suavidade no cume do Monte Ararate, e o Senhor ordenou: "Saiam da arca e vivam felizes!".',
        'A rampa baixou e os animais correram radiantes pelos prados cheios de flores coloridas e ar puro.',
        'A familia de Noe pisou o solo renovado com profunda emocao, contemplando o milagre da vida preservada.'
      ],
      moral: 'Toda caminhada de fe com Deus nos conduz a um lindo horizonte de vitoria e recomeco!'
    },
    {
      file: '10_arco_iris.jpg',
      title: '10. O Altar e a Alianca do Arco-Iris',
      badge: 'Genesis 9:12-15',
      narrative: [
        'Como primeiro gesto, Noe construiu um altar de pedras e ofereceu a Deus oracoes de gratidao com toda a familia.',
        'Entao, o Criador pintou o ceu azul com um arco-iris majestoso e brilhante de sete cores vibrantes!',
        'Deus declarou: "Este e o sinal da Minha alianca eterna: nunca mais as aguas destruirao a terra, o Meu amor sera para sempre!"'
      ],
      moral: 'Sempre que olhar para um arco-iris no ceu, lembre-se de que as promessas de amor de Deus sao eternas!'
    }
  ];

  storyPages.forEach((p, idx) => {
    addStoryPage(doc, p.file, p.title, p.badge, p.narrative, p.moral, idx + 1);
  });

  // BACK COVER
  doc.addPage();
  doc.rect(0, 0, PAGE_W, PAGE_H).fill('#1E1B4B');

  doc.font('Helvetica-Bold')
     .fontSize(28)
     .fillColor('#FFFFFF')
     .text('TOON TALES KIDS', 0, 160, { width: PAGE_W, align: 'center' });

  doc.font('Helvetica-Bold')
     .fontSize(14)
     .fillColor('#FDE047')
     .text('A BIBLIA EM AUDIO INFANTIL', 0, 200, { width: PAGE_W, align: 'center' });

  doc.roundedRect((PAGE_W - 460) / 2, 260, 460, 200, 12)
     .fillAndStroke('#312E81', '#6366F1');

  doc.font('Helvetica-Bold')
     .fontSize(14)
     .fillColor('#FDE047')
     .text('TEMPORADA 1: O COMECO', 0, 285, { width: PAGE_W, align: 'center' });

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
     .fillColor('#A5B4FC')
     .text('Acesse a plataforma completa e assista aos filmes:', 0, 520, { width: PAGE_W, align: 'center' });

  doc.roundedRect((PAGE_W - 280) / 2, 545, 280, 36, 18)
     .fillAndStroke('#0F172A', '#38BDF8');
  doc.font('Helvetica-Bold')
     .fontSize(13)
     .fillColor('#38BDF8')
     .text('toon-tales-kids.vercel.app', 0, 556, { width: PAGE_W, align: 'center' });

  doc.font('Helvetica-Oblique')
     .fontSize(10)
     .fillColor('#E0E7FF')
     .text('Historias que ensinam, aventuras que transformam.', 0, 660, { width: PAGE_W, align: 'center' });

  doc.end();

  writeStream.on('finish', () => {
    console.log(`Livro Ilustrado Noé finalizado com sucesso! (${(fs.statSync(outPdfPath).size / 1024 / 1024).toFixed(2)} MB)`);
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
