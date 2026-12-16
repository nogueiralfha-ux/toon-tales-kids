const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');

const audioDir = path.resolve('EDITORIAL_LIBRARY/COMPACT_AUDIO_ABRAAO');
if (!fs.existsSync(audioDir)) fs.mkdirSync(audioDir, { recursive: true });

function getAudioDuration(filePath) {
  try {
    execFileSync(ffmpegStatic, ['-i', filePath], { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
    return 0;
  } catch(err) {
    const match = err.stderr.match(/Duration: (\d{2}):(\d{2}):(\d{2}\.\d{2})/);
    if (match) {
      const h = parseFloat(match[1]);
      const m = parseFloat(match[2]);
      const s = parseFloat(match[3]);
      return h * 3600 + m * 60 + s;
    }
    return 0;
  }
}

async function synthesizeVoiceWithRetry(voiceName, text, outputFile, pitch = '+0Hz', rate = '+0%', maxRetries = 5) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    let ws = null;
    let tts = null;
    try {
      tts = new MsEdgeTTS();
      await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(text, { pitch, rate });
      
      await new Promise((resolve, reject) => {
        ws = fs.createWriteStream(outputFile);
        audioStream.pipe(ws);
        ws.on('finish', () => {
          if (fs.existsSync(outputFile) && fs.statSync(outputFile).size > 1000) {
            resolve();
          } else {
            reject(new Error('Audio file too small'));
          }
        });
        ws.on('error', reject);
        audioStream.on('error', reject);
      });

      console.log(`[TTS OK] ${path.basename(outputFile)}: "${text.slice(0, 35)}..."`);
      return;
    } catch(err) {
      console.warn(`[Tentativa ${attempt}/${maxRetries}]: ${path.basename(outputFile)} - ${err.message}`);
      if (fs.existsSync(outputFile)) {
        try { fs.unlinkSync(outputFile); } catch(e){}
      }
      await new Promise(r => setTimeout(r, 1500 * attempt));
    } finally {
      if (tts) {
        try { tts.close(); } catch(e){}
      }
    }
  }
  throw new Error(`Falha ao sintetizar ${outputFile} apos ${maxRetries} tentativas.`);
}

