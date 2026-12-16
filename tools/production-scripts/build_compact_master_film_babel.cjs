const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

console.log('=== PRODUCAO CINEMATOGRAFICA DO FILME: A TORRE DE BABEL ===');
console.log('=== DURAÇÃO: ~3m30s | 10 ATOS CANONICOS | FULL HD 1080p ===\n');

const scenesDir = path.resolve('EDITORIAL_LIBRARY/BABEL_MASTER_SCENES');
const audioDir = path.resolve('EDITORIAL_LIBRARY/COMPACT_AUDIO_BABEL');
const tempDir = path.resolve('EDITORIAL_LIBRARY/TEMP_COMPACT_FILM_BABEL');
if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

const outputFile = path.resolve('EDITORIAL_LIBRARY/Filme_A_Torre_de_Babel.mp4');
const desktopPath1 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Filme_A_Torre_de_Babel.mp4';
const desktopPath2 = 'C:\\Users\\lucia\\Desktop\\Filme_A_Torre_de_Babel.mp4';

// 10 Canonical Image Assets
const img01 = path.join(scenesDir, '01_uma_so_lingua.jpg');
const img02 = path.join(scenesDir, '02_tijolos_queimados.jpg');
const img03 = path.join(scenesDir, '03_plano_torre.jpg');
const img04 = path.join(scenesDir, '04_construcao_torre.jpg');
const img05 = path.join(scenesDir, '05_olhar_deus.jpg');
const img06 = path.join(scenesDir, '06_confusao_linguas.jpg');
const img07 = path.join(scenesDir, '07_parada_obras.jpg');
const img08 = path.join(scenesDir, '08_dispersao_povos.jpg');
const img09 = path.join(scenesDir, '09_licao_humildade.jpg');
const img10 = path.join(scenesDir, '10_povos_unidos_deus.jpg');

