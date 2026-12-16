const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const scenesDir = path.resolve('EDITORIAL_LIBRARY/MOISES_MASTER_SCENES');
const outPdfPath = path.resolve('Livro_Ilustrado_Moises_Completo.pdf');
const desktopPdfPath1 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Livro_Ilustrado_Moises_Completo.pdf';
const desktopPdfPath2 = 'C:\\Users\\lucia\\Desktop\\Livro_Ilustrado_Moises_Completo.pdf';

const doc = new PDFDocument({
  size: 'A4',
  margins: { top: 0, bottom: 0, left: 0, right: 0 },
  autoFirstPage: false
});

const writeStream = fs.createWriteStream(outPdfPath);
doc.pipe(writeStream);

const PAGE_W = 595.28;
const PAGE_H = 841.89;

// Egyptian Nile Palette
const NILE_DEEP = '#0C4A6E';
const NILE_BLUE = '#0284C7';
const NILE_LIGHT = '#E0F2FE';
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
       .fillAndStroke(NILE_LIGHT, NILE_BLUE);
    doc.fillColor(NILE_DEEP)
       .font('Helvetica-Bold')
       .fontSize(9)
       .text(badgeText, 36, 30, { width: 130, align: 'center', lineBreak: false });
  }

  doc.fillColor(NILE_DEEP)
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

  doc.fillColor(NILE_DEEP)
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
     .text('Toon Tales Kids • Temporada 2 • Episódio 2 (Episódio 7 Geral): Moisés — O Menino do Nilo', 36, PAGE_H - 24, { width: PAGE_W - 72, align: 'center' });
}

// ==================== PÁGINA 1: CAPA EDITORIAL ====================
doc.addPage();

// Fundo gradiente editorial
doc.rect(0, 0, PAGE_W, PAGE_H).fill(NILE_DEEP);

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
   .fontSize(32)
   .text('MOISÉS', 0, 95, { width: PAGE_W, align: 'center' });

doc.fillColor(GOLD_LIGHT)
   .font('Helvetica-Bold')
   .fontSize(16)
   .text('O Menino do Nilo: Salvo das Águas para Libertar', 0, 136, { width: PAGE_W, align: 'center' });

// Imagem de Destaque da Capa (Cena do Cestinho no Nilo)
const coverImg = path.join(scenesDir, '03_cestinho_nilo_miria.jpg');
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
   .fillAndStroke('#0369A1', '#38BDF8');

doc.fillColor('#FFFFFF')
   .font('Helvetica-Bold')
   .fontSize(13)
   .text('A Maior Jornada de Proteção e Fé de Todos os Tempos', 55, infoY + 16, { width: PAGE_W - 110, align: 'center' });

doc.fillColor('#E0F2FE')
   .font('Helvetica')
   .fontSize(10)
   .text(
     'Nas margens místicas do Rio Nilo, um frágil cestinho de papiro carregava o destino de todo um povo. Conheça a história do pequeno bebê Moisés, protegido pelo amor de sua mãe Joquebede, pela vigilância corajosa de sua irmã Miriã e acolhido no palácio da filha de Faraó. Descubra como Deus preparou um simples pastor no deserto para se tornar o grande libertador guiado pelo fogo da Sarça Ardente.',
     60, infoY + 42, { width: PAGE_W - 120, align: 'center', lineGap: 3.5 }
   );

// Badges de Conteúdo
const badgeY = infoY + 140;
const badges = ['🌊 10 Capítulos Canônicos', '👑 10 Cenas 3D Disney/Pixar', '📜 Baseado em Êxodo 1-4'];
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
  '01_nascimento_secreto_bebe.jpg',
  '1. Um Bebê Formoso e Especial',
  'ATO I • CANAÃ & EGITO',
  [
    'Em um tempo de imensos desafios no Egito, onde os israelitas trabalhavam arduamente, uma humilde e terna mãe chamada Joquebede deu à luz um menino excepcionalmente lindo e formoso.',
    'Ao olhar para o rostinho do pequeno, o coração de Joquebede se encheu de uma paz celestial. Com a ajuda da sua filha Miriã, de sete anos, ela cuidou do bebê em segredo dentro de sua casa de adobe, confiando que o Deus Todo-Poderoso guardaria a vida daquela criança tão preciosa.'
  ],
  'Mesmo nos dias difíceis, Deus sempre envia raios de luz e esperança para as famílias que confiam Nele com todo o coração.',
  2
);