const dialogueLines = [
  // ATO 1: Noite no Deserto de Ur (Cena 01)
  {
    id: 'c01_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Muito tempo depois dos acontecimentos de Babel, em uma terra distante e antiga chamada Ur dos Caldeus, vivia um homem íntegro e obediente chamado Abrão.'
  },
  {
    id: 'c01_abraao',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-3Hz',
    rate: '-2%',
    text: 'Senhor Deus de toda a criação... meus olhos contemplam a imensidão do deserto e das estrelas, e meu coração busca a Tua santa vontade.'
  },

  // ATO 2: O Chamado (Cena 02)
  {
    id: 'c02_deus',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-14Hz',
    rate: '-7%',
    text: 'Abrão! Saia da sua terra, do meio dos seus parentes e da casa de seu pai, e vá para a terra que Eu lhe mostrarei. Farei de você uma grande nação, e abençoarei você!'
  },
  {
    id: 'c02_abraao',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-3Hz',
    rate: '-2%',
    text: 'Eis-me aqui, Senhor! Mesmo sem conhecer o mapa do caminho, eu confio na Tua voz e seguirei com alegria os Teus passos.'
  },

  // ATO 3: A Conversa com Sara na Tenda (Cena 03)
  {
    id: 'c03_abraao',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-3Hz',
    rate: '-1%',
    text: 'Sara, minha querida companheira... o Deus Altíssimo falou ao meu coração! Ele nos chamou para deixar tudo para trás e seguir rumo a uma terra prometida!'
  },
  {
    id: 'c03_sara',
    voice: 'pt-BR-FranciscaNeural',
    pitch: '+2Hz',
    rate: '-2%',
    text: 'Abrão, se o Senhor falou com você, eu irei ao seu lado com fé. Onde você for, eu irei, e o amor de Deus será o nosso guia!'
  },

  // ATO 4: A Grande Caravana no Deserto (Cena 04)
  {
    id: 'c04_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'E assim, Abrão partiu com Sara, seu sobrinho Ló, seus servos e rebanhos. A caravana avançava com coragem sob o sol dourado e as noites estreladas do deserto.'
  },
  {
    id: 'c04_abraao',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-3Hz',
    rate: '-1%',
    text: 'Vamos em frente, meu povo! Cada passo nesta areia é um passo de fé. O Senhor caminha à nossa frente!'
  },

  // ATO 5: Chegada a Canaã e o Primeiro Altar (Cena 05)
  {
    id: 'c05_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Ao chegarem à formosa terra de Canaã, junto aos grandes carvalhos de Moré, Abrão contemplou as colinas verdejantes e a promessa viva diante de seus olhos.'
  },
  {
    id: 'c05_abraao',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-3Hz',
    rate: '-2%',
    text: 'Ergamos aqui um altar de pedras ao Senhor, para louvar e agradecer a Sua fidelidade em cada momento da nossa jornada!'
  },

  // ATO 6: As Estrelas e a Grande Promessa (Cena 06)
  {
    id: 'c06_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Em uma noite clara e silenciosa, quando Abrão ainda não tinha filhos, o Senhor o conduziu para fora da tenda sob o firmamento reluzente.'
  },
  {
    id: 'c06_deus',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-14Hz',
    rate: '-7%',
    text: 'Olhe para os céus, Abrão, e conte as estrelas, se é que você pode contá-las! Assim será a sua descendência... numerosa e cheia de bênçãos!'
  },
  {
    id: 'c06_abraao',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-3Hz',
    rate: '-2%',
    text: 'Eu creio, Senhor! Para Ti não há nada impossível, e minha alma descansa na Tua santa promessa.'
  },

  // ATO 7: A Aliança Eterna (Cena 07)
  {
    id: 'c07_deus',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-14Hz',
    rate: '-7%',
    text: 'Você não se chamará mais Abrão, mas o seu nome será Abraão, porque farei de você o pai de muitas nações. E a sua esposa se chamará Sara, e Eu a abençoarei eternamente!'
  },
  {
    id: 'c07_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Uma aliança eterna de amor e proteção foi selada entre o Céu e a Terra, trazendo paz e esperança para todas as famílias do mundo.'
  },

  // ATO 8: Os Mensageiros nos Carvalhos de Manre (Cena 08)
  {
    id: 'c08_anjo',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+6Hz',
    rate: '+0%',
    text: 'A paz seja convosco, Abraão! No tempo determinado pelo Criador, voltaremos a você, e a sua esposa Sara terá um lindo filho nos braços!'
  },
  {
    id: 'c08_sara',
    voice: 'pt-BR-FranciscaNeural',
    pitch: '+2Hz',
    rate: '-2%',
    text: 'Um filho na minha idade? Que maravilhosa bênção! O Senhor transformou nossa espera em um riso de pura felicidade!'
  },

  // ATO 9: O Nascimento de Isaque (Cena 09)
  {
    id: 'c09_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'E aconteceu exatamente como Deus prometera! No tempo certo, Sara deu à luz um menino saudável, a quem deram o nome de Isaque, que significa riso e alegria!'
  },
  {
    id: 'c09_sara',
    voice: 'pt-BR-FranciscaNeural',
    pitch: '+2Hz',
    rate: '-2%',
    text: 'Deus me encheu de riso! Todos os que ouvirem essa linda história vão se alegrar e cantar louvores comigo!'
  },
  {
    id: 'c09_abraao',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-3Hz',
    rate: '-2%',
    text: 'Bendito seja o Senhor, que nunca falha e nos deu o milagre da vida e da esperança!'
  },

  // ATO 10: Abraão e Isaque sob as Estrelas (Cena 10)
  {
    id: 'c10_isaque',
    voice: 'pt-BR-FranciscaNeural',
    pitch: '+9Hz',
    rate: '+3%',
    text: 'Papai, veja quantas estrelas brilhando no céu! Deus realmente cuida de nós lá de cima?'
  },
  {
    id: 'c10_abraao',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-3Hz',
    rate: '-2%',
    text: 'Sim, meu filho amado! Cada estrela no firmamento nos lembra que o amor de Deus nunca tem fim. Ele é a nossa luz para sempre!'
  },
  {
    id: 'c10_narrador_fim',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'E assim, Abraão tornou-se para sempre o grande Pai da Fé, nos ensinando que quando confiamos em Deus com todo o coração, Suas bênçãos brilham para sempre como as estrelas no céu.'
  }
];

async function generateAllAudios() {
  console.log(`=== SINTESE DE VOZES NEURAIS: ABRAAO E AS ESTRELAS (${dialogueLines.length} FALAS) ===\n`);
  const metadata = [];

  for (let i = 0; i < dialogueLines.length; i++) {
    const item = dialogueLines[i];
    const outPath = path.join(audioDir, `${item.id}.mp3`);
    console.log(`[${i + 1}/${dialogueLines.length}] Sintetizando: ${item.id} (${item.voice})...`);
    await synthesizeVoiceWithRetry(item.voice, item.text, outPath, item.pitch, item.rate);
    const dur = getAudioDuration(outPath);
    console.log(`  -> Duracao: ${dur.toFixed(2)}s`);
    metadata.push({
      id: item.id,
      voice: item.voice,
      pitch: item.pitch,
      rate: item.rate,
      text: item.text,
      file: outPath,
      dur: parseFloat(dur.toFixed(2))
    });
    // Intervalo suave de 600ms entre conexões
    await new Promise(r => setTimeout(r, 600));
  }

  const metaFile = path.join(audioDir, 'audio_metadata_abraao.json');
  fs.writeFileSync(metaFile, JSON.stringify(metadata, null, 2), 'utf8');
  console.log(`\nTodas as ${dialogueLines.length} falas sintetizadas com sucesso! Metadados em: ${metaFile}`);
}

generateAllAudios().catch(console.error);
