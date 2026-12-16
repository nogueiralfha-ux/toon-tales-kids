const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');

const audioDir = path.resolve('EDITORIAL_LIBRARY/COMPACT_AUDIO_MAR_VERMELHO');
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
  // ATO 1: A Saída Triunfal do Egito (c01)
  {
    id: 'c01_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Com corações transbordando de alegria e cânticos nos lábios, o povo de Israel marchava livre pelo deserto, conduzido de dia por uma majestosa coluna de nuvem.'
  },
  {
    id: 'c01_moises',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-2%',
    text: 'Alegrem-se, famílias de Israel! O Senhor quebrou os nossos grilhões e vai adiante de nós mostrando o caminho da terra prometida!'
  },

  // ATO 2: O Acampamento à Beira do Mar (c02)
  {
    id: 'c02_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Seguindo a direção de Deus, o povo armou suas tendas em frente ao Mar Vermelho, onde as águas azuis e profundas encontravam a areia dourada.'
  },
  {
    id: 'c02_miria',
    voice: 'pt-BR-FranciscaNeural',
    pitch: '+6Hz',
    rate: '+1%',
    text: 'Vejam que mar imenso e formoso! Aqui descansaremos com nossos rebanhos sob a sombra protetora do Altíssimo.'
  },

  // ATO 3: A Fúria de Faraó e a Poeira das Carruagens (c03)
  {
    id: 'c03_farao',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-10Hz',
    rate: '-4%',
    text: 'O que fizemos nós deixando Israel ir embora? Preparem seiscentas carruagens escolhidas e todos os cavalos do Egito! Vamos persegui-los e trazê-los de volta!'
  },
  {
    id: 'c03_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'O chão do deserto começou a tremer com o trote furioso dos cavalos e uma espessa nuvem de poeira cobriu o horizonte.'
  },

  // ATO 4: O Clamor do Povo e a Fé de Moisés (c04)
  {
    id: 'c04_povo_medo',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-4Hz',
    rate: '+1%',
    text: 'Moisés! O que faremos? O mar está diante de nós e o exército de Faraó atrás! Não temos para onde fugir!'
  },
  {
    id: 'c04_moises_coragem',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-3%',
    text: 'Não tenham medo! Fiquem firmes e vejam o livramento que o Senhor lhes dará hoje! Os egípcios que vocês estão vendo nunca mais verão! O Senhor pelejará por vocês, e vocês se calarão!'
  },

  // ATO 5: A Coluna de Fogo Protetora (c05)
  {
    id: 'c05_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'O anjo de Deus e a coluna de nuvem se moveram do meio de Israel e se colocaram atrás deles, tornando-se uma brilhante coluna de fogo que iluminava o povo e trazia escuridão aos egípcios.'
  },
  {
    id: 'c05_moises_oracao',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+1Hz',
    rate: '-2%',
    text: 'Senhor dos Exércitos, Tu és o nosso escudo e a nossa fortaleza! Confiamos na Tua santa promessa!'
  },

  // ATO 6: A Ordem Divina para Marchar (c06)
  {
    id: 'c06_deus_ordem',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-14Hz',
    rate: '-5%',
    text: 'Por que clama a mim, Moisés? Diga aos filhos de Israel que marchem! E você, levante o seu cajado e estenda a mão sobre o mar, e divida-o!'
  },
  {
    id: 'c06_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Cheio de autoridade e fé divina, Moisés caminhou até a margem das águas impetuosas e ergueu o cajado de madeira sobre o oceano.'
  },

  // ATO 7: O Milagre da Separação das Águas (c07)
  {
    id: 'c07_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'O Senhor fez soprar um forte vento oriental durante toda a noite, e as águas se dividiram, erguendo-se como duas gigantescas muralhas de cristal à direita e à esquerda!'
  },
  {
    id: 'c07_moises_chamado',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+1Hz',
    rate: '-2%',
    text: 'Povo de Deus, olhem para o caminho aberto diante de nós! O fundo do mar secou como terra batida! Marchem com fé rumo à liberdade!'
  },

  // ATO 8: A Travessia a Pé Enxuto (c08)
  {
    id: 'c08_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Milhares de famílias, idosos e crianças desceram pelo leito seco do mar com passos seguros, maravilhando-se com as águas paradas como muralhas transparentes onde corais e peixes brilhavam.'
  },
  {
    id: 'c08_miria_caminho',
    voice: 'pt-BR-FranciscaNeural',
    pitch: '+6Hz',
    rate: '+1%',
    text: 'Vejam que milagre inacreditável! O chão está completamente seco sob nossos pés! Louvado seja o Deus de Abraão, Isaque e Jacó!'
  },
  {
    id: 'c08_povo_gratidao',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-2Hz',
    rate: '-1%',
    text: 'Deus abriu um caminho onde não havia caminho! Estamos salvos pelas mãos do Todo-Poderoso!'
  },

  // ATO 9: As Águas se Fecham e a Vitória Completa (c09)
  {
    id: 'c09_narrador',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'O exército egípcio perseguiu os hebreus e entrou no meio do mar com suas carruagens, mas o Senhor travou as rodas dos seus carros.'
  },
  {
    id: 'c09_deus_fechar',
    voice: 'pt-BR-AntonioNeural',
    pitch: '-14Hz',
    rate: '-5%',
    text: 'Moisés, estenda novamente a mão sobre o mar, para que as águas voltem ao seu leito!'
  },
  {
    id: 'c09_narrador_estrondo',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'Moisés estendeu a mão, e com um estrondo monumental as águas voltaram com força total, cobrindo carruagens e cavaleiros. Nenhum deles escapou, e Israel viu o grande poder do Senhor!'
  },

  // ATO 10: O Cântico Triunfal da Vitória (c10)
  {
    id: 'c10_moises_cantico',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-2%',
    text: 'Cantarei ao Senhor, porque triunfou gloriosamente! O Senhor é a minha força e o meu cântico, e se tornou a minha salvação!'
  },
  {
    id: 'c10_miria_tamborim',
    voice: 'pt-BR-FranciscaNeural',
    pitch: '+6Hz',
    rate: '+2%',
    text: 'Cantem ao Senhor, mulheres e homens de fé! Ele lançou no mar o cavalo e o seu cavaleiro! Ele reina para todo o sempre!'
  },
  {
    id: 'c10_narrador_fim',
    voice: 'pt-BR-AntonioNeural',
    pitch: '+0Hz',
    rate: '-4%',
    text: 'E assim, com tamborins reluzentes, danças de júbilo e lágrimas de alegria, o povo de Israel comemorou a libertação definitiva, seguros de que o Senhor sempre abre caminhos no meio do mar.'
  }
];

async function main() {
  console.log(`Iniciando síntese de áudio para EP08: Abertura do Mar Vermelho (${lines.length} falas)...`);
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

  const metaPath = path.join(audioDir, 'audio_metadata_mar_vermelho.json');
  fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2), 'utf8');
  console.log(`\nTodos os ${lines.length} áudios foram sintetizados com sucesso!`);
  console.log(`Metadados salvos em: ${metaPath}`);
}

main().catch(console.error);
