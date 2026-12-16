const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const scenesDir = path.resolve('EDITORIAL_LIBRARY/MAR_VERMELHO_MASTER_SCENES');
const outPdfPath = path.resolve('Livro_Ilustrado_Mar_Vermelho_Completo.pdf');
const desktopPdfPath1 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Livro_Ilustrado_Mar_Vermelho_Completo.pdf';
const desktopPdfPath2 = 'C:\\Users\\lucia\\Desktop\\Livro_Ilustrado_Mar_Vermelho_Completo.pdf';

const doc = new PDFDocument({
  size: 'A4',
  margins: { top: 0, bottom: 0, left: 0, right: 0 },
  autoFirstPage: false
});

const writeStream = fs.createWriteStream(outPdfPath);
doc.pipe(writeStream);

const PAGE_W = 595.28;
const PAGE_H = 841.89;

// Oceanic Miracle Palette
const OCEAN_DEEP = '#0369A1';
const OCEAN_NAVY = '#0C4A6E';
const TURQUOISE = '#0284C7';
const OCEAN_LIGHT = '#E0F2FE';
const DARK_SLATE = '#0F172A';
const GOLD = '#D97706';
const GOLD_DARK = '#B45309';
const GOLD_LIGHT = '#FEF3C7';
const CARD_BG = '#F0F9FF';
const CARD_BORDER = '#BAE6FD';
const TEXT_MUTED = '#475569';

function addPageHeader(doc, title, badgeText, pageNum) {
  if (badgeText) {
    doc.roundedRect(36, 24, 130, 22, 11)
       .fillAndStroke(OCEAN_LIGHT, TURQUOISE);
    doc.fillColor(OCEAN_NAVY)
       .font('Helvetica-Bold')
       .fontSize(9)
       .text(badgeText, 36, 30, { width: 130, align: 'center', lineBreak: false });
  }

  doc.fillColor(OCEAN_NAVY)
     .font('Helvetica-Bold')
     .fontSize(13)
     .text(title, 175, 27, { width: PAGE_W - 175 - 55, lineBreak: false });

  doc.roundedRect(PAGE_W - 36 - 40, 24, 40, 22, 11)
     .fillAndStroke(GOLD_LIGHT, GOLD);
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
  } else {
    doc.roundedRect(imgX, imgY, imgW, imgH, 8)
       .fillAndStroke('#E2E8F0', '#94A3B8');
    doc.fillColor('#64748B')
       .font('Helvetica-Bold')
       .fontSize(14)
       .text(title, imgX, imgY + 120, { width: imgW, align: 'center' });
  }

  let textY = imgY + imgH + 16;
  for (const p of narrativeParagraphs) {
    doc.fillColor(DARK_SLATE)
       .font('Helvetica')
       .fontSize(10.5)
       .text(p, 42, textY, { width: PAGE_W - 84, align: 'justify', lineGap: 3.5 });
    textY += doc.heightOfString(p, { width: PAGE_W - 84, lineGap: 3.5 }) + 8;
  }

  // Card "Dica de Luz"
  const cardY = PAGE_H - 105;
  doc.roundedRect(38, cardY, PAGE_W - 76, 68, 8)
     .fillAndStroke(CARD_BG, CARD_BORDER);

  doc.fillColor(OCEAN_NAVY)
     .font('Helvetica-Bold')
     .fontSize(10)
     .text('💡 Dica de Luz:', 50, cardY + 10);

  doc.fillColor(DARK_SLATE)
     .font('Helvetica-Oblique')
     .fontSize(9.5)
     .text(moralHighlight, 50, cardY + 26, { width: PAGE_W - 100, lineGap: 2.5 });

  doc.fillColor(TEXT_MUTED)
     .font('Helvetica')
     .fontSize(8)
     .text('Toon Tales Kids • Temporada 2 • Episódio 3 (Episódio 8 Geral): Abertura do Mar Vermelho', 36, PAGE_H - 24, { width: PAGE_W - 72, align: 'center' });
}

// ==================== PÁGINA 1: CAPA EDITORIAL ====================
doc.addPage();

// Fundo gradiente oceânico profundo
doc.rect(0, 0, PAGE_W, PAGE_H).fill(OCEAN_NAVY);

// Moldura decorativa dourada
doc.rect(20, 20, PAGE_W - 40, PAGE_H - 40)
   .strokeColor(GOLD)
   .lineWidth(2)
   .stroke();

