const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');

const audioDir = path.resolve('EDITORIAL_LIBRARY/COMPACT_AUDIO_JERICO');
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
  // ATO 1: O Chamado de Josué
  { id: 'c01_deus', voice: 'pt-BR-AntonioNeural', pitch: '-14Hz', rate: '-5%', text: 'Josué, meu servo fiel! Seja forte e muito corajoso! Não tenha medo, porque o Senhor, o seu Deus, estará com você por onde quer que você andar!' },
  { id: 'c01_josue', voice: 'pt-BR-AntonioNeural', pitch: '+2Hz', rate: '-2%', text: 'Eis-me aqui, Senhor! Confiarei na Tua palavra e guiarei o Teu povo com fé rumo à terra que prometeste a nossos pais!' },

  // ATO 2: A Travessia do Rio Jordão
  { id: 'c02_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Quando os pés dos sacerdotes que levavam a Arca da Aliança tocaram as águas do rio Jordão, a correnteza parou imediatamente e todo o povo atravessou em terra seca!' },
  { id: 'c02_josue', voice: 'pt-BR-AntonioNeural', pitch: '+2Hz', rate: '-2%', text: 'Vejam, filhos de Israel! Assim como o Senhor abriu o Mar Vermelho, hoje Ele abriu o rio Jordão diante de nós!' },

  // ATO 3: As Doze Pedras de Memorial
  { id: 'c03_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Em Gilgal, Josué levantou um monumento com doze pedras retiradas do leito do rio para que todas as gerações futuras lembrassem da fidelidade de Deus.' },
  { id: 'c03_crianca', voice: 'pt-BR-FranciscaNeural', pitch: '+10Hz', rate: '+2%', text: 'Papai, toda vez que olharmos para essas doze pedras, vamos contar como Deus secou o rio para a nossa família passar!' },

  // ATO 4: As Muralhas Gigantes de Jericó
  { id: 'c04_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Diante deles erguia-se a grande fortaleza de Jericó, trancada com portões pesados e cercada por muralhas de pedra tão altas e largas que pareciam impossíveis de vencer.' },
  { id: 'c04_josue', voice: 'pt-BR-AntonioNeural', pitch: '+2Hz', rate: '-2%', text: 'Para os olhos humanos essas muralhas são gigantescas, mas para o Deus Todo-Poderoso não existe barreira intransponível!' },

  // ATO 5: O Príncipe do Exército do Senhor
  { id: 'c05_anjo', voice: 'pt-BR-AntonioNeural', pitch: '-10Hz', rate: '-4%', text: 'Eu sou o Príncipe do Exército do Senhor! Tire as sandálias dos pés, Josué, porque o lugar em que você está é santo. Eu já entreguei Jericó nas suas mãos!' },
  { id: 'c05_josue', voice: 'pt-BR-AntonioNeural', pitch: '+2Hz', rate: '-3%', text: 'Que fala o meu Senhor ao seu servo? Obedecerei a cada detalhe do plano celestial!' },

  // ATO 6: O Plano das Sete Trombetas
  { id: 'c06_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'O plano de Deus não usava catapultas nem aríetes de ferro, mas fé, obediência e louvor! Sete sacerdotes levariam sete trombetas adiante da Arca do Senhor.' },
  { id: 'c06_josue', voice: 'pt-BR-AntonioNeural', pitch: '+2Hz', rate: '-2%', text: 'Ouçam com atenção: marcharemos em volta da cidade uma vez por dia durante seis dias, em total silêncio e reverência, confiando somente em Deus!' },

  // ATO 7: A Marcha Silenciosa da Fé
  { id: 'c07_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Dia após dia, sob o sol brilhante, o povo caminhava em ordem ao redor das altas muralhas enquanto apenas o som solene das trombetas ecoava pelo vale.' },
  { id: 'c07_crianca', voice: 'pt-BR-FranciscaNeural', pitch: '+10Hz', rate: '+1%', text: 'Cada passo que damos em silêncio mostra que o nosso coração confia na promessa do Senhor!' },

  // ATO 8: O Sétimo Dia e as Sete Voltas
  { id: 'c08_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Ao raiar da aurora do sétimo dia, o povo levantou-se bem cedo e rodeou a cidade de Jericó não apenas uma, mas sete vezes completas!' },
  { id: 'c08_josue', voice: 'pt-BR-AntonioNeural', pitch: '+2Hz', rate: '-2%', text: 'Permaneçam firmes, irmãos! Estamos completando a sétima volta! Preparem o coração para o grande milagre do Senhor!' },

  // ATO 9: O Toque das Trombetas e o Brado de Fé
  { id: 'c09_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Ao final da sétima volta, os sete sacerdotes ergueram os chifres de carneiro e tocaram um som forte, longo e triunfante que estremeceu o ar!' },
  { id: 'c09_josue', voice: 'pt-BR-AntonioNeural', pitch: '+3Hz', rate: '+0%', text: 'Gritem com toda a fé, povo de Israel, porque o Senhor entregou a cidade em nossas mãos!' },

  // ATO 10: A Queda das Muralhas e a Vitória
  { id: 'c10_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Quando o povo deu um grande brado de fé, o chão tremeu pelo poder de Deus e as gigantescas muralhas de pedra ruíram completamente abaixo diante dos seus olhos!' },
  { id: 'c10_josue', voice: 'pt-BR-AntonioNeural', pitch: '+2Hz', rate: '-2%', text: 'Bendito seja o Deus de Israel! Nenhuma palavra das Suas boas promessas falhou; tudo se cumpriu pela fé e pela obediência!' },
  { id: 'c10_narrador_fim', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'E assim Josué e todo o povo celebraram com gratidão eterna, aprendendo que a verdadeira coragem nasce da certeza de que Deus luta as nossas batalhas.' },
];

async function main() {
  console.log(`Sintetizando ${lines.length} falas para EP09: Josué e Jericó...`);
  const metadata = [];
  for (let i = 0; i < lines.length; i++) {
    const item = lines[i];
    const outputFile = path.join(audioDir, `${item.id}.mp3`);
    await synthesizeVoiceWithRetry(item.voice, item.text, outputFile, item.pitch, item.rate);
    const dur = getAudioDuration(outputFile);
    console.log(`[${i + 1}/${lines.length}] ${item.id}: ${dur.toFixed(2)}s`);
    metadata.push({ ...item, file: outputFile, dur: parseFloat(dur.toFixed(2)) });
  }
  fs.writeFileSync(path.join(audioDir, 'audio_metadata_jerico.json'), JSON.stringify(metadata, null, 2), 'utf8');
  console.log('Áudios de Josué e Jericó concluídos!');
}

main().catch((e) => { console.error(e); process.exit(1); });
