import fs from 'fs';
import path from 'path';
import * as sdk from 'microsoft-cognitiveservices-speech-sdk';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegStatic from 'ffmpeg-static';
import ffprobeStatic from 'ffprobe-static';
import { CREATION_SCENES } from './src/data/creationScript';
import dotenv from 'dotenv';

dotenv.config();
// @ts-ignore
ffmpeg.setFfmpegPath(ffmpegStatic);
ffmpeg.setFfprobePath(ffprobeStatic.path);

const AZURE_KEY = process.env.AZURE_SPEECH_KEY!;
const AZURE_REGION = process.env.AZURE_SPEECH_REGION!;

// Special Audio Assets
const AUDIO_ASSETS = {
  intro: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\.user_uploaded\\uploaded_media_1789059462663.mp3',
  transSfx: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\.user_uploaded\\uploaded_media_1789057626719.mp3',
  bgm: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\.user_uploaded\\uploaded_media_1789051021383.mp3',
  outro: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\.user_uploaded\\uploaded_media_4_1789054021541.mp3',
};

// User uploaded SFX
const SFX = {
  water: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\.user_uploaded\\uploaded_media_0_1789144926865.mp3',
  earthquake: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\.user_uploaded\\uploaded_media_1_1789144926865.mp3',
  trumpet: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\.user_uploaded\\uploaded_media_2_1789144926865.mp3',
  fanfare: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\.user_uploaded\\uploaded_media_3_1789144926865.mp3',
  tension: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\.user_uploaded\\uploaded_media_4_1789144926865.mp3',
};

const TEMP_DIR = './.temp_master';
if (!fs.existsSync(TEMP_DIR)) fs.mkdirSync(TEMP_DIR);

function getAudioDuration(file: string): Promise<number> {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(file, (err, metadata) => {
      if (err) reject(err);
      else resolve(metadata.format.duration || 0);
    });
  });
}

function getVoice(character: string) {
  if (character === 'deus') return 'pt-BR-AntonioNeural';
  if (character === 'child') return 'pt-BR-BrendaNeural';
  return 'pt-BR-JulioNeural';
}

async function generateTTS(text: string, voiceName: string, outputFile: string): Promise<void> {
  if (fs.existsSync(outputFile)) return;
  return new Promise((resolve, reject) => {
    const speechConfig = sdk.SpeechConfig.fromSubscription(AZURE_KEY, AZURE_REGION);
    speechConfig.speechSynthesisVoiceName = voiceName;
    const audioConfig = sdk.AudioConfig.fromAudioFileOutput(outputFile);
    const synthesizer = new sdk.SpeechSynthesizer(speechConfig, audioConfig);

    let ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="pt-BR">
      <voice name="${voiceName}">
        <prosody rate="0.95">${text}</prosody>
      </voice>
    </speak>`;

    if (voiceName.includes('Antonio')) {
      ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="pt-BR">
        <voice name="${voiceName}">
          <prosody rate="0.9" pitch="-10%">${text}</prosody>
        </voice>
      </speak>`;
    }

    synthesizer.speakSsmlAsync(
      ssml,
      result => {
        synthesizer.close();
        if (result.reason === sdk.ResultReason.SynthesizingAudioCompleted) {
          resolve();
        } else {
          reject(result.errorDetails);
        }
      },
      error => {
        synthesizer.close();
        reject(error);
      }
    );
  });
}

async function createSilence(durationSec: number, outputFile: string): Promise<void> {
  if (fs.existsSync(outputFile)) return;
  return new Promise((resolve, reject) => {
    ffmpeg()
      .input('anullsrc')
      .inputFormat('lavfi')
      .duration(durationSec)
      .outputOptions(['-c:a libmp3lame', '-ar 44100', '-ac 2', '-q:a 2'])
      .save(outputFile)
      .on('end', () => resolve())
      .on('error', reject);
  });
}