// ATO 2
addStoryPage(
  doc,
  '02_joquebede_cesto_papiro.jpg',
  '2. O Berço Trançado com Fé e Amor',
  'ATO II • O PREPARO',
  [
    'Quando o bebê completou três meses, não era mais possível escondê-lo em casa. Movida por uma fé inabalável, Joquebede pegou juncos de papiro que cresciam perto da água e começou a trançar um cestinho muito especial.',
    'Miriã ajudava com entusiasmo enquanto a mãe aplicava betume e piche com todo cuidado para que nenhuma gota de água entrasse. O interior foi forrado com tecidos macios e limpos, transformando o simples cesto em uma embarcação de carinho e oração.'
  ],
  'A verdadeira fé nos move a fazer o nosso melhor com dedicação, colocando nas mãos do Senhor tudo aquilo que não podemos controlar.',
  3
);

// ATO 3
addStoryPage(
  doc,
  '03_cestinho_nilo_miria.jpg',
  '3. Navegando pelas Águas do Nilo',
  'ATO III • AS ÁGUAS',
  [
    'Com o coração cheio de saudade e esperança, Joquebede colocou o cestinho suavemente entre os altos juncos verdes e flores de lótus flutuantes no majestoso Rio Nilo. Ela orou pedindo que os anjos do Céu guiassem o barquinho.',
    'Miriã, cheia de coragem e amor fraterno, ficou de vigília à distância, escondida entre os papiros da margem. Seus olhinhos atentos acompanhavam cada movimento das águas mansas, sem jamais perder o irmãozinho de vista.'
  ],
  'O amor entre irmãos é um escudo de proteção. Cuidar de quem amamos com vigilância e carinho alegra o coração de Deus.',
  4
);

// ATO 4
addStoryPage(
  doc,
  '04_princesa_encontra_bebe.jpg',
  '4. A Compaixão da Princesa Real',
  'ATO IV • O RESGATE',
  [
    'Pouco tempo depois, a nobre filha do Faraó desceu ao rio com suas aias para se refrescar. De repente, a princesa avistou o cesto de papiro balançando suavemente entre os juncos e pediu que suas servas o trouxessem.',
    'Ao abrir a tampa, a princesa viu o pequeno bebê chorando com os bracinhos abertos. O coração da princesa foi tomado por uma doce e profunda compaixão: ela sabia que aquele era um lindo menino hebreu e decidiu que o protegeria como seu próprio filho.'
  ],
  'Deus é especialista em transformar momentos de perigo em milagres de salvação, usando até pessoas improváveis para cuidar de nós.',
  5
);

// ATO 5
addStoryPage(
  doc,
  '05_miria_princesa_joquebede.jpg',
  '5. A Sabedoria da Pequena Miriã',
  'ATO V • O REENCONTRO',
  [
    'Com grande coragem e inteligência, Miriã se aproximou da princesa com respeito e perguntou: "A senhora gostaria que eu chamasse uma mulher hebreia carinhosa para amamentar e cuidar do bebê?". A princesa respondeu prontamente: "Sim, vá depressa!".',
    'Miriã correu como o vento e trouxe sua própria mãe! A princesa entregou o bebê nos braços de Joquebede e ainda prometeu recompensá-la para cuidar dele. Que alegria indescritível: a mãe pôde levar seu filho de volta para casa em total segurança!'
  ],
  'A sabedoria e a coragem não dependem do tamanho ou da idade: Deus capacita as crianças para realizarem coisas grandiosas.',
  6
);

// ATO 6
addStoryPage(
  doc,
  '06_moises_palacio_egito.jpg',
  '6. Sabedoria e Dignidade no Palácio',
  'ATO VI • O CRESCIMENTO',
  [
    'O menino cresceu saudável e foi levado de volta ao palácio real, onde a princesa o adotou oficialmente e lhe deu o nome de Moisés, dizendo: "Porque das águas eu o tirei".',
    'Nos grandes pátios do palácio, Moisés foi educado em toda a ciência, história e sabedoria do Egito antigo. Mas mesmo cercado de riquezas e colunas douradas, ele guardava em sua alma o amor por suas raízes e a fé no Deus de seus antepassados.'
  ],
  'O conhecimento e o estudo são bênçãos maravilhosas, mas a humildade e a fidelidade a Deus são os maiores tesouros do coração.',
  7
);

