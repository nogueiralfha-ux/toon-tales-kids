const sdk = require('microsoft-cognitiveservices-speech-sdk');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');
require('dotenv').config();

const speechConfig = sdk.SpeechConfig.fromSubscription(process.env.AZURE_SPEECH_KEY, process.env.AZURE_SPEECH_REGION);
speechConfig.speechSynthesisOutputFormat = sdk.SpeechSynthesisOutputFormat.Audio16Khz128KBitRateMonoMp3;

const audioDir = path.resolve('EDITORIAL_LIBRARY/COMPACT_AUDIO_ADAO');
if (!fs.existsSync(audioDir)) fs.mkdirSync(audioDir, { recursive: true });

function synthesizeVoice(voiceName, text, outputFile, pitch = '+0Hz', rate = '+0%') {
  return new Promise((resolve, reject) => {
    const audioConfig = sdk.AudioConfig.fromAudioFileOutput(outputFile);
    const synthesizer = new sdk.SpeechSynthesizer(speechConfig, audioConfig);
    const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="pt-BR">
      <voice name="${voiceName}">
        <prosody pitch="${pitch}" rate="${rate}">${text}</prosody>
      </voice>
    </speak>`;

    synthesizer.speakSsmlAsync(
      ssml,
      result => {
        synthesizer.close();
        if (result.reason === sdk.ResultReason.SynthesizingAudioCompleted) {
          console.log(`[TTS OK] ${path.basename(outputFile)}: "${text.slice(0, 35)}..."`);
          resolve(outputFile);
        } else {
          reject(new Error(result.errorDetails));
        }
      },
      err => {
        synthesizer.close();
        reject(err);
      }
    );
  });
}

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

async function buildAllAudio() {
  console.log('=== GERANDO ROTEIRO DRAMATIZADO COMPACTO DE ADÃO E EVA (AZURE TTS) ===');

  const lines = [
    // ATO 1: O Jardim do Éden (Cena 1)
    { id: 'c01_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'No princípio de tudo, Deus preparou um jardim de paz e beleza incomparável: o Jardim do Éden. Águas puras, árvores frondosas e flores perfumadas enchiam a terra de vida.' },

    // ATO 2: O Fôlego de Vida (Cena 2)
    { id: 'c02_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Do pó da terra, o Senhor formou o ser humano com infinito carinho paternal, e soprou em suas narinas o fôlego da vida.' },
    { id: 'c02_adao', voice: 'pt-BR-FabioNeural', pitch: '+2Hz', rate: '+0%', text: 'Senhor Deus... que lugar extraordinário! Obrigado pelo presente da vida!' },

    // ATO 3: Adão e os Animais (Cena 3)
    { id: 'c03_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Deus confiou a Adão a missão especial de cuidar da natureza e dar nome a todas as criaturas.' },
    { id: 'c03_adao', voice: 'pt-BR-FabioNeural', pitch: '+2Hz', rate: '+0%', text: 'Vocês serão as aves do céu, e você, o leãozinho manso! Mas... como seria maravilhoso ter alguém como eu para conversar.' },

    // ATO 4: A Criação de Eva (Cena 4)
    { id: 'c04_deus', voice: 'pt-BR-NicolauNeural', pitch: '-3Hz', rate: '-5%', text: 'Não é bom que o homem esteja só. Farei para ele uma ajudadora e companheira de amor.' },
    { id: 'c04_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Deus formou Eva com delicadeza e a apresentou a Adão, abençoando a união da primeira família.' },
    { id: 'c04_adao', voice: 'pt-BR-FabioNeural', pitch: '+2Hz', rate: '+0%', text: 'Ela é perfeita! É parte de mim!' },
    { id: 'c04_eva', voice: 'pt-BR-FranciscaNeural', pitch: '+1Hz', rate: '+0%', text: 'Olá, Adão! Vamos cuidar juntos deste lindo jardim!' },

    // ATO 5: Harmonia Plena (Cena 5)
    { id: 'c05_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Adão e Eva viviam em perfeita harmonia. Conversavam todos os dias com o Criador na brisa fresca do entardecer.' },
    { id: 'c05_deus', voice: 'pt-BR-NicolauNeural', pitch: '-3Hz', rate: '-5%', text: 'Desfrutem da criação com gratidão e amor no coração, Meus filhos.' },

    // ATO 6: A Árvore e o Mandamento (Cena 6)
    { id: 'c06_deus', voice: 'pt-BR-NicolauNeural', pitch: '-3Hz', rate: '-5%', text: 'Podem comer de todos os frutos saborosos. Apenas da árvore do conhecimento não comam, pois a obediência guardará seus corações em segurança.' },
    { id: 'c06_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'A instrução de Deus não era um castigo, mas uma cerca de carinho para proteger a vida.' },

    // ATO 7: A Escolha e a Queda (Cena 7)
    { id: 'c07_serpente', voice: 'pt-BR-DonatoNeural', pitch: '+4Hz', rate: '-6%', text: 'Será mesmo que Deus proibiu vocês de comerem? Provem deste fruto... e serão sábios como Ele.' },
    { id: 'c07_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Eva deu ouvidos à dúvida. Olhou para o fruto proibido, comeu, e ofereceu também a Adão, que aceitou.' },
    { id: 'c07_adao', voice: 'pt-BR-FabioNeural', pitch: '+0Hz', rate: '-5%', text: 'Eva... o que nós fizemos?...' },

    // ATO 8: O Medo e o Esconderijo (Cena 8)
    { id: 'c08_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Pela primeira vez na história, o medo e a culpa entraram no coração humano.' },
    { id: 'c08_deus', voice: 'pt-BR-NicolauNeural', pitch: '-2Hz', rate: '-5%', text: 'Adão... onde você está?' },
    { id: 'c08_adao', voice: 'pt-BR-FabioNeural', pitch: '+0Hz', rate: '-5%', text: 'Ouvi a Tua voz no jardim... e tive medo, por isso me escondi.' },

    // ATO 9: A Saída e o Cuidado de Deus (Cena 9)
    { id: 'c09_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'A desobediência trouxe dor, e eles precisaram deixar o jardim. Mas o amor de Deus nunca os desamparou.' },
    { id: 'c09_deus', voice: 'pt-BR-NicolauNeural', pitch: '-3Hz', rate: '-5%', text: 'Eu mesmo fiz vestimentas para acolher e aquecer vocês nessa nova caminhada.' },

    // ATO 10: A Promessa e o Futuro (Cena 10)
    { id: 'c10_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Deus lhes deu a maior promessa de todas: um dia, um Salvador nasceria para vencer o mal e restaurar o paraíso!' },
    { id: 'c10_eva', voice: 'pt-BR-FranciscaNeural', pitch: '+1Hz', rate: '-3%', text: 'Deus ainda está conosco, Adão. Há um futuro de esperança à nossa frente!' },
    { id: 'c10_narrador_fim', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'E assim, de mãos dadas e protegidos pelo amor infinito do Pai, Adão e Eva seguiram com fé rumo ao novo amanhecer.' }
  ];

  const generatedFiles = [];
  for (const item of lines) {
    const outP = path.join(audioDir, `${item.id}.mp3`);
    await synthesizeVoice(item.voice, item.text, outP, item.pitch, item.rate);
    const dur = getAudioDuration(outP);
    console.log(` -> Duração: ${dur}s`);
    generatedFiles.push({ ...item, file: outP, dur });
  }

  // Save metadata
  fs.writeFileSync(path.join(audioDir, 'audio_metadata.json'), JSON.stringify(generatedFiles, null, 2), 'utf8');
  console.log('\nTodos os áudios gerados com sucesso!');
}

buildAllAudio().catch(console.error);
