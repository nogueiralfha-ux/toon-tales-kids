const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');

const audioDir = path.resolve('EDITORIAL_LIBRARY/COMPACT_AUDIO_DAVI');
if (!fs.existsSync(audioDir)) fs.mkdirSync(audioDir, { recursive: true });

function getAudioDuration(filePath) {
  try {
    execFileSync(ffmpegStatic, ['-i', filePath], { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
    return 0;
  } catch (err) {
    const match = err.stderr && err.stderr.match(/Duration: (\d{2}):(\d{2}):(\d{2}\.\d{2})/);
    if (match) {
      return parseFloat(match[1]) * 3600 + parseFloat(match[2]) * 60 + parseFloat(match[3]);
    }
    return 0;
  }
}

async function synthesizeVoiceWithRetry(voiceName, text, outputFile, pitch = '+0Hz', rate = '+0%', maxRetries = 5) {
  if (fs.existsSync(outputFile) && fs.statSync(outputFile).size > 1500) {
    return;
  }
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    let tts = null;
    try {
      tts = new MsEdgeTTS();
      await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(text, { pitch, rate });
      await new Promise((resolve, reject) => {
        const ws = fs.createWriteStream(outputFile);
        audioStream.pipe(ws);
        ws.on('finish', () => (fs.existsSync(outputFile) && fs.statSync(outputFile).size > 1000 ? resolve() : reject(new Error('Too small'))));
        ws.on('error', reject);
        audioStream.on('error', reject);
      });
      return;
    } catch (err) {
      if (fs.existsSync(outputFile)) { try { fs.unlinkSync(outputFile); } catch (e) {} }
      await new Promise((r) => setTimeout(r, 1200 * attempt));
    } finally {
      if (tts) { try { tts.close(); } catch (e) {} }
    }
  }
  throw new Error(`Falha ao sintetizar: ${outputFile}`);
}

const lines = [
  // ATO 1: O Pequeno Pastor de Belém
  { id: 'c01_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Nas colinas verdejantes de Belém, o jovem Davi cuidava com amor das ovelhas de seu pai Jessé, tocando sua harpa de madeira e cantando salmos ao Criador.' },
  { id: 'c01_davi', voice: 'pt-BR-FranciscaNeural', pitch: '-8Hz', rate: '+1%', text: 'O Senhor é o meu pastor e nada me faltará! Como é maravilhoso louvar a Deus sob este céu dourado!' },

  // ATO 2: Samuel Unge Davi
  { id: 'c02_samuel', voice: 'pt-BR-AntonioNeural', pitch: '-10Hz', rate: '-5%', text: 'O homem vê a aparência exterior, mas o Senhor olha para o coração! Levante-se, jovem Davi, pois o Senhor o escolheu e o ungiu com o Seu Espírito!' },
  { id: 'c02_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'O profeta Samuel derramou o azeite perfumado sobre a cabeça de Davi, e desde aquele dia o Espírito do Senhor encheu sua vida de sabedoria e coragem.' },

  // ATO 3: Chegada ao Vale de Elá
  { id: 'c03_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Tempos depois, obedecendo prontamente ao seu pai, Davi levou pães quentinhos e queijos até o acampamento de Israel, no Vale de Elá.' },
  { id: 'c03_davi', voice: 'pt-BR-FranciscaNeural', pitch: '-8Hz', rate: '+1%', text: 'Bom dia, meus irmãos! Trouxe alimento fresco da casa de nosso pai! Mas por que todos os soldados parecem tão assustados?' },

  // ATO 4: O Desafio do Gigante Golias
  { id: 'c04_golias', voice: 'pt-BR-AntonioNeural', pitch: '-18Hz', rate: '-6%', text: 'Eu sou Golias, o campeão dos filisteus! Escolham um guerreiro para lutar comigo! Por que todo o exército de Saul treme diante da minha lança de bronze?' },
  { id: 'c04_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Com quase três metros de altura e coberto por uma armadura reluzente de bronze, Golias desafiava o povo de Deus manhã e tarde durante quarenta dias.' },

  // ATO 5: A Coragem de Davi Diante do Rei Saul
  { id: 'c05_davi', voice: 'pt-BR-FranciscaNeural', pitch: '-8Hz', rate: '+1%', text: 'Não desfaleça o coração de ninguém, ó Rei Saul! Teu servo irá enfrentar esse gigante! O mesmo Senhor que me livrou das garras do leão e do urso me livrará hoje!' },
  { id: 'c05_saul', voice: 'pt-BR-AntonioNeural', pitch: '-6Hz', rate: '-3%', text: 'Quanta fé existe em seu coração, pequeno pastor! Vá então, Davi, e que o Senhor Todo-Poderoso seja com você!' },

  // ATO 6: A Armadura Pesada Recusada
  { id: 'c06_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'O rei Saul tentou vestir Davi com seu capacete de bronze e sua pesada couraça real, mas a armadura era grande demais que mal deixava o menino caminhar.' },
  { id: 'c06_davi', voice: 'pt-BR-FranciscaNeural', pitch: '-8Hz', rate: '+1%', text: 'Não posso caminhar com esta armadura pesada, majestade. Minha proteção vem da fé no Deus vivo!' },

  // ATO 7: As Cinco Pedrinhas no Riacho
  { id: 'c07_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Ajoelhando-se junto às águas cristalinas do ribeiro, Davi escolheu cinco pedrinhas bem lisas, guardou-as em seu alforje de pastor e segurou sua funda.' },
  { id: 'c07_davi', voice: 'pt-BR-FranciscaNeural', pitch: '-8Hz', rate: '+0%', text: 'Senhor meu Deus, guia minhas mãos para que toda a terra saiba que Tu és o único Deus verdadeiro!' },

  // ATO 8: Em Nome do Senhor dos Exércitos
  { id: 'c08_golias', voice: 'pt-BR-AntonioNeural', pitch: '-18Hz', rate: '-6%', text: 'Como ousam enviar um menino com um cajado de madeira para me enfrentar?' },
  { id: 'c08_davi', voice: 'pt-BR-FranciscaNeural', pitch: '-7Hz', rate: '+1%', text: 'Você vem contra mim com espada, lança e escudo! Mas eu vou contra você em nome do Senhor dos Exércitos, o Deus de Israel! Pois do Senhor é a batalha!' },

  // ATO 9: A Funda da Fé
  { id: 'c09_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-3%', text: 'Sem hesitar um único segundo, Davi correu alegremente pela campina, colocou uma pedrinha lisa na funda de couro, girou-a no ar e a lançou com precisão!' },
  { id: 'c09_narrador_queda', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Guiada pela mão invisível de Deus, a pequena pedra atingiu o alvo certeiro e o gigante invencível tombou por terra diante de ambos os exércitos!' },

  // ATO 10: A Grande Vitória da Fé
  { id: 'c10_soldado', voice: 'pt-BR-AntonioNeural', pitch: '+2Hz', rate: '+1%', text: 'Viva o Deus de Israel! O Senhor deu vitória ao pequeno Davi! Toda a honra e toda a glória pertencem ao Altíssimo!' },
  { id: 'c10_davi', voice: 'pt-BR-FranciscaNeural', pitch: '-8Hz', rate: '+1%', text: 'Hoje todos viram que o Senhor não salva com espada nem com lança, mas pelo Seu imenso amor e poder!' },
  { id: 'c10_narrador_fim', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'E assim a história de Davi nos ensina para sempre: não importa o tamanho do gigante diante de você, o nosso Deus é infinitamente maior!' },
];

async function main() {
  console.log(`Sintetizando ${lines.length} falas para EP10: Davi e Golias...`);
  const metadata = [];
  for (let i = 0; i < lines.length; i++) {
    const item = lines[i];
    const outputFile = path.join(audioDir, `${item.id}.mp3`);
    await synthesizeVoiceWithRetry(item.voice, item.text, outputFile, item.pitch, item.rate);
    const dur = getAudioDuration(outputFile);
    console.log(`[${i + 1}/${lines.length}] ${item.id}: ${dur.toFixed(2)}s`);
    metadata.push({ ...item, file: outputFile, dur: parseFloat(dur.toFixed(2)) });
  }
  fs.writeFileSync(path.join(audioDir, 'audio_metadata_davi.json'), JSON.stringify(metadata, null, 2), 'utf8');
  console.log('Áudios de Davi e Golias concluídos!');
}

main().catch((e) => { console.error(e); process.exit(1); });