// ATO 7
addStoryPage(
  doc,
  '07_moises_partida_midia.jpg',
  '7. A Partida para o Deserto de Midiã',
  'ATO VII • A JORNADA',
  [
    'Ao se tornar um jovem forte, Moisés saiu para ver seus irmãos hebreus e viu a pesada carga que suportavam. Movido pelo desejo ardente de justiça, ele defendeu um companheiro, mas precisou partir para longe do Egito.',
    'Ele atravessou vastas dunas de areia sob o céu púrpura e estrelado até chegar às terras serenas de Midiã. Ali, descansando junto a um poço d\'água, Moisés aprendeu a entregar completamente o controle de sua vida nas mãos do Criador.'
  ],
  'Quando os caminhos parecem incertos ou solitários, Deus está apenas preparando um novo e maravilhoso capítulo na nossa história.',
  8
);

// ATO 8
addStoryPage(
  doc,
  '08_moises_pastor_deserto.jpg',
  '8. O Pastor Manso e Vigilante',
  'ATO VIII • O DESERTO',
  [
    'Em Midiã, Moisés foi acolhido pela família de Jetro e casou-se com Zípora. Durante muitos anos, ele trabalhou como pastor, cuidando pacientemente das ovelhas sob o sol e as estrelas do deserto.',
    'A rotina simples de conduzir as ovelhas até pastos verdejantes e proteger os cordeirinhos indefesos transformou Moisés no homem mais manso e paciente da terra, preparando seu coração para guiar um povo inteiro com bondade e amor.'
  ],
  'Deus não tem pressa: Ele molda nosso caráter nas pequenas tarefas do dia a dia antes de nos confiar grandes responsabilidades.',
  9
);

// ATO 9
addStoryPage(
  doc,
  '09_sarca_ardente_sagrada.jpg',
  '9. O Milagre da Sarça Ardente',
  'ATO IX • O ENCONTRO SANTO',
  [
    'Certo dia, ao conduzir o rebanho para além do deserto, perto do Monte Horebe, Moisés viu uma cena extraordinária: um arbusto estava envolto em chamas vivas de fogo dourado, mas as folhas continuavam verdes e intactas!',
    'Ao se aproximar maravilhado, a voz de Deus o chamou do meio do fogo: "Moisés! Moisés! Tire as sandálias dos pés, pois o lugar onde você está é terra santa!". Com reverência e tremor, Moisés cobriu o rosto diante da glória do Altíssimo.'
  ],
  'A santidade de Deus enche o coração de paz e reverência. Estar na presença do Senhor transforma completamente a nossa vida.',
  10
);

// ATO 10
addStoryPage(
  doc,
  '10_chamado_cajado_missao.jpg',
  '10. O Cajado da Fé e a Grande Missão',
  'ATO X • A MISSÃO',
  [
    'O Senhor declarou a Moisés: "Eu vi a dor do meu povo e desci para livrá-los. Eu envio você a Faraó para guiar os filhos de Israel rumo à Terra Prometida!". E Deus transformou o simples cajado de pastor de Moisés em um símbolo de autoridade divina.',
    'Com o cajado erguido nas mãos e o coração repleto de coragem e fé, Moisés se despediu do deserto e partiu de volta ao Egito. O pequeno bebê que um dia flutuou no rio agora caminhava como o grande líder da libertação!'
  ],
  'Com Deus ao nosso lado, nada é impossível. O que em nossas mãos é apenas um galho simples, nas mãos do Senhor se torna um instrumento de milagres.',
  11
);

// ==================== PÁGINA 12: CONCLUSÃO & ORAÇÃO ====================
doc.addPage();
addPageHeader(doc, 'Conclusão & Oração em Família', 'ENCERRAMENTO', 12);