// Selo superior
doc.roundedRect((PAGE_W - 240) / 2, 45, 240, 30, 15)
   .fillAndStroke(GOLD_LIGHT, GOLD);
doc.fillColor(GOLD_DARK)
   .font('Helvetica-Bold')
   .fontSize(11)
   .text('TOON TALES KIDS • SÉRIE BÍBLICA 3D', (PAGE_W - 240) / 2, 54, { width: 240, align: 'center' });

// Título Principal
doc.fillColor('#FFFFFF')
   .font('Helvetica-Bold')
   .fontSize(28)
   .text('ABERTURA DO MAR VERMELHO', 0, 95, { width: PAGE_W, align: 'center' });

doc.fillColor(GOLD_LIGHT)
   .font('Helvetica-Bold')
   .fontSize(16)
   .text('O Grande Milagre da Travessia a Pé Enxuto', 0, 134, { width: PAGE_W, align: 'center' });

// Imagem de Destaque da Capa (Cena das Muralhas de Água)
const coverImg = path.join(scenesDir, '07_abertura_mar_muralhas_agua.jpg');
const cImgW = 460;
const cImgH = 258;
const cImgX = (PAGE_W - cImgW) / 2;
const cImgY = 175;

if (fs.existsSync(coverImg)) {
  doc.save();
  doc.roundedRect(cImgX, cImgY, cImgW, cImgH, 12).clip();
  doc.image(coverImg, cImgX, cImgY, { width: cImgW, height: cImgH });
  doc.restore();

  doc.roundedRect(cImgX, cImgY, cImgW, cImgH, 12)
     .strokeColor(GOLD)
     .lineWidth(2.5)
     .stroke();
}

// Bloco de Informações Editoriais
const infoY = 460;
doc.roundedRect(45, infoY, PAGE_W - 90, 195, 12)
   .fillAndStroke('#0284C7', '#38BDF8');

doc.fillColor('#FFFFFF')
   .font('Helvetica-Bold')
   .fontSize(13)
   .text('O Mar Diante de Nós, o Senhor Pelejará por Nós!', 55, infoY + 16, { width: PAGE_W - 110, align: 'center' });

doc.fillColor('#E0F2FE')
   .font('Helvetica')
   .fontSize(10)
   .text(
     'Encurralados entre montanhas escarpadas, as impetuosas águas do Mar Vermelho e as carruagens velozes do exército de Faraó, os filhos de Israel aprenderam a maior lição de fé da história. Quando parece não haver saída, Deus abre um caminho seco no meio do mar! Acompanhe Moisés erguendo o cajado, a Coluna de Fogo protegendo a multidão e a celebração gloriosa de Miriã com o cântico da vitória.',
     60, infoY + 42, { width: PAGE_W - 120, align: 'center', lineGap: 3.5 }
   );

// Badges
const badgeY = infoY + 140;
const badges = ['🌊 10 Capítulos Canônicos', '⚡ 10 Cenas 3D Disney/Pixar', '📜 Baseado em Êxodo 13-15'];
const bW = 150;
const bGap = 8;
const totalBW = badges.length * bW + (badges.length - 1) * bGap;
let startBX = (PAGE_W - totalBW) / 2;

badges.forEach(b => {
  doc.roundedRect(startBX, badgeY, bW, 28, 6)
     .fillAndStroke(GOLD_LIGHT, GOLD);
  doc.fillColor(GOLD_DARK)
     .font('Helvetica-Bold')
     .fontSize(8.5)
     .text(b, startBX, badgeY + 8, { width: bW, align: 'center' });
  startBX += bW + bGap;
});

// Rodapé Capa
doc.fillColor('#BAE6FD')
   .font('Helvetica')
   .fontSize(9)
   .text('Temporada 2 • Grandes Aventuras • Edição Especial de Colecionador', 0, PAGE_H - 50, { width: PAGE_W, align: 'center' });

// ==================== AS 10 PÁGINAS DE HISTÓRIA ====================

// ATO 1
addStoryPage(
  doc,
  '01_saida_egito_coluna_nuvem.jpg',
  '1. A Saída Triunfal do Egito',
  'ATO I • A LIBERDADE',
  [
    'Depois de séculos de trabalho duro, o povo de Israel marchou livre para fora das fronteiras do Egito com cânticos alegres nos lábios, rebanhos e famílias unidas.',
    'O Senhor não os deixou desamparados no deserto: de dia, uma imensa e luminosa Coluna de Nuvem descia do céu como um teto protetor que refrescava a caminhada e mostrava com clareza o caminho a seguir.'
  ],
  'Quando começamos uma nova caminhada com Deus, Ele próprio vai à nossa frente nos guiando e protegendo a cada passo.',
  2
);

