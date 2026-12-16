const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');

const audioDir = path.resolve('EDITORIAL_LIBRARY/COMPACT_AUDIO_BABEL');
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
  throw new Error(`Falha total ao sintetizar ${path.basename(outputFile)}`);
}

async function buildAllAudio() {
  console.log('=== GERANDO ROTEIRO DRAMATIZADO: A TORRE DE BABEL (MSEDGE NEURAL TTS) ===\n');

  const lines = [
    // ATO 1: Uma Só Língua na Terra (Cena 1)
    { id: 'c01_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Muitos anos após o grande dilúvio, as famílias da terra cresceram e se multiplicaram. Naquele tempo, todos falavam a mesma língua e compreendiam as mesmas palavras com facilidade e alegria.' },
    { id: 'c01_narrador_vale', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Ao caminharem juntos rumo ao oriente, encontraram uma planície fértil e espaçosa na terra de Sinear, e decidiram habitar ali.' },

    // ATO 2: A Ideia dos Tijolos Queimados (Cena 2)
    { id: 'c02_lider', voice: 'pt-BR-AntonioNeural', pitch: '+8Hz', rate: '+1%', text: 'Atenção, meu povo! Venham ver! Em vez de simples pedras frágeis, nós mesmos moldaremos tijolos de barro e os queimaremos no fogo! Eles serão fortes como rocha!' },
    { id: 'c02_trabalhador', voice: 'pt-BR-AntonioNeural', pitch: '-5Hz', rate: '-2%', text: 'Vejam que resistência incrível! E com betume para colar, podemos erguer muralhas como o mundo nunca viu!' },

    // ATO 3: O Plano de Tocar o Céu (Cena 3)
    { id: 'c03_lider', voice: 'pt-BR-AntonioNeural', pitch: '+8Hz', rate: '+2%', text: 'Vamos construir para nós uma cidade majestosa e uma torre gigantesca, cujo topo alcance os céus! Façamos um nome famoso para nós mesmos!' },
    { id: 'c03_povo', voice: 'pt-BR-FranciscaNeural', pitch: '+2Hz', rate: '-1%', text: 'Sim! Seremos poderosos e nunca nos espalharemos pela terra! Todos falarão da nossa grandeza!' },

    // ATO 4: A Grande Construção em Andamento (Cena 4)
    { id: 'c04_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Milhares de trabalhadores subiam as rampas sem parar. A imensa torre em espiral crescia dia após dia, rasgando o horizonte e aproximando-se das nuvens.' },
    { id: 'c04_trabalhador', voice: 'pt-BR-AntonioNeural', pitch: '-5Hz', rate: '-2%', text: 'Puxem as cordas com força! Mais tijolos para o topo! Nada poderá deter o poder das nossas mãos!' },

    // ATO 5: O Olhar de Deus sobre a Torre (Cena 5)
    { id: 'c05_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Então o Senhor desceu do alto dos céus para contemplar a cidade e a torre que os homens erguiam.' },
    { id: 'c05_deus', voice: 'pt-BR-AntonioNeural', pitch: '-14Hz', rate: '-7%', text: 'Eis que o povo é um só e tem uma única língua. Mas o orgulho encheu seus corações e esqueceram que toda a vida vem de Mim. Se continuarem assim, nada os impedirá de se autodestruírem.' },

    // ATO 6: A Confusão das Línguas (Cena 6)
    { id: 'c06_deus', voice: 'pt-BR-AntonioNeural', pitch: '-14Hz', rate: '-7%', text: 'Vamos descer e confundir ali a linguagem deles, para que um não compreenda mais a fala do outro.' },
    { id: 'c06_trabalhador1', voice: 'pt-BR-AntonioNeural', pitch: '+8Hz', rate: '+1%', text: 'Ei, companheiro! Passe-me o balde de massa bem depressa!' },
    { id: 'c06_trabalhador2', voice: 'pt-BR-AntonioNeural', pitch: '-6Hz', rate: '+4%', text: 'Kala bazi toka? O que você está dizendo? Eu trouxe uma corda!' },
    { id: 'c06_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'De repente, ninguém mais conseguia se entender! Palavras desconhecidas soavam por todos os lados, gerando espanto e confusão nas rampas da torre.' },

    // ATO 7: A Parada das Obras (Cena 7)
    { id: 'c07_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Sem conseguir dialogar ou cooperar, o trabalho foi paralisado. As ferramentas caíram no chão e os fornos se apagaram. A orgulhosa torre permaneceu inacabada no meio da planície.' },
    { id: 'c07_lider', voice: 'pt-BR-AntonioNeural', pitch: '-4Hz', rate: '-4%', text: 'Nós pensamos que éramos tão fortes... mas sem a bênção de Deus, nossas maiores obras não passam de pedras vazias.' },

    // ATO 8: A Dispersão pelas Nações (Cena 8)
    { id: 'c08_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Daquele lugar, o Senhor os espalhou por toda a superfície da terra. As famílias que falavam a mesma língua se uniram e partiram em caravanas rumo a novos vales, rios e montanhas.' },
    { id: 'c08_esposa', voice: 'pt-BR-FranciscaNeural', pitch: '+1Hz', rate: '-2%', text: 'Venham, crianças! Um novo caminho nos espera. Vamos recomeçar com simplicidade e paz no coração.' },

    // ATO 9: A Lição da Humildade (Cena 9)
    { id: 'c09_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Aquela cidade passou a se chamar Babel, que significa confusão. Mas ali as pessoas aprenderam a lição mais preciosa de suas vidas.' },
    { id: 'c09_lider', voice: 'pt-BR-AntonioNeural', pitch: '-4Hz', rate: '-3%', text: 'A verdadeira grandeza nunca esteve em tentar alcançar os céus com pedras e orgulho, mas em nos inclinarmos diante de Deus com humildade e gratidão.' },

    // ATO 10: Povos Unidos pelo Amor de Deus (Cena 10)
    { id: 'c10_deus', voice: 'pt-BR-AntonioNeural', pitch: '-14Hz', rate: '-7%', text: 'O coração humilde é a morada onde o Meu amor habita para sempre.' },
    { id: 'c10_narrador_fim', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'E assim, espalhados pelas quatro direções do mundo com suas belas línguas e culturas, a humanidade compreendeu que o amor a Deus é a ponte eterna que une todos os corações.' }
  ];

  const generatedFiles = [];

  for (const item of lines) {
    const outP = path.join(audioDir, `${item.id}.mp3`);
    if (fs.existsSync(outP) && fs.statSync(outP).size > 5000) {
      console.log(`[EXISTENTE] ${item.id}.mp3`);
    } else {
      await synthesizeVoiceWithRetry(item.voice, item.text, outP, item.pitch, item.rate);
      await new Promise(r => setTimeout(r, 800));
    }
    const dur = getAudioDuration(outP);
    console.log(` -> Duração: ${dur}s`);
    generatedFiles.push({ ...item, file: outP, dur });
  }

  fs.writeFileSync(path.join(audioDir, 'audio_metadata_babel.json'), JSON.stringify(generatedFiles, null, 2), 'utf8');
  console.log('\n[SUCESSO] Todas as 22 falas de A Torre de Babel foram sintetizadas com perfeição!');
}

buildAllAudio().catch(console.error);
