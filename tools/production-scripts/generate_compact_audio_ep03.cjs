const sdk = require('microsoft-cognitiveservices-speech-sdk');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');
require('dotenv').config();

const speechConfig = sdk.SpeechConfig.fromSubscription(process.env.AZURE_SPEECH_KEY, process.env.AZURE_SPEECH_REGION);
speechConfig.speechSynthesisOutputFormat = sdk.SpeechSynthesisOutputFormat.Audio16Khz128KBitRateMonoMp3;

const audioDir = path.resolve('EDITORIAL_LIBRARY/COMPACT_AUDIO_NOE');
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
  console.log('=== GERANDO ROTEIRO DRAMATIZADO: A ARCA DE NOE (AZURE TTS) ===\n');

  const lines = [
    // ATO 1: O Chamado no Meio da Tempestade (Cena 1)
    { id: 'c01_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Em um mundo onde as pessoas haviam esquecido o amor e a bondade, havia um homem fiel que andava em amizade sincera com o Criador. O seu nome era Noé.' },
    { id: 'c01_deus', voice: 'pt-BR-NicolauNeural', pitch: '-3Hz', rate: '-5%', text: 'Noé, meu amigo fiel... Eu renovarei a terra através de um recomeço. Mas você e sua família encontrarão refúgio no Meu amor.' },
    { id: 'c01_noe', voice: 'pt-BR-FabioNeural', pitch: '-2Hz', rate: '-3%', text: 'Eis-me aqui, Senhor meu Deus. O que queres que eu faça?' },

    // ATO 2: O Projeto da Grande Arca (Cena 2)
    { id: 'c02_deus', voice: 'pt-BR-NicolauNeural', pitch: '-3Hz', rate: '-5%', text: 'Construa uma grande arca de madeira de cipreste. Faça nela compartimentos seguros e revista-a com cuidado para abrigar a vida.' },
    { id: 'c02_noe', voice: 'pt-BR-FabioNeural', pitch: '-2Hz', rate: '-2%', text: 'Minha amada esposa, Deus nos deu uma grande missão! Uma arca imensa para proteger nossa família e as criaturas da terra.' },
    { id: 'c02_esposa', voice: 'pt-BR-FranciscaNeural', pitch: '+1Hz', rate: '-2%', text: 'Se o Senhor falou com você, Noé, nós confiaremos Nele de todo o coração! Vamos começar o trabalho juntos.' },

    // ATO 3: A Construção e a Fé (Cena 3)
    { id: 'c03_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Dia após dia, Noé e seus filhos trabalharam com dedicação. Cortaram madeiras, ergueram vigas gigantescas e mantiveram a fé inabalável, mesmo quando muitos zombavam.' },
    { id: 'c03_noe', voice: 'pt-BR-FabioNeural', pitch: '-2Hz', rate: '-2%', text: 'Força, meus filhos! Cada tábua colocada com amor é um ato de confiança nas promessas do nosso Deus!' },

    // ATO 4: A Marcha dos Animais em Pares (Cena 4)
    { id: 'c04_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'E então, algo extraordinário aconteceu! Guiados pelo próprio Deus, animais de todas as espécies vieram caminhando em pares: leões mansos, girafas elegantes, elefantes e aves de todas as cores!' },
    { id: 'c04_noe', voice: 'pt-BR-FabioNeural', pitch: '-2Hz', rate: '-2%', text: 'Vejam que maravilha! O Senhor mesmo os trouxe até nós! Entrem todos com calma e segurança!' },

    // ATO 5: A Família Entra e Deus Fecha a Porta (Cena 5)
    { id: 'c05_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Noé, sua esposa, seus filhos e suas noras subiram a rampa da arca.' },
    { id: 'c05_deus', voice: 'pt-BR-NicolauNeural', pitch: '-3Hz', rate: '-5%', text: 'Entrem em paz, Meus filhos. O Meu cuidado eterno guardará vocês.' },
    { id: 'c05_narrador_porta', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'E com a Sua própria mão de luz e proteção, o Senhor Deus fechou a pesada porta da arca pelo lado de fora.' },

    // ATO 6: A Grande Tempestade e a Segurança (Cena 6)
    { id: 'c06_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'As fontes das profundezas se romperam e chuvas torrenciais caíram sobre a terra por quarenta dias e quarenta noites. Mas sobre as ondas mais altas, a arca flutuava segura, guardada pelo Pai Celestial.' },
    { id: 'c06_noe', voice: 'pt-BR-FabioNeural', pitch: '-2Hz', rate: '-3%', text: 'Não tenham medo! A tempestade pode ser forte lá fora, mas o amor de Deus é a nossa fortaleza inabalável!' },

    // ATO 7: A Espera e a Pomba (Cena 7)
    { id: 'c07_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'O vento de Deus soprou e as águas começaram a recuar lentamente. Da janela no topo da arca, Noé olhava o horizonte buscando sinais de terra seca.' },
    { id: 'c07_noe', voice: 'pt-BR-FabioNeural', pitch: '-2Hz', rate: '-2%', text: 'Voe, pombinha querida... Vá e veja se a vida já está brotando de novo sobre as montanhas!' },

    // ATO 8: O Ramo de Oliveira e a Esperança (Cena 8)
    { id: 'c08_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'Ao entardecer, ouviu-se o bater de asas suaves. A pomba branca voltou, pousando com carinho nas mãos de Noé!' },
    { id: 'c08_esposa', voice: 'pt-BR-FranciscaNeural', pitch: '+1Hz', rate: '-1%', text: 'Noé, olhe o que ela traz no bico! É um ramo verde de oliveira! As árvores voltaram a florescer!' },
    { id: 'c08_noe', voice: 'pt-BR-FabioNeural', pitch: '-2Hz', rate: '-2%', text: 'Louvado seja o Senhor! A esperança renasceu e a terra está pronta para nos receber!' },

    // ATO 9: A Saída da Arca no Monte Ararate (Cena 9)
    { id: 'c09_deus', voice: 'pt-BR-NicolauNeural', pitch: '-3Hz', rate: '-5%', text: 'Saiam da arca, você, sua família e todos os seres vivos. Espalhem-se pela terra com alegria e multipliquem a vida!' },
    { id: 'c09_narrador', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'A grande rampa se abriu sob a luz dourada do sol! Os animais correram e pularam de alegria pelos campos verdes e perfumados do Monte Ararate.' },

    // ATO 10: O Altar e a Aliança do Arco-Íris (Cena 10)
    { id: 'c10_noe', voice: 'pt-BR-FabioNeural', pitch: '-2Hz', rate: '-3%', text: 'Com o coração transbordando de gratidão, erguemos este altar ao Senhor que nos guardou em cada momento!' },
    { id: 'c10_deus', voice: 'pt-BR-NicolauNeural', pitch: '-3Hz', rate: '-5%', text: 'Coloquei o Meu arco-íris nas nuvens. Ele será o sinal eterno da Minha aliança de paz e amor com toda a criação.' },
    { id: 'c10_narrador_fim', voice: 'pt-BR-AntonioNeural', pitch: '+0Hz', rate: '-4%', text: 'E assim, sob as cores radiantes do arco-íris de Deus, um novo mundo começou, lembrando a todas as crianças que quem confia no Senhor nunca está sozinho.' }
  ];

  const generatedFiles = [];
  for (const item of lines) {
    const outP = path.join(audioDir, `${item.id}.mp3`);
    await synthesizeVoice(item.voice, item.text, outP, item.pitch, item.rate);
    const dur = getAudioDuration(outP);
    console.log(` -> Duração: ${dur}s`);
    generatedFiles.push({ ...item, file: outP, dur });
  }

  // Salvar metadados com as durações exatas
  fs.writeFileSync(path.join(audioDir, 'audio_metadata_noe.json'), JSON.stringify(generatedFiles, null, 2), 'utf8');
  console.log('\n[SUCESSO] Todas as 22 falas de Noé foram sintetizadas com perfeição!');
}

buildAllAudio().catch(console.error);
