import fs from 'fs';
import path from 'path';
import * as sdk from 'microsoft-cognitiveservices-speech-sdk';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegStatic from 'ffmpeg-static';
import ffprobeStatic from 'ffprobe-static';
import { CREATION_SCENES } from './src/data/creationScript';
import dotenv from 'dotenv';

dotenv.config();
ffmpeg.setFfmpegPath(ffmpegStatic);
ffmpeg.setFfprobePath(ffprobeStatic.path);

const AZURE_KEY = process.env.AZURE_SPEECH_KEY!;
const AZURE_REGION = process.env.AZURE_SPEECH_REGION!;

// User uploaded SFX
const SFX = {
  water: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\.user_uploaded\\uploaded_media_0_1789144926865.mp3',
  earthquake: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\.user_uploaded\\uploaded_media_1_1789144926865.mp3',
  trumpet: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\.user_uploaded\\uploaded_media_2_1789144926865.mp3',
  fanfare: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\.user_uploaded\\uploaded_media_3_1789144926865.mp3',
  tension: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\.user_uploaded\\uploaded_media_4_1789144926865.mp3',
};

// 11 images
const images = [
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_01_luz_1789136242445.jpg',
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_02_ceu_1789136253520.jpg',
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_03_terra_1789136265430.jpg',
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_04_plantas_1789136277274.jpg',
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_05_sol_lua_1789136318506.jpg',
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_06_peixes_1789136328460.jpg',
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_07_passaros_1789136339830.jpg',
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_08_animais_1789136352027.jpg',
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_09_domesticos_1789136429048.jpg',
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_10_homem_1789136440744.jpg',
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_11_mulher_1789136451251.jpg'
];

const TEMP_DIR = './.temp_sync';
if (!fs.existsSync(TEMP_DIR)) fs.mkdirSync(TEMP_DIR);

function getVoice(character: string) {
  if (character === 'deus') return 'pt-BR-AntonioNeural';
  if (character === 'child') return 'pt-BR-BrendaNeural'; // or leticia
  return 'pt-BR-JulioNeural'; // narrator
}

