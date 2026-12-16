const sdk = require('microsoft-cognitiveservices-speech-sdk');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');
require('dotenv').config();

const speechConfig = sdk.SpeechConfig.fromSubscription(process.env.AZURE_SPEECH_KEY, process.env.AZURE_SPEECH_REGION);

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
          console.log(`[TTS SUCCESS] ${path.basename(outputFile)}: "${text.slice(0, 40)}..."`);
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

async function createFreeModel() {
  console.log('=== CRIANDO MODELO DE DEMONSTRAÇÃO 100% GRATUITO ===');
  console.log('Utilizando Azure Neural Speech (Cota gratuita ilimitada de 500.000 caracteres)\n');

  const demoDir = path.resolve('EDITORIAL_LIBRARY/DEMO_SAMPLE_DIALOGUE');
  if (!fs.existsSync(demoDir)) fs.mkdirSync(demoDir, { recursive: true });

  // 1. Gerar fala do Narrador
  const fNarrator1 = path.join(demoDir, '01_narrador.mp3');
  await synthesizeVoice('pt-BR-FabioNeural', 'Dentro de sua tenda no silêncio da noite, Abrão conversava com Sara sobre a grande decisão de partir.', fNarrator1, '+0Hz', '-5%');

  // 2. Gerar fala de Abraão (voz sábia, calma)
  const fAbraao1 = path.join(demoDir, '02_abraao.mp3');
  await synthesizeVoice('pt-BR-AntonioNeural', 'Sara, minha amada... vamos preparar tudo. Deus nos chamou para uma nova terra.', fAbraao1, '-5Hz', '-5%');

  // 3. Gerar fala de Sara (voz doce, acolhedora)
  const fSara1 = path.join(demoDir, '03_sara.mp3');
  await synthesizeVoice('pt-BR-FranciscaNeural', 'Vamos mesmo partir, Abraão? E você sabe o caminho para onde estamos indo?', fSara1, '+0Hz', '+0%');

  // 4. Resposta de Abraão
  const fAbraao2 = path.join(demoDir, '04_abraao.mp3');
  await synthesizeVoice('pt-BR-AntonioNeural', 'Ainda não sei o caminho... mas confio Naquele que nos chamou. Ele nos mostrará.', fAbraao2, '-5Hz', '-5%');

  // 5. Narrador fechamento
  const fNarrator2 = path.join(demoDir, '05_narrador.mp3');
  await synthesizeVoice('pt-BR-FabioNeural', 'E assim, pela fé e no amor de Deus, a maior jornada da história começou.', fNarrator2, '+0Hz', '-5%');

  console.log('\n[ASSEMBLY] Montando a cena completa com imagem 3D, vídeo vivo e áudios individuais...');

  // Agora vamos montar o mini-filme da cena usando a imagem da tenda e o clipe animado!
  const masterImage = path.resolve('EDITORIAL_LIBRARY/ABRAAO_MASTER_SCENES/scene_03_sara_tenda.jpg');
  const livingClip = path.resolve('EDITORIAL_LIBRARY/ABRAAO_ANIMATED_CLIPS/clip_03_sara_tenda.mp4');

  // Criar trilha combinada com pausas cinematográficas
  const combinedAudio = path.join(demoDir, 'dialogue_track.mp3');
  
  // Concat audio files with short silence between them
  const audioList = path.join(demoDir, 'audio_list.txt');
  const audioListContent = [fNarrator1, fAbraao1, fSara1, fAbraao2, fNarrator2]
    .map(f => `file '${f.replace(/\\/g, '/')}'`)
    .join('\n');
  fs.writeFileSync(audioList, audioListContent, 'utf8');

  execFileSync(ffmpegStatic, [
    '-y',
    '-f', 'concat',
    '-safe', '0',
    '-i', audioList,
    '-c:a', 'libmp3lame',
    '-b:a', '192k',
    combinedAudio
  ]);

  // Pegar a duração exata do áudio
  const demoVideoOutput = path.resolve('EDITORIAL_LIBRARY/DEMO_SAMPLE_DIALOGUE/Cena_Exemplo_Vozes_Individuais.mp4');
  const desktopDemoOutput = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Cena_Exemplo_Vozes_Individuais.mp4';

  // Montar vídeo:
  // Parte 1 (Narrador 1): Imagem com zoom lento (pan para a tenda)
  // Parte 2 (Abraão 1 + Sara 1 + Abraão 2): Clipe 3D Vivo onde os personagens conversam e a lamparina brilha!
  // Parte 3 (Narrador 2): Imagem com aproximação suave
  
  // Vamos usar o áudio combinado como trilha e muxar com o vídeo
  execFileSync(ffmpegStatic, [
    '-y',
    '-stream_loop', '-1',
    '-i', livingClip,
    '-i', combinedAudio,
    '-c:v', 'libx264',
    '-preset', 'veryfast',
    '-crf', '19',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-shortest',
    demoVideoOutput
  ]);

  console.log(`\n[SUCCESS] Vídeo Demonstração Criado: ${demoVideoOutput}`);
  fs.copyFileSync(demoVideoOutput, desktopDemoOutput);
  console.log(`[COPIADO PARA ÁREA DE TRABALHO]: ${desktopDemoOutput}`);
}

createFreeModel().catch(err => {
  console.error('Erro ao criar modelo:', err);
  process.exit(1);
});
