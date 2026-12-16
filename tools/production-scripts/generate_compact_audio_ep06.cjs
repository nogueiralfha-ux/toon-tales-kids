const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');

const audioDir = path.resolve('EDITORIAL_LIBRARY/COMPACT_AUDIO_JOSE');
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
  // ATO 1: Campos de Canaã (Cena 01)
  {
    id: 'c01_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Em uma bela e ensolarada terra chamada Canaã, vivia um jovem bondoso, prestativo e de coração puro chamado José.'
  },
  {
    id: 'c01_jaco',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-7Hz',
    rate: '-3%',
    text: 'José, meu filho amado... vejo a pureza e a fidelidade em seu coração todos os dias ao cuidar das nossas ovelhas.'
  },
  {
    id: 'c01_jose',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+6Hz',
    rate: '+0%',
    text: 'Pai, eu amo ajudar a nossa família e contemplar as bênçãos que Deus derrama sobre os nossos campos!'
  },

  // ATO 2: A Túnica Colorida (Cena 02)
  {
    id: 'c02_jaco',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-7Hz',
    rate: '-3%',
    text: 'Meu filho, receba este presente feito com todo o meu carinho: uma túnica especial de muitas cores, brilhante como o arco-íris!'
  },
  {
    id: 'c02_jose',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+6Hz',
    rate: '+0%',
    text: 'Oh, pai! Ela é maravilhosa! Jamais esquecerei este gesto de tanto amor e carinho!'
  },

  // ATO 3: Os Sonhos Misteriosos (Cena 03)
  {
    id: 'c03_jose',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+6Hz',
    rate: '+1%',
    text: 'Meus irmãos, ouçam o sonho fascinante que tive! Estávamos no campo atando feixes de trigo, e o meu feixe se levantou, enquanto os seus feixes se curvaram diante do meu!'
  },
  {
    id: 'c03_irmao',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-5Hz',
    rate: '+2%',
    text: 'O quê? Você acha que vai reinar sobre nós? Quem você pensa que é, pequeno sonhador?'
  },
  {
    id: 'c03_jose_estrelas',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+6Hz',
    rate: '+1%',
    text: 'E tive outro sonho ainda mais brilhante: o sol, a lua e onze estrelas se inclinavam suavemente diante de mim!'
  },

  // ATO 4: A Conspiração e a Cisterna (Cena 04)
  {
    id: 'c04_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Tomados pelo ciúme e pela inveja, os irmãos planejaram fazer mal a José quando ele veio visitá-los nos pastos distantes de Dotã.'
  },
  {
    id: 'c04_irmao_cisterna',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-5Hz',
    rate: '+2%',
    text: 'Lá vem o sonhador! Vamos tirar a túnica colorida dele e jogá-lo nesta cisterna seca no meio do deserto!'
  },
  {
    id: 'c04_jose_choro',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+8Hz',
    rate: '-2%',
    text: 'Irmãos, por favor! O que eu fiz a vocês? Não me deixem sozinho aqui neste poço escuro!'
  },

  // ATO 5: A Caravana Rumo ao Egito (Cena 05)
  {
    id: 'c05_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Logo passou uma caravana de mercadores com camelos carregados de especiarias rumo ao Egito, e os irmãos venderam José por vinte moedas de prata.'
  },
  {
    id: 'c05_jose_oracao',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+5Hz',
    rate: '-3%',
    text: 'Senhor meu Deus... não compreendo por que isso aconteceu, mas sei que a Tua mão protetora continuará comigo onde quer que eu vá.'
  },

  // ATO 6: Integridade na Casa de Potifar (Cena 06)
  {
    id: 'c06_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'No Egito, José foi levado para servir na casa de Potifar. E o Senhor abençoou José com tanta sabedoria que ele logo se tornou administrador de tudo.'
  },
  {
    id: 'c06_jose_fidelidade',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+2Hz',
    rate: '-2%',
    text: 'Tudo o que realizo é para a honra de Deus. A integridade, o trabalho honesto e a verdade são os meus maiores tesouros.'
  },

  // ATO 7: O Intérprete de Sonhos na Prisão (Cena 07)
  {
    id: 'c07_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Mesmo quando foi acusado injustamente e lançado na prisão, José não perdeu a fé. Ali, com a ajuda de Deus, interpretou os sonhos do copeiro e do padeiro real.'
  },
  {
    id: 'c07_jose_prisao',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+3Hz',
    rate: '-2%',
    text: 'Não pertencem a Deus as interpretações de todos os sonhos? Tenham paz, pois a verdade do Altíssimo sempre prevalecerá!'
  },

  // ATO 8: Diante do Trono de Faraó (Cena 08)
  {
    id: 'c08_farao',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-12Hz',
    rate: '-5%',
    text: 'Tive sonhos que nenhum sábio do Egito consegue desvendar! Vi sete vacas gordas devoradas por sete vacas magras. Dizem que você pode me dar uma resposta!'
  },
  {
    id: 'c08_jose_farao',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-3%',
    text: 'Não está em mim o poder, ó Faraó, mas Deus dará uma resposta de paz. Sete anos de grande fartura virão sobre a terra, seguidos de sete anos de seca. Precisamos estocar trigo com urgência!'
  },
  {
    id: 'c08_farao_decisao',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-12Hz',
    rate: '-5%',
    text: 'Onde encontraríamos outro homem tão sábio e guiado pelo Espírito de Deus? De hoje em diante, você governará sobre todo o meu reino!'
  },

  // ATO 9: O Governador dos Grandes Celeiros (Cena 09)
  {
    id: 'c09_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Vestido com finas roupas reais e o anel de ouro de Faraó, José encheu celeiros monumentais de trigo, salvando o Egito e os povos vizinhos da fome.'
  },
  {
    id: 'c09_jose_governador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-2Hz',
    rate: '-2%',
    text: 'Abram as portas dos grandes celeiros! Que nenhuma família e nenhuma criança passe necessidade, pois Deus nos preparou para proteger a vida!'
  },

  // ATO 10: O Perdão e o Abraço Restaurador (Cena 10)
  {
    id: 'c10_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Quando seus irmãos vieram famintos buscar alimento, não reconheceram o governador. Mas José não guardou mágoa: chorou de emoção e revelou quem era.'
  },
  {
    id: 'c10_jose_perdao',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-1Hz',
    rate: '-3%',
    text: 'Eu sou José, o irmão de vocês! Não tenham medo e não se entristeçam. Vocês planejaram o mal contra mim, mas Deus transformou tudo em bênção para salvar muitas vidas!'
  },
  {
    id: 'c10_irmaos_lagrimas',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-5Hz',
    rate: '-3%',
    text: 'José... perdoe-nos! O seu coração é tão puro e generoso como o amor de Deus!'
  },
  {
    id: 'c10_narrador_fim',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'E assim, em um forte e comovente abraço banhado em lágrimas de perdão, a família foi curada e unida para sempre, nos ensinando que o amor vence todas as dores.'
  }
];

async function generateAllAudios() {
  console.log(`=== SINTESE DE VOZES NEURAIS: JOSE DO EGITO (${dialogueLines.length} FALAS) ===\n`);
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
    // Intervalo suave de 600ms entre chamadas
    await new Promise(r => setTimeout(r, 600));
  }

  const metaFile = path.join(audioDir, 'audio_metadata_jose.json');
  fs.writeFileSync(metaFile, JSON.stringify(metadata, null, 2), 'utf8');
  console.log(`\nTodas as ${dialogueLines.length} falas sintetizadas com sucesso! Metadados em: ${metaFile}`);
}

generateAllAudios().catch(console.error);