async function generateTTS(text: string, voiceName: string, outputFile: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const speechConfig = sdk.SpeechConfig.fromSubscription(AZURE_KEY, AZURE_REGION);
    speechConfig.speechSynthesisVoiceName = voiceName;
    const audioConfig = sdk.AudioConfig.fromAudioFileOutput(outputFile);
    const synthesizer = new sdk.SpeechSynthesizer(speechConfig, audioConfig);

    // Apply basic prosody
    let ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="pt-BR">
      <voice name="${voiceName}">
        <prosody rate="0.95">${text}</prosody>
      </voice>
    </speak>`;

    if (voiceName.includes('Antonio')) {
      // God voice deeper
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

function getAudioDuration(file: string): Promise<number> {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(file, (err, metadata) => {
      if (err) reject(err);
      else resolve(metadata.format.duration || 0);
    });
  });
}

async function mixAudio(main: string, sfx: string | null, output: string): Promise<void> {
  if (!sfx) {
    fs.copyFileSync(main, output);
    return;
  }
  return new Promise((resolve, reject) => {
    ffmpeg()
      .input(main)
      .input(sfx)
      .complexFilter([
        '[1:a]volume=0.5[sfx]',
        '[0:a][sfx]amix=inputs=2:duration=first:dropout_transition=2[outa]'
      ])
      .outputOptions(['-map [outa]', '-c:a libmp3lame', '-ar 44100', '-ac 2', '-q:a 2'])
      .save(output)
      .on('end', () => resolve())
      .on('error', reject);
  });
}

async function run() {
  console.log('1. Generando Áudios por Cena e Extraindo Duração Exata...');
  const sceneAudioFiles: string[] = [];
  const sceneDurations: number[] = [];

  for (let sIndex = 0; sIndex < CREATION_SCENES.length; sIndex++) {
    const scene = CREATION_SCENES[sIndex];
    if (!scene) continue;
    const sceneNum = scene.sceneNumber;
    console.log(`Processando Cena ${sceneNum}: ${scene.title}...`);
    
    const finalSceneAudio = path.join(TEMP_DIR, `scene_${sceneNum}_final.mp3`);
    
    if (!fs.existsSync(finalSceneAudio)) {
      let blockPaths: string[] = [];
      for (let lIndex = 0; lIndex < scene.lines.length; lIndex++) {
        const line = scene.lines[lIndex];
        const blockFile = path.join(TEMP_DIR, `s${sceneNum}_l${lIndex}.mp3`);
        
        if (line.pauseType === 'PAUSA' && line.pauseSeconds) {
          await createSilence(line.pauseSeconds, blockFile);
        } else {
          await generateTTS(line.text, getVoice(line.character), blockFile);
        }
        blockPaths.push(blockFile);
      }
      
      // Concatenate all blocks in this scene
      const sceneConcatFile = path.join(TEMP_DIR, `scene_${sceneNum}_raw.mp3`);
      await new Promise((res, rej) => {
        const f = ffmpeg();
        blockPaths.forEach(b => f.input(b));
        f.complexFilter([`concat=n=${blockPaths.length}:v=0:a=1[outa]`])
         .outputOptions(['-map [outa]', '-c:a libmp3lame'])
         .save(sceneConcatFile)
         .on('end', res).on('error', rej);
      });

      // Mix SFX if needed
      let sfxToMix = null;
      if (sceneNum === 1) sfxToMix = SFX.tension;
      if (sceneNum === 2) sfxToMix = SFX.trumpet;
      if (sceneNum === 4) sfxToMix = SFX.earthquake;
      if (sceneNum === 6) sfxToMix = SFX.water;
      if (sceneNum === 9) sfxToMix = SFX.fanfare;

      await mixAudio(sceneConcatFile, sfxToMix, finalSceneAudio);
    }
    
    sceneAudioFiles.push(finalSceneAudio);
    
    // Measure exact duration
    const dur = await getAudioDuration(finalSceneAudio);
    sceneDurations.push(dur);
    console.log(`Cena ${sceneNum} duração exata: ${dur} segundos`);
  }

  // Combine all audio into the FINAL master audio track!
  console.log('2. Juntando as faixas de áudio no Master Mix...');
  const masterAudio = path.join(TEMP_DIR, 'master_audio_synced.mp3');
  await new Promise((res, rej) => {
    const f = ffmpeg();
    sceneAudioFiles.forEach(b => f.input(b));
    f.complexFilter([`concat=n=${sceneAudioFiles.length}:v=0:a=1[outa]`])
     .outputOptions(['-map [outa]', '-c:a libmp3lame'])
     .save(masterAudio)
     .on('end', res).on('error', rej);
  });

  console.log('3. Gerando Vídeo com Sincronia de Milissegundos e Movimento de Câmera...');
  // 13 images corresponding exactly to the 13 scenes (1-to-1 mapping)
  const finalImages = [
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\scene_01_darkness_1789171541479.jpg', // Scene 1
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_01_luz_1789136242445.jpg',     // Scene 2
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\scene_03_firmament_1789407945691.jpg', // Scene 3
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_04_plantas_1789136277274.jpg', // Scene 4
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_05_sol_lua_1789136318506.jpg', // Scene 5
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\scene_06_fish_birds_1789407997718.jpg',  // Scene 6
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_08_animais_1789136352027.jpg', // Scene 7
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\scene_08_adam_eve_1789408058119.jpg',   // Scene 8
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\scene_09_perfect_1789218259283.jpg',// Scene 9
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\scene_10_rest_1789218293371.jpg',   // Scene 10
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\scene_11_kids_1789218337415.jpg',   // Scene 11
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\scene_12_outro_1789218382266.jpg',  // Scene 12
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\scene_12_outro_1789218382266.jpg'   // Scene 12 Assinatura (reusing outro image)
  ];

  let filterComplex = '';
  let concatInputs = '';
  const fps = 25;
  const commandV = ffmpeg();

  finalImages.forEach((img, index) => {
    commandV.input(img);
    // Directly use the exact duration of the corresponding scene
    const duration = sceneDurations[index] || 5; 
    const frames = Math.floor(duration * fps);
    const filter = `[${index}:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,zoompan=z='min(zoom+0.0005,1.5)':d=${frames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1920x1080,framerate=${fps}[v${index}];`;
    filterComplex += filter;
    concatInputs += `[v${index}]`;
  });

  filterComplex += `${concatInputs}concat=n=${finalImages.length}:v=1:a=0[outv]`;

  const outputFile = 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\Filme_A_Criacao_V5_FINAL.mp4';

  commandV
    .input(masterAudio)
    .complexFilter(filterComplex)
    .outputOptions([
      '-map [outv]',
      `-map ${finalImages.length}:a`,
      '-c:v libx264',
      '-pix_fmt yuv420p',
      '-c:a aac',
      '-shortest'
    ])
    .save(outputFile)
    .on('end', () => {
      console.log('Vídeo V3 gerado com sucesso!', outputFile);
    })
    .on('error', (err) => console.error('Error no video:', err));
}

run().catch(console.error);