// ATO 2
addStoryPage(
  doc,
  '02_acampamento_beira_mar.jpg',
  '2. O Acampamento à Beira das Águas',
  'ATO II • O MAR VERMELHO',
  [
    'Guiados pela nuvem celestial, os israelitas chegaram a Pi-Hairote e armaram suas tendas bem em frente às águas azuis e profundas do Mar Vermelho.',
    'Ali, entre a areia dourada e o som calmo das ondas ao entardecer, as famílias descansaram sob as estrelas, sem imaginar a grande prova de fé que o amanhecer traria para os seus corações.'
  ],
  'Muitas vezes Deus nos conduz a lugares de quietude antes de manifestar o Seu maior poder em nossas vidas.',
  3
);

// ATO 3
addStoryPage(
  doc,
  '03_carruagens_farao_aproximando.jpg',
  '3. O Som das Carruagens de Faraó',
  'ATO III • A PERSEGUIÇÃO',
  [
    'No palácio, o coração de Faraó endureceu novamente. Furioso por ter libertado seus servos, ele mandou atrelar sua biga de ouro e convocou seiscentas carruagens escolhidas com os melhores guerreiros.',
    'O chão do deserto começou a tremer sob o trote impetuoso dos cavalos. Uma enorme nuvem de poeira se ergueu nos desfiladeiros montanhosos enquanto o exército se aproximava a toda velocidade.'
  ],
  'Os desafios e medos podem parecer grandes e rápidos, mas o socorro do Senhor é sempre mais alto e poderoso.',
  4
);

// ATO 4
addStoryPage(
  doc,
  '04_povo_clamor_moises_fe.jpg',
  '4. O Clamor do Povo e a Fé de Moisés',
  'ATO IV • A PROVA DE FÉ',
  [
    'Ao olharem para trás e verem as lanças brilhando e os cavalos egípcios, os hebreus se encheram de pavor e clamaram a Moisés: "O que faremos? O mar está diante de nós e o exército atrás!".',
    'Mas Moisés, de pé sobre uma rocha, ergueu a voz com serenidade celestial: "Não temais! Fiquem firmes e vejam o grande livramento do Senhor! O Senhor pelejará por vocês, e vocês se calarão!".'
  ],
  'A calma da fé é a arma mais poderosa contra o desespero. Deus luta as batalhas de quem confia Nele em silêncio.',
  5
);

// ATO 5
addStoryPage(
  doc,
  '05_coluna_fogo_protecao.jpg',
  '5. A Coluna de Fogo Celestial',
  'ATO V • O ESCUDO DE LUZ',
  [
    'Nesse momento, um milagre extraordinário aconteceu: o anjo de Deus e a coluna de nuvem se deslocaram do meio do acampamento e se posicionaram estrategicamente atrás do povo de Israel.',
    'Durante toda a noite, a nuvem transformou-se em uma coluna de fogo resplandecente que iluminava acolhedoramente os israelitas, enquanto mantinha o exército de Faraó na mais densa e confusa escuridão.'
  ],
  'Deus é um escudo ao nosso redor. O que para os problemas é confusão, para os Seus filhos é luz, calor e proteção.',
  6
);

// ATO 6
addStoryPage(
  doc,
  '06_moises_estende_cajado.jpg',
  '6. A Ordem Divina: "Marchem!"',
  'ATO VI • A ORDEM SANTA',
  [
    'O Senhor falou a Moisés: "Por que você clama a mim? Diga aos filhos de Israel que marchem! Levante o seu cajado, estenda a mão sobre o mar e divida as águas!".',
    'Moisés caminhou destemidamente até a beira das águas impetuosas. Sob a brisa forte da noite, ele ergueu o cajado de madeira sobre o oceano, confiando na palavra do Criador dos Céus e da Terra.'
  ],
  'A oração nos conecta ao Pai, mas a obediência dá o passo de fé. Quando Deus diz "Marchem", o impossível acontece!',
  7
);