// Card de Resumo Teológico
doc.roundedRect(36, 64, PAGE_W - 72, 160, 10)
   .fillAndStroke(NILE_LIGHT, NILE_BLUE);

doc.fillColor(NILE_DEEP)
   .font('Helvetica-Bold')
   .fontSize(14)
   .text('O Que Aprendemos com a Vida de Moisés?', 48, 78, { width: PAGE_W - 96, align: 'center' });

doc.fillColor(DARK_SLATE)
   .font('Helvetica')
   .fontSize(10)
   .text(
     'A infância e o chamado de Moisés nos revelam que a providência de Deus nunca falha. Das águas calmas do Nilo até as chamas vivas da Sarça Ardente, aprendemos três grandes lições para guardar no coração:\n\n' +
     '1. A Proteção Invisível de Deus: Mesmo quando não vemos, a mão do Senhor guia cada detalhe da nossa vida com amor materno e providencial.\n' +
     '2. A Coragem da Família: Joquebede confiou e Miriã vigiou. Quando a família se une em fé, os milagres acontecem.\n' +
     '3. A Humildade que Transforma: Deus escolheu um homem humilde e manso para falar com reis e abrir mares.',
     52, 102, { width: PAGE_W - 104, lineGap: 3.5 }
   );

// Card de Versículos Chave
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
     '"Disse Deus a Moisés: O lugar em que você está é terra santa... Eu vi a aflição do meu povo e desci para livrá-lo; vá, pois, eu o envio." — Êxodo 3:5-10\n\n' +
     '"Pela fé Moisés, recém-nascido, foi escondido durante três meses por seus pais, porque viram que era uma criança formosa." — Hebreus 11:23',
     52, 274, { width: PAGE_W - 104, align: 'center', lineGap: 3.5 }
   );

// Card de Oração em Família
doc.roundedRect(36, 362, PAGE_W - 72, 175, 10)
   .fillAndStroke(CARD_BG, CARD_BORDER);

doc.fillColor(NILE_DEEP)
   .font('Helvetica-Bold')
   .fontSize(13)
   .text('🙏 Momento de Oração com as Crianças', 48, 376, { width: PAGE_W - 96, align: 'center' });

doc.fillColor(DARK_SLATE)
   .font('Helvetica')
   .fontSize(10)
   .text(
     '"Querido Deus e Pai Celeste,\n\n' +
     'Obrigado pela linda história de Moisés, que nos ensina que o Senhor sempre cuida de nós, mesmo quando somos pequenos e indefesos como um bebê no cestinho.\n\n' +
     'Dá-nos a fé corajosa de Joquebede, a esperteza amorosa de Miriã e o coração manso e obediente de Moisés. Que o nosso coração seja como terra santa, pronto para ouvir a Tua voz e fazer a Tua vontade com alegria.\n\n' +
     'Abençoa o nosso lar, a nossa família e cada passo que dermos hoje e sempre. Em nome de Jesus,\n' +
     'Amém!"',
     52, 400, { width: PAGE_W - 104, align: 'center', lineGap: 3.5 }
   );

// Certificado Editorial
doc.roundedRect(36, 552, PAGE_W - 72, 160, 10)
   .fillAndStroke('#F8FAFC', '#CBD5E1');

doc.fillColor(NILE_DEEP)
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
   .text('✨ Próximo Episódio: Temporada 2 • Episódio 3 (Ep 8 Geral) — Abertura do Mar Vermelho ✨', 48, 672, { width: PAGE_W - 96, align: 'center' });

doc.end();

writeStream.on('finish', () => {
  const sizeMb = (fs.statSync(outPdfPath).size / (1024 * 1024)).toFixed(2);
  console.log(`Livro Ilustrado Moises finalizado com sucesso! (${sizeMb} MB)`);

  try {
    fs.copyFileSync(outPdfPath, desktopPdfPath1);
    console.log(`[COPIADO DESKTOP 1]: ${desktopPdfPath1}`);
  } catch(e) { console.error('Erro Desktop 1:', e.message); }

  try {
    fs.copyFileSync(outPdfPath, desktopPdfPath2);
    console.log(`[COPIADO DESKTOP 2]: ${desktopPdfPath2}`);
  } catch(e) { console.error('Erro Desktop 2:', e.message); }
});