async function mixAudio(main: string, sfx: string | null, output: string): Promise<void> {
  if (fs.existsSync(output)) return;
  if (!sfx) {
    fs.copyFileSync(main, output);
    return;
  }
  return new Promise((resolve, reject) => {
    ffmpeg()
      .input(main)
      .input(sfx)
      .complexFilter([
        '[1:a]volume=0.45[sfx]',
        '[0:a][sfx]amix=inputs=2:duration=first:dropout_transition=2[outa]'
      ])
      .outputOptions(['-map [outa]', '-c:a libmp3lame', '-ar 44100', '-ac 2', '-q:a 2'])
      .save(output)
      .on('end', () => resolve())
      .on('error', reject);
  });
}

async function run() {
  console.log('🎬 INICIANDO MASTER PROTÓTIPO: VÍDEO COMPLETO CINEMÁTICO');

  // 1. Preparar Intro (Vinheta + Transição de Voz + Efeito)
  const transitionVoiceFile = path.join(TEMP_DIR, 'transition_voice.mp3');
  console.log('1. Gerando locução da transição inicial...');
  await generateTTS('Olá meus amiguinhos! Vamos juntos descobrir a história: A Criação!', 'pt-BR-AntonioNeural', transitionVoiceFile);

  const introConcatFile = path.join(TEMP_DIR, 'intro_complete.mp3');
  if (!fs.existsSync(introConcatFile)) {
    console.log('   Juntando vinheta de abertura + saudação + efeito...');
    await new Promise((res, rej) => {
      ffmpeg()
        .input(AUDIO_ASSETS.intro)
        .input(transitionVoiceFile)
        .input(AUDIO_ASSETS.transSfx)
        .complexFilter(['[0:a][1:a][2:a]concat=n=3:v=0:a=1[outa]'])
        .outputOptions(['-map [outa]', '-c:a libmp3lame'])
        .save(introConcatFile)
        .on('end', res).on('error', rej);
    });
  }
  const introDuration = await getAudioDuration(introConcatFile);
  console.log(`✅ Abertura oficial pronta! Duração: ${introDuration.toFixed(2)}s`);

  // 2. Processar Cenas do Roteiro (com SFX específicos)
  console.log('2. Processando cenas do roteiro bíblico...');
  const sceneAudioFiles: string[] = [];
  const sceneDurations: number[] = [];

  for (let sIndex = 0; sIndex < CREATION_SCENES.length; sIndex++) {
    const scene = CREATION_SCENES[sIndex];
    if (!scene) continue;
    const sceneNum = scene.sceneNumber;

    const finalSceneAudio = path.join(TEMP_DIR, `scene_${sceneNum}_final.mp3`);
    if (!fs.existsSync(finalSceneAudio)) {
      let blockPaths: string[] = [];
      for (let lIndex = 0; lIndex < scene.lines.length; lIndex++) {
        const line = scene.lines[lIndex];
        const blockFile = path.join(TEMP_DIR, `s${sceneNum}_l${lIndex}.mp3`);

        const voiceFile = path.join(TEMP_DIR, `s${sceneNum}_l${lIndex}_voice.mp3`);
        await generateTTS(line.text, getVoice(line.character), voiceFile);
        blockPaths.push(voiceFile);

        if (line.pauseSeconds && line.pauseSeconds > 0) {
          const pauseFile = path.join(TEMP_DIR, `s${sceneNum}_l${lIndex}_pause.mp3`);
          await createSilence(Math.min(line.pauseSeconds, 1.2), pauseFile);
          blockPaths.push(pauseFile);
        }
      }

      const sceneConcatFile = path.join(TEMP_DIR, `scene_${sceneNum}_raw.mp3`);
      await new Promise((res, rej) => {
        const f = ffmpeg();
        blockPaths.forEach(b => f.input(b));
        f.complexFilter([`concat=n=${blockPaths.length}:v=0:a=1[outa]`])
         .outputOptions(['-map [outa]', '-c:a libmp3lame'])
         .save(sceneConcatFile)
         .on('end', res).on('error', rej);
      });

      let sfxToMix = null;
      if (sceneNum === 1) sfxToMix = SFX.tension;
      if (sceneNum === 2) sfxToMix = SFX.trumpet;
      if (sceneNum === 4) sfxToMix = SFX.earthquake;
      if (sceneNum === 6) sfxToMix = SFX.water;
      if (sceneNum === 9) sfxToMix = SFX.fanfare;

      await mixAudio(sceneConcatFile, sfxToMix, finalSceneAudio);
    }

    sceneAudioFiles.push(finalSceneAudio);
    const dur = await getAudioDuration(finalSceneAudio);
    sceneDurations.push(dur);
    console.log(`   Cena ${sceneNum} (${scene.title}): ${dur.toFixed(2)}s`);
  }

  // 3. Juntar Narração com a Trilha Orquestral de Fundo (BGM)
  console.log('3. Misturando história com trilha sonora de fundo (BGM)...');
  const storyConcatFile = path.join(TEMP_DIR, 'story_concat_raw.mp3');
  if (!fs.existsSync(storyConcatFile)) {
    await new Promise((res, rej) => {
      const f = ffmpeg();
      sceneAudioFiles.forEach(b => f.input(b));
      f.complexFilter([`concat=n=${sceneAudioFiles.length}:v=0:a=1[outa]`])
       .outputOptions(['-map [outa]', '-c:a libmp3lame'])
       .save(storyConcatFile)
       .on('end', res).on('error', rej);
    });
  }

  const storyWithBgmFile = path.join(TEMP_DIR, 'story_with_bgm.mp3');
  if (!fs.existsSync(storyWithBgmFile)) {
    await new Promise((res, rej) => {
      ffmpeg()
        .input(storyConcatFile)
        .input(AUDIO_ASSETS.bgm)
        .inputOptions(['-stream_loop', '-1'])
        .complexFilter([
          '[1:a]volume=0.12[bg]',
          '[0:a][bg]amix=inputs=2:duration=first:dropout_transition=2[outa]'
        ])
        .outputOptions(['-map [outa]', '-c:a libmp3lame', '-q:a', '2'])
        .save(storyWithBgmFile)
        .on('end', res).on('error', rej);
    });
  }

  // 4. Outro (Encerramento Oficial Completo)
  const outroDuration = await getAudioDuration(AUDIO_ASSETS.outro);
  console.log(`✅ Música de encerramento confirmada: ${outroDuration.toFixed(2)}s`);

  // 5. Juntar Faixa Master Final: [Abertura] + [História com BGM] + [Encerramento Oficial]
  console.log('5. Compilando Trilha Sonora Master Completa...');
  const finalMasterAudio = path.join(TEMP_DIR, 'master_cinematic_full.mp3');
  if (!fs.existsSync(finalMasterAudio)) {
    await new Promise((res, rej) => {
      ffmpeg()
        .input(introConcatFile)
        .input(storyWithBgmFile)
        .input(AUDIO_ASSETS.outro)
        .complexFilter(['[0:a][1:a][2:a]concat=n=3:v=0:a=1[outa]'])
        .outputOptions(['-map [outa]', '-c:a libmp3lame', '-ar', '44100', '-ac', '2', '-q:a', '2'])
        .save(finalMasterAudio)
        .on('end', res).on('error', rej);
    });
  }
  const totalAudioDuration = await getAudioDuration(finalMasterAudio);
  console.log(`🎉 Trilha Master Completa Pronta! Duração Total: ${totalAudioDuration.toFixed(2)}s (~${(totalAudioDuration/60).toFixed(1)} min)`);

  // 6. Mapeamento Visual Perfeito (1 Imagem para cada momento)
  console.log('6. Renderizando Vídeo com Movimento de Câmera Ken Burns...');

  const videoShots = [
    {
      img: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\scene_12_outro_1789218382266.jpg',
      duration: introDuration,
      label: 'Abertura Toon Tales Kids'
    },
    {
      img: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\scene_01_darkness_1789171541479.jpg',
      duration: sceneDurations[0],
      label: 'Cena 1: Antes de Tudo (Escuridão)'
    },
    {
      img: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_01_luz_1789136242445.jpg',
      duration: sceneDurations[1],
      label: 'Cena 2: Haja Luz!'
    },
    {
      img: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\scene_03_firmament_1789407945691.jpg',
      duration: sceneDurations[2],
      label: 'Cena 3: Firmamento (Sem barco)'
    },
    {
      img: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_04_plantas_1789136277274.jpg',
      duration: sceneDurations[3],
      label: 'Cena 4: A Terra Fica Verde'
    },
    {
      img: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_05_sol_lua_1789136318506.jpg',
      duration: sceneDurations[4],
      label: 'Cena 5: Sol, Lua e Estrelas'
    },
    {
      img: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\scene_06_fish_birds_1789407997718.jpg',
      duration: sceneDurations[5],
      label: 'Cena 6: Mares e Pássaros (Sem barco)'
    },
    {
      img: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_08_animais_1789136352027.jpg',
      duration: sceneDurations[6],
      label: 'Cena 7: Animais da Terra'
    },
    {
      img: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\scene_08_adam_eve_1789408058119.jpg',
      duration: sceneDurations[7],
      label: 'Cena 8: Adão e Eva (Oficial dos Cards)'
    },
    {
      img: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\scene_09_perfect_1789218259283.jpg',
      duration: sceneDurations[8],
      label: 'Cena 9: Muito Bom! (Criação Completa)'
    },
    {
      img: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\scene_10_rest_1789218293371.jpg',
      duration: sceneDurations[9],
      label: 'Cena 10: O Sétimo Dia (Descanso)'
    },
    {
      img: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\scene_11_kids_1789218337415.jpg',
      duration: sceneDurations[10],
      label: 'Cena 11: A Lição em Família'
    },
    {
      img: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\scene_09_perfect_1789218259283.jpg',
      duration: (sceneDurations[11] || 2.5) + (sceneDurations[12] || 2.5),
      label: 'Cena 12: Encerramento Narrativo'
    },
    {
      img: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\scene_12_outro_1789218382266.jpg',
      duration: outroDuration,
      label: 'Música de Encerramento e Créditos'
    }
  ];

  let filterComplex = '';
  let concatInputs = '';
  const fps = 25;
  const commandV = ffmpeg();

  videoShots.forEach((shot, index) => {
    commandV.input(shot.img);
    const frames = Math.floor(shot.duration * fps);
    const filter = `[${index}:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,zoompan=z='min(zoom+0.0004,1.4)':d=${frames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1920x1080,framerate=${fps}[v${index}];`;
    filterComplex += filter;
    concatInputs += `[v${index}]`;
    console.log(`   📸 [Shot ${index + 1}/${videoShots.length}] ${shot.label} -> ${shot.duration.toFixed(2)}s (${frames} frames)`);
  });

  filterComplex += `${concatInputs}concat=n=${videoShots.length}:v=1:a=0[outv]`;

  const outputFile = 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\Filme_A_Criacao_MASTER_PROTOTYPE.mp4';

  commandV
    .input(finalMasterAudio)
    .complexFilter(filterComplex)
    .outputOptions([
      '-map [outv]',
      `-map ${videoShots.length}:a`,
      '-c:v libx264',
      '-pix_fmt yuv420p',
      '-c:a aac',
      '-shortest'
    ])
    .save(outputFile)
    .on('start', (cmd) => console.log('FFmpeg iniciado:', cmd))
    .on('end', () => {
      console.log('\n🎉 VÍDEO MASTER PROTÓTIPO GERADO COM SUCESSO:', outputFile);
    })
    .on('error', (err) => console.error('Erro no FFmpeg:', err));
}

run().catch(console.error);