// 22 Cinematic Shots Specification
const SHOTS = [
  // ATO 1: Uma Só Língua (22.7s)
  {
    id: 'shot_01a_uma_so_lingua',
    file: img01, dur: 13.5, audio: path.join(audioDir, 'c01_narrador.mp3'), leadIn: 0.6,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Toda a humanidade falava a mesma língua'
  },
  {
    id: 'shot_01b_planicie_sinear',
    file: img01, dur: 9.2, audio: path.join(audioDir, 'c01_narrador_vale.mp3'), leadIn: 0.5,
    zs: '1.06', ze: '1.14', cx: 'iw*0.4', cy: 'ih*0.55', label: 'Narrador: A planície fértil de Sinear'
  },

  // ATO 2: O Segredo dos Tijolos (23.5s)
  {
    id: 'shot_02a_lider_tijolos',
    file: img02, dur: 14.5, audio: path.join(audioDir, 'c02_lider.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.48', label: 'Líder: Moldaremos tijolos e os queimaremos no fogo'
  },
  {
    id: 'shot_02b_trabalhador_betume',
    file: img02, dur: 9.0, audio: path.join(audioDir, 'c02_trabalhador.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.16', cx: 'iw*0.6', cy: 'ih*0.52', label: 'Trabalhador: Resistência e betume para colar'
  },

  // ATO 3: O Grande Plano e o Orgulho (18.8s)
  {
    id: 'shot_03a_lider_plano',
    file: img03, dur: 11.0, audio: path.join(audioDir, 'c03_lider.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.45', label: 'Líder: Construamos uma torre cujo topo alcance os céus'
  },
  {
    id: 'shot_03b_povo_apoia',
    file: img03, dur: 7.8, audio: path.join(audioDir, 'c03_povo.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.16', cx: 'iw*0.55', cy: 'ih*0.5', label: 'Povo: Seremos poderosos e nunca nos espalharemos'
  },

  // ATO 4: A Construção Monumental (21.1s)
  {
    id: 'shot_04a_narrador_construcao',
    file: img04, dur: 11.5, audio: path.join(audioDir, 'c04_narrador.mp3'), leadIn: 0.6,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Milhares de trabalhadores na torre'
  },
  {
    id: 'shot_04b_trabalhador_orgulho',
    file: img04, dur: 9.6, audio: path.join(audioDir, 'c04_trabalhador.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.45', cy: 'ih*0.45', label: 'Trabalhador: Nada deterá o poder de nossas mãos'
  },

  // ATO 5: O Olhar de Deus (21.5s)
  {
    id: 'shot_05a_narrador_deus_desce',
    file: img05, dur: 7.0, audio: path.join(audioDir, 'c05_narrador.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.07', cx: 'iw*0.5', cy: 'ih*0.45', label: 'Narrador: O Senhor desce para contemplar a cidade'
  },
  {
    id: 'shot_05b_deus_julga_orgulho',
    file: img05, dur: 14.5, audio: path.join(audioDir, 'c05_deus.mp3'), leadIn: 0.5,
    zs: '1.05', ze: '1.14', cx: 'iw*0.5', cy: 'ih*0.35', label: 'Deus: O orgulho encheu seus corações'
  },

  // ATO 6: A Confusão das Línguas (32.0s)
  {
    id: 'shot_06a_deus_confunde',
    file: img06, dur: 7.5, audio: path.join(audioDir, 'c06_deus.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.06', cx: 'iw*0.5', cy: 'ih*0.4', label: 'Deus: Vamos confundir a sua linguagem'
  },
  {
    id: 'shot_06b_pedreiro_massa',
    file: img06, dur: 6.0, audio: path.join(audioDir, 'c06_trabalhador1.mp3'), leadIn: 0.5,
    zs: '1.06', ze: '1.16', cx: 'iw*0.4', cy: 'ih*0.45', label: 'Trabalhador 1: Ei companheiro, passe o balde de massa'
  },
  {
    id: 'shot_06c_pedreiro_confuso',
    file: img06, dur: 7.0, audio: path.join(audioDir, 'c06_trabalhador2.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.62', cy: 'ih*0.45', label: 'Trabalhador 2: Kala bazi toka? Eu trouxe uma corda!'
  },
  {
    id: 'shot_06d_narrador_confusao',
    file: img06, dur: 11.5, audio: path.join(audioDir, 'c06_narrador.mp3'), leadIn: 0.6,
    zs: '1.10', ze: '1.20', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Ninguém mais conseguia se entender'
  },

  // ATO 7: A Parada das Obras (23.0s)
  {
    id: 'shot_07a_narrador_parada',
    file: img07, dur: 14.0, audio: path.join(audioDir, 'c07_narrador.mp3'), leadIn: 0.6,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: As marteladas cessaram e a obra parou'
  },
  {
    id: 'shot_07b_lider_reflexao',
    file: img07, dur: 9.0, audio: path.join(audioDir, 'c07_lider.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.16', cx: 'iw*0.55', cy: 'ih*0.55', label: 'Líder: Sem a bênção de Deus nossas obras são vazias'
  },

  // ATO 8: A Dispersão dos Povos (21.2s)
  {
    id: 'shot_08a_narrador_dispersao',
    file: img08, dur: 13.0, audio: path.join(audioDir, 'c08_narrador.mp3'), leadIn: 0.6,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: O Senhor os espalhou em caravanas'
  },
  {
    id: 'shot_08b_esposa_recomeco',
    file: img08, dur: 8.2, audio: path.join(audioDir, 'c08_esposa.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.16', cx: 'iw*0.45', cy: 'ih*0.55', label: 'Esposa: Um novo caminho com simplicidade e paz'
  },

  // ATO 9: A Lição da Humildade (20.8s)
  {
    id: 'shot_09a_narrador_babel',
    file: img09, dur: 11.0, audio: path.join(audioDir, 'c09_narrador.mp3'), leadIn: 0.6,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: A cidade de Babel e a preciosa lição'
  },
  {
    id: 'shot_09b_lider_licao_humildade',
    file: img09, dur: 9.8, audio: path.join(audioDir, 'c09_lider.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.5', cy: 'ih*0.45', label: 'Líder: A verdadeira grandeza está na humildade'
  },

  // ATO 10: Povos Unidos em Deus (18.0s)
  {
    id: 'shot_10a_deus_morada',
    file: img10, dur: 5.5, audio: path.join(audioDir, 'c10_deus.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.35', label: 'Deus: O coração humilde é onde Meu amor habita'
  },
  {
    id: 'shot_10b_narrador_fim',
    file: img10, dur: 12.5, audio: path.join(audioDir, 'c10_narrador_fim.mp3'), leadIn: 0.6,
    zs: '1.05', ze: '1.15', cx: 'iw*0.5', cy: 'ih*0.45', label: 'Narrador: O amor a Deus é a ponte eterna que une corações'
  }
];

async function generateMasterFilmBabel() {
  const totalDuration = SHOTS.reduce((acc, s) => acc + s.dur, 0);
  console.log(`Total de Planos a Renderizar: ${SHOTS.length}`);
  console.log(`Duracao Total do Filme: ${totalDuration.toFixed(2)}s (~${Math.floor(totalDuration/60)}m ${Math.round(totalDuration%60)}s)\n`);

  const segmentVideoFiles = [];
  const segmentAudioFiles = [];

  for (let i = 0; i < SHOTS.length; i++) {
    const s = SHOTS[i];
    const segVid = path.join(tempDir, `vid_${i.toString().padStart(2, '0')}.mp4`);
    const segAud = path.join(tempDir, `aud_${i.toString().padStart(2, '0')}.wav`);
    segmentVideoFiles.push(segVid);
    segmentAudioFiles.push(segAud);

    console.log(`[${i + 1}/${SHOTS.length}] Processando: ${s.id} (${s.dur}s) - ${s.label}`);

    // A. Audio pad: fala com leadIn e silêncio até a duração exata do shot
    const delayMs = Math.round(s.leadIn * 1000);
    execFileSync(ffmpegStatic, [
      '-y',
      '-i', s.audio,
      '-af', `adelay=${delayMs}|${delayMs},apad`,
      '-t', s.dur.toString(),
      '-ar', '44100',
      '-ac', '2',
      segAud
    ]);

    // B. Video: Render do corte visual em 1080p Full HD
    const frames = Math.max(Math.round(s.dur * 25), 1);
    const zIncr = (parseFloat(s.ze) - parseFloat(s.zs)) / frames;
    const zoomExpr = `min(zoom+${zIncr.toFixed(7)},${s.ze})`;
    const vf = `scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,zoompan=z='${zoomExpr}':x='${s.cx}-(iw/zoom/2)':y='${s.cy}-(ih/zoom/2)':d=${frames}:s=1920x1080:fps=25`;

    execFileSync(ffmpegStatic, [
      '-y',
      '-i', s.file,
      '-vf', vf,
      '-c:v', 'libx264',
      '-preset', 'veryfast',
      '-crf', '19',
      '-pix_fmt', 'yuv420p',
      segVid
    ]);
  }

  console.log('\n[CONCAT] Unindo vídeo e áudio dos 22 planos...');

  // Concat Videos
  const vidListFile = path.join(tempDir, 'vid_list.txt');
  fs.writeFileSync(vidListFile, segmentVideoFiles.map(f => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');

  const rawVideo = path.join(tempDir, 'raw_video.mp4');
  execFileSync(ffmpegStatic, [
    '-y',
    '-f', 'concat',
    '-safe', '0',
    '-i', vidListFile,
    '-c', 'copy',
    rawVideo
  ]);

  // Concat Speech Audios
  const audListFile = path.join(tempDir, 'aud_list.txt');
  fs.writeFileSync(audListFile, segmentAudioFiles.map(f => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');

  const dialogueAudio = path.join(tempDir, 'dialogue_master.wav');
  execFileSync(ffmpegStatic, [
    '-y',
    '-f', 'concat',
    '-safe', '0',
    '-i', audListFile,
    dialogueAudio
  ]);

  console.log('\n[MIXAGEM] Combinando vozes dramatizadas com trilha sonora orquestral...');
  const bgMusic = path.resolve('assets/audio/trilha.mp3');
  const finalAudio = path.join(tempDir, 'final_soundtrack.aac');

  execFileSync(ffmpegStatic, [
    '-y',
    '-i', dialogueAudio,
    '-stream_loop', '-1',
    '-i', bgMusic,
    '-filter_complex', `[0:a]volume=1.3[vocal];[1:a]volume=0.18,afade=t=in:ss=0:d=3,afade=t=out:st=${totalDuration - 4}:d=4[music];[vocal][music]amix=inputs=2:duration=first:dropout_transition=2[out]`,
    '-map', '[out]',
    '-c:a', 'aac',
    '-b:a', '256k',
    finalAudio
  ]);

  console.log('\n[MUXING FINAL] Montando Filme Master em Full HD 1080p...');
  execFileSync(ffmpegStatic, [
    '-y',
    '-i', rawVideo,
    '-i', finalAudio,
    '-c:v', 'copy',
    '-c:a', 'copy',
    '-movflags', '+faststart',
    outputFile
  ]);

  const sizeMb = (fs.statSync(outputFile).size / (1024 * 1024)).toFixed(2);
  console.log(`\n[SUCESSO] Filme Master A Torre de Babel gerado: ${outputFile} (${sizeMb} MB)`);

  // Copiar para as duas áreas de trabalho
  try {
    fs.copyFileSync(outputFile, desktopPath1);
    console.log(`[COPIADO] ${desktopPath1}`);
  } catch(e) { console.error('Erro ao copiar p/ Desktop 1:', e.message); }

  try {
    fs.copyFileSync(outputFile, desktopPath2);
    console.log(`[COPIADO] ${desktopPath2}`);
  } catch(e) { console.error('Erro ao copiar p/ Desktop 2:', e.message); }

  // Upload Cloudflare R2
  console.log('\n[R2 UPLOAD] Enviando filme para a nuvem Cloudflare R2...');
  const r2Client = new S3Client({
    region: 'auto',
    endpoint: process.env.CLOUDFLARE_R2_ENDPOINT,
    credentials: {
      accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY,
      secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_KEY,
    },
  });

  const uploadCmd = new PutObjectCommand({
    Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
    Key: 'videos/Filme_A_Torre_de_Babel.mp4',
    Body: fs.createReadStream(outputFile),
    ContentType: 'video/mp4'
  });

  await r2Client.send(uploadCmd);
  console.log('[R2 OK] Upload concluído: https://pub-bf22f5d21d6d4607a123c603ac5632d1.r2.dev/videos/Filme_A_Torre_de_Babel.mp4');
}

generateMasterFilmBabel().catch(console.error);
