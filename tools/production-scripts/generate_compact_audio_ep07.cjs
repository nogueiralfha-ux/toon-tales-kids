const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');

const audioDir = path.resolve('EDITORIAL_LIBRARY/COMPACT_AUDIO_MOISES');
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
  throw new Error(`Falha total ao sintetizar áudio após ${maxRetries} tentativas: ${outputFile}`);
}

const lines = [
  // ATO 1: O Nascimento Secreto (c01)
  {
    id: 'c01_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Nas terras do Egito, em um tempo de grandes desafios para o povo de Israel, nasceu um lindo bebê, radiante como a luz da manhã.'
  },
  {
    id: 'c01_joquebede',
    voice: 'pt-BR-FranciscaNeural',
    pitch: '+2Hz',
    rate: '-2%',
    text: 'Meu filho querido... Deus o protegeu e encheu este quartinho de paz. Faremos de tudo para guardar a sua preciosa vida.'
  },

  // ATO 2: O Cesto de Papiro Preparado com Fé (c02)
  {
    id: 'c02_joquebede',
    voice: 'pt-BR-FranciscaNeural',
    pitch: '+0Hz',
    rate: '-3%',
    text: 'Miriã, minha filha, ajude-me a trançar estes papiros e vedar cada cantinho com betume. O Senhor cuidará do nosso pequeno nas águas.'
  },
  {
    id: 'c02_miria',
    voice: 'pt-BR-FranciscaNeural',
    pitch: '+8Hz',
    rate: '+2%',
    text: 'Sim, mamãe! Eu confio que os anjos de Deus vão acompanhar cada curva do rio e guiar este bercinho com carinho.'
  },

  // ATO 3: O Cestinho Navegando no Rio Nilo (c03)
  {
    id: 'c03_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Com lágrimas e muita fé, a mãe colocou o cestinho suavemente entre os juncos às margens do majestoso Rio Nilo.'
  },
  {
    id: 'c03_miria',
    voice: 'pt-BR-FranciscaNeural',
    pitch: '+7Hz',
    rate: '+0%',
    text: 'Vá com cuidado, pequeno irmãozinho... meus olhos nunca vão se afastar de você, aconteça o que acontecer.'
  },

  // ATO 4: A Princesa do Egito Encontra o Bebê (c04)
  {
    id: 'c04_princesa',
    voice: 'pt-BR-FranciscaNeural',
    pitch: '+4Hz',
    rate: '+1%',
    text: 'Vejam, minhas aias! O que é aquilo flutuando delicadamente entre os papiros? Tragam aquele cesto até mim agora mesmo!'
  },
  {
    id: 'c04_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Ao abrir o cestinho, a filha do Faraó viu o bebê chorando e seu nobre coração se encheu de uma imensa compaixão.'
  },
  {
    id: 'c04_princesa_carinho',
    voice: 'pt-BR-FranciscaNeural',
    pitch: '+2Hz',
    rate: '-2%',
    text: 'Oh, pobrezinho... este é um dos meninos hebreus! Que doce e precioso... eu cuidarei dele como se fosse meu próprio filho!'
  },

  // ATO 5: A Sabedoria de Miriã (c05)
  {
    id: 'c05_miria',
    voice: 'pt-BR-FranciscaNeural',
    pitch: '+8Hz',
    rate: '+3%',
    text: 'Ó bondosa princesa! A senhora deseja que eu vá chamar uma mulher hebreia carinhosa para amamentar e cuidar deste bebê para a senhora?'
  },
  {
    id: 'c05_princesa',
    voice: 'pt-BR-FranciscaNeural',
    pitch: '+3Hz',
    rate: '+0%',
    text: 'Sim, menina esperta! Vá depressa e traga uma boa babá para cuidar dele com todo amor.'
  },
  {
    id: 'c05_joquebede',
    voice: 'pt-BR-FranciscaNeural',
    pitch: '+1Hz',
    rate: '-2%',
    text: 'Graças dou a Ti, meu Deus! Suas misericórdias são infinitas... posso segurar meu filho em meus braços em segurança!'
  },

  // ATO 6: O Crescimento e a Sabedoria no Palácio (c06)
  {
    id: 'c06_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'O menino cresceu e foi levado ao palácio, onde a princesa lhe deu o nome de Moisés, dizendo: Porque das águas eu o tirei.'
  },
  {
    id: 'c06_moises_jovem',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+4Hz',
    rate: '-1%',
    text: 'Embora eu aprenda nos palácios da corte, jamais esquecerei o amor do meu povo e a voz do Deus Todo-Poderoso que me guarda.'
  },

  // ATO 7: A Defesa da Justiça e o Deserto de Midiã (c07)
  {
    id: 'c07_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Ao ver a injustiça contra seus irmãos, Moisés agiu com zelo e precisou partir para as terras distantes de Midiã, onde encontrou refúgio.'
  },
  {
    id: 'c07_moises_jornada',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+2Hz',
    rate: '-2%',
    text: 'Aqui, sob a vastidão deste céu sereno, coloco o meu destino e os meus passos sob a direção do Altíssimo.'
  },

  // ATO 8: Moisés como Pastor Fiel (c08)
  {
    id: 'c08_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Durante anos, Moisés cuidou pacientemente das ovelhas de seu sogro Jetro, aprendendo a humildade, a mansidão e o silêncio do deserto.'
  },
  {
    id: 'c08_moises_pastor',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+1Hz',
    rate: '-2%',
    text: 'Pastorear estas ovelhinhas mansas ensina meu coração a ser paciente e vigilante a cada novo amanhecer.'
  },

  // ATO 9: O Encontro da Sarça Ardente (c09)
  {
    id: 'c09_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Certo dia, ao pé do Monte Horebe, Moisés avistou algo espantoso: uma sarça em chamas que ardia intensamente, mas não se consumia!'
  },
  {
    id: 'c09_deus_sarca',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-14Hz',
    rate: '-5%',
    text: 'Moisés! Moisés! Não se aproxime daqui. Tire as sandálias dos seus pés, pois o lugar em que você está é terra santa!'
  },
  {
    id: 'c09_moises_reverencia',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+2Hz',
    rate: '-3%',
    text: 'Eis-me aqui, Senhor! Teu servo se inclina com tremor e reverência diante da Tua santidade gloriosa!'
  },

  // ATO 10: O Chamado e o Envio para Libertar (c10)
  {
    id: 'c10_deus_envio',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-14Hz',
    rate: '-5%',
    text: 'Eu vi a aflição do meu povo e ouvi o seu clamor. Eu o envio agora a Faraó para tirar os filhos de Israel do Egito! Eu serei com você.'
  },
  {
    id: 'c10_moises_obediencia',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+1Hz',
    rate: '-2%',
    text: 'Senhor, com o Teu cajado em minhas mãos e a Tua promessa ao meu lado, eu irei e anunciarei a Tua liberdade ao meu povo!'
  },
  {
    id: 'c10_narrador_fim',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'E assim, de pequeno bebê salvo das águas a grande libertador de Israel, Moisés ergueu o cajado da fé para mudar a história do mundo.'
  }
];

async function main() {
  console.log(`Iniciando síntese de áudio para EP07: Moisés o Menino do Nilo (${lines.length} falas)...`);
  const metadata = [];

  for (let i = 0; i < lines.length; i++) {
    const item = lines[i];
    const outputFile = path.join(audioDir, `${item.id}.mp3`);
    console.log(`[${i + 1}/${lines.length}] Sintetizando ${item.id}...`);
    
    await synthesizeVoiceWithRetry(item.voice, item.text, outputFile, item.pitch, item.rate);
    const dur = getAudioDuration(outputFile);
    console.log(`  -> Duração: ${dur.toFixed(2)}s`);

    metadata.push({
      id: item.id,
      voice: item.voice,
      pitch: item.pitch,
      rate: item.rate,
      text: item.text,
      file: outputFile,
      dur: parseFloat(dur.toFixed(2))
    });

    await new Promise(r => setTimeout(r, 600));
  }

  const metaPath = path.join(audioDir, 'audio_metadata_moises.json');
  fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2), 'utf8');
  console.log(`\nTodos os ${lines.length} áudios foram sintetizados com sucesso!`);
  console.log(`Metadados salvos em: ${metaPath}`);
}

main().catch(console.error);