// ATO 7
addStoryPage(
  doc,
  '07_abertura_mar_muralhas_agua.jpg',
  '7. As Águas se Abrem em Muralhas',
  'ATO VII • O MILAGRE',
  [
    'Durante toda a noite, o Senhor enviou um forte vento oriental que soprou sobre o oceano. De repente, as águas profundas começaram a se afastar milagrosamente para a direita e para a esquerda!',
    'Duas monumentais muralhas de água cristalina e transparente se ergueram como paredes gigantescas, e o leito do mar secou completamente, formando uma grande estrada de terra firme no meio do oceano!'
  ],
  'Não há abismo ou mar que Deus não possa abrir para que Seus filhos passem em segurança. Para Ele, tudo é possível!',
  8
);

// ATO 8
addStoryPage(
  doc,
  '08_travessia_pe_enxuto.jpg',
  '8. A Travessia a Pé Enxuto',
  'ATO VIII • A TRAVESSIA',
  [
    'Milhares de famílias israelitas desceram com seus filhos, idosos e animais pelo caminho seco. As crianças olhavam com encantamento para as paredes de água onde peixinhos coloridos e tartarugas nadavam como num aquário divino.',
    'Ninguém tropeçou e nenhuma areia estava molhada: o chão estava firme e macio sob seus pés. Todos atravessaram em perfeita paz e segurança, maravilhados com a bondade do Senhor.'
  ],
  'Quando caminhamos pelo caminho que Deus abre, até os lugares mais profundos se tornam seguros e cheios de beleza.',
  9
);

// ATO 9
addStoryPage(
  doc,
  '09_fechamento_aguas_vitoria.jpg',
  '9. O Mar se Fecha e Traz a Salvação',
  'ATO IX • A VITÓRIA',
  [
    'Quando o último israelita pisou na outra margem, o exército egípcio entrou no mar seco em perseguição. Mas o Senhor olhou para os carros e fez com que suas rodas travassem e quebrassem.',
    'Deus ordenou a Moisés: "Estenda a mão sobre o mar". Moisés estendeu o cajado, e com um estrondo majestoso as muralhas de água voltaram ao seu leito normal, libertando o povo de Israel para sempre de todo opressor!'
  ],
  'A libertação de Deus é completa e definitiva. Aquilo que nos ameaça não pode resistir à soberania do Todo-Poderoso.',
  10
);

// ATO 10
addStoryPage(
  doc,
  '10_cantico_miria_celebracao.jpg',
  '10. O Cântico da Vitória de Miriã',
  'ATO X • O LOUVOR',
  [
    'Na praia ensolarada da nova margem, a alegria explodiu em uma grande festa de adoração! Moisés e os filhos de Israel cantaram: "O Senhor é a minha força e o meu cântico; Ele se tornou a minha salvação!".',
    'A profetisa Miriã pegou um tamborim com fitas coloridas e liderou todas as mulheres em danças de júbilo e gratidão. O mar agora estava calmo e reluzente, espelhando a paz e a liberdade que só Deus pode dar.'
  ],
  'Depois de cada milagre e vitória, nosso coração deve transbordar em louvor e gratidão a Deus por Sua infinita bondade.',
  11
);

// ==================== PÁGINA 12: CONCLUSÃO & ORAÇÃO ====================
doc.addPage();
addPageHeader(doc, 'Conclusão & Oração em Família', 'ENCERRAMENTO', 12);

// Card Resumo
doc.roundedRect(36, 64, PAGE_W - 72, 160, 10)
   .fillAndStroke(OCEAN_LIGHT, TURQUOISE);

doc.fillColor(OCEAN_NAVY)
   .font('Helvetica-Bold')
   .fontSize(14)
   .text('O Que Aprendemos na Travessia do Mar Vermelho?', 48, 78, { width: PAGE_W - 96, align: 'center' });

doc.fillColor(DARK_SLATE)
   .font('Helvetica')
   .fontSize(10)
   .text(
     'O maior milagre do Antigo Testamento nos ensina lições eternas para os momentos em que nos sentimos encurralados:\n\n' +
     '1. Não Temais, Fiquem Firmes: O medo nos paralisa, mas a fé nos convida a confiar no poder de Deus mesmo diante do impossível.\n' +
     '2. A Marcha da Obediência: Deus espera o nosso passo de fé para abrir o mar. Não espere as águas abrirem para obedecer: marchem!\n' +
     '3. Louvor pela Salvação: A gratidão de Moisés e Miriã nos lembra de sempre celebrar e cantar ao Senhor por cada livramento.',
     52, 102, { width: PAGE_W - 104, lineGap: 3.5 }
   );

// Card Versículos
doc.roundedRect(36, 238, PAGE_W - 72, 110, 10)
   .fillAndStroke(GOLD_LIGHT, GOLD);

doc.fillColor(GOLD_DARK)
   .font('Helvetica-Bold')
   .fontSize(12)
   .text('📜 Versículos para Memorizar em Família', 48, 250, { width: PAGE_W - 96, align: 'center' });

doc.fillColor(DARK_SLATE)
   .font('Helvetica-Oblique')
   .fontSize(9.5)
   .text(
     '"Moisés respondeu ao povo: Não temais; ficai firmes e vede o livramento que o Senhor hoje vos dará... O Senhor pelejará por vós, e vós vos calareis." — Êxodo 14:13-14\n\n' +
     '"Pela fé os israelitas passaram o Mar Vermelho como por terra seca." — Hebreus 11:29',
     52, 274, { width: PAGE_W - 104, align: 'center', lineGap: 3.5 }
   );

// Card Oração
doc.roundedRect(36, 362, PAGE_W - 72, 175, 10)
   .fillAndStroke(CARD_BG, CARD_BORDER);

doc.fillColor(OCEAN_NAVY)
   .font('Helvetica-Bold')
   .fontSize(13)
   .text('🙏 Momento de Oração com as Crianças', 48, 376, { width: PAGE_W - 96, align: 'center' });

doc.fillColor(DARK_SLATE)
   .font('Helvetica')
   .fontSize(10)
   .text(
     '"Senhor Deus Todo-Poderoso,\n\n' +
     'Obrigado porque o Senhor é o Deus que abre caminhos no meio do mar e transforma a terra molhada em chão seco e seguro para os Seus filhos passarem.\n\n' +
     'Quando tivermos medo ou estivermos diante de problemas difíceis na escola ou na vida, lembra-nos de que o Senhor peleja por nós. Dá-nos a coragem de Moisés para marchar com fé e a alegria de Miriã para louvar o Teu santo nome com todo o nosso coração.\n\n' +
     'Guarda a nossa família sob a Tua coluna de luz hoje e sempre. Em nome de Jesus,\n' +
     'Amém!"',
     52, 400, { width: PAGE_W - 104, align: 'center', lineGap: 3.5 }
   );

// Certificado Editorial
doc.roundedRect(36, 552, PAGE_W - 72, 160, 10)
   .fillAndStroke('#F8FAFC', '#CBD5E1');

doc.fillColor(OCEAN_NAVY)
   .font('Helvetica-Bold')
   .fontSize(12)
   .text('Toon Tales Kids • Coleção Grandes Histórias da Bíblia 3D', 48, 568, { width: PAGE_W - 96, align: 'center' });

doc.fillColor(TEXT_MUTED)
   .font('Helvetica')
   .fontSize(9)
   .text(
     'Produzido com os mais elevados padrões editoriais, narrativos e pedagógicos para enriquecer o momento devocional de famílias no Brasil e no mundo. Cada cena foi desenvolvida em animação tridimensional de última geração, combinando rigor bíblico com encanto visual inesquecível.',
     52, 592, { width: PAGE_W - 104, align: 'center', lineGap: 3.5 }
   );

doc.fillColor(GOLD_DARK)
   .font('Helvetica-Bold')
   .fontSize(9.5)
   .text('✨ Próximo Episódio: Temporada 2 • Episódio 4 (Ep 9 Geral) — A Queda das Muralhas de Jericó ✨', 48, 672, { width: PAGE_W - 96, align: 'center' });

doc.end();

writeStream.on('finish', () => {
  const sizeMb = (fs.statSync(outPdfPath).size / (1024 * 1024)).toFixed(2);
  console.log(`Livro Ilustrado Mar Vermelho finalizado com sucesso! (${sizeMb} MB)`);

  try {
    fs.copyFileSync(outPdfPath, desktopPdfPath1);
    console.log(`[COPIADO DESKTOP 1]: ${desktopPdfPath1}`);
  } catch(e) { console.error('Erro Desktop 1:', e.message); }

  try {
    fs.copyFileSync(outPdfPath, desktopPdfPath2);
    console.log(`[COPIADO DESKTOP 2]: ${desktopPdfPath2}`);
  } catch(e) { console.error('Erro Desktop 2:', e.message); }
});
