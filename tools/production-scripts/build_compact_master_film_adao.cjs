const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

console.log('=== PRODUCAO CINEMATOGRAFICA DO FILME COMPACTO: ADAO E EVA ===');
console.log('=== DURAÇÃO ALVO: ~2m24s | 10 ATOS CANONICOS EM SEQUENCIA RIGOROSA ===\n');

const scenesDir = path.resolve('EDITORIAL_LIBRARY/ADAO_SCENES_CORRECTED');
const audioDir = path.resolve('EDITORIAL_LIBRARY/COMPACT_AUDIO_ADAO');
const tempDir = path.resolve('EDITORIAL_LIBRARY/TEMP_COMPACT_FILM');
if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

const outputFile = path.resolve('EDITORIAL_LIBRARY/Filme_Adao_e_Eva.mp4');
const desktopPath1 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Filme_Adao_e_Eva.mp4';
const desktopPath2 = 'C:\\Users\\lucia\\Desktop\\Filme_Adao_e_Eva.mp4';

// 10 Canonical Image Assets
const img01 = path.join(scenesDir, '01_jardim_sem_humanos.jpg');
const img02 = path.join(scenesDir, '02_criacao_adao_folego.jpg');
const img03 = path.join(scenesDir, '03_adao_sozinho_animais.jpg');
const img04 = path.join(scenesDir, '04_criacao_eva_uniao.jpg');
const img05 = path.join(scenesDir, '05_comunhao_plena_deus.jpg');
const img06 = path.join(scenesDir, '06_arvore_mandamento.jpg');
const img07 = path.join(scenesDir, '07_escolha_fruto.jpg');
const img08 = path.join(scenesDir, '08_medo_esconderijo.jpg');
const img09 = path.join(scenesDir, '09_saida_eden_anjo.jpg');
const img10 = path.join(scenesDir, '10_promessa_futuro_caminhada.jpg');
const clipEdenWalk = path.resolve('EDITORIAL_LIBRARY/CHARACTERS/ADAO_E_EVA_6_OFFICIAL_LIVING_3D.mp4');

// 24 Dynamic Shots Timeline specification
const SHOTS = [
  // ATO 1: O Jardim do Éden (11.0s)
  {
    id: 'shot_01_eden_abertura',
    type: 'image',
    file: img01,
    dur: 11.0,
    audio: path.join(audioDir, 'c01_narrador.mp3'),
    leadIn: 1.0,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5',
    label: 'Narrador: O Jardim do Éden'
  },

  // ATO 2: O Fôlego de Vida (12.0s)
  {
    id: 'shot_02a_criacao_folego',
    type: 'image',
    file: img02,
    dur: 6.0,
    audio: path.join(audioDir, 'c02_narrador.mp3'),
    leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.45',
    label: 'Narrador: Deus sopra o fôlego de vida'
  },
  {
    id: 'shot_02b_adao_agradece',
    type: 'image',
    file: img02,
    dur: 6.0,
    audio: path.join(audioDir, 'c02_adao.mp3'),
    leadIn: 0.5,
    zs: '1.14', ze: '1.24', cx: 'iw*0.48', cy: 'ih*0.42',
    label: 'Adão: Que lugar extraordinário!'
  },

  // ATO 3: Adão e os Animais (16.0s)
  {
    id: 'shot_03a_missao_animais',
    type: 'image',
    file: img03,
    dur: 6.0,
    audio: path.join(audioDir, 'c03_narrador.mp3'),
    leadIn: 0.5,
    zs: '1.02', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5',
    label: 'Narrador: Cuidando dos animais'
  },
  {
    id: 'shot_03b_adao_animais_fala',
    type: 'image',
    file: img03,
    dur: 10.0,
    audio: path.join(audioDir, 'c03_adao.mp3'),
    leadIn: 0.5,
    zs: '1.10', ze: '1.18', cx: 'iw*0.45', cy: 'ih*0.48',
    label: 'Adão: Dando nome aos animais e desejando companheira'
  },

  // ATO 4: A Criação de Eva & A Família (17.0s)
  {
    id: 'shot_04a_deus_ajudadora',
    type: 'image',
    file: img04,
    dur: 6.0,
    audio: path.join(audioDir, 'c04_deus.mp3'),
    leadIn: 0.5,
    zs: '1.0', ze: '1.06', cx: 'iw*0.5', cy: 'ih*0.45',
    label: 'Deus: Não é bom que o homem esteja só'
  },
  {
    id: 'shot_04b_narrador_uniao',
    type: 'image',
    file: img04,
    dur: 6.0,
    audio: path.join(audioDir, 'c04_narrador.mp3'),
    leadIn: 0.5,
    zs: '1.06', ze: '1.14', cx: 'iw*0.5', cy: 'ih*0.42',
    label: 'Narrador: Apresentando Eva e unindo as mãos'
  },
  {
    id: 'shot_04c_adao_exclama',
    type: 'image',
    file: img04,
    dur: 2.0,
    audio: path.join(audioDir, 'c04_adao.mp3'),
    leadIn: 0.3,
    zs: '1.20', ze: '1.26', cx: 'iw*0.38', cy: 'ih*0.42',
    label: 'Adão: Ela é perfeita!'
  },
  {
    id: 'shot_04d_eva_responde',
    type: 'image',
    file: img04,
    dur: 3.0,
    audio: path.join(audioDir, 'c04_eva.mp3'),
    leadIn: 0.4,
    zs: '1.22', ze: '1.28', cx: 'iw*0.62', cy: 'ih*0.42',
    label: 'Eva: Olá Adão!'
  },

  // ATO 5: Harmonia Plena no Éden (11.5s)
  {
    id: 'shot_05a_living_3d_walk',
    type: 'video',
    file: clipEdenWalk,
    dur: 7.0,
    audio: path.join(audioDir, 'c05_narrador.mp3'),
    leadIn: 0.8,
    label: '3D Vivo: Caminhando em Harmonia'
  },
  {
    id: 'shot_05b_deus_comunhao',
    type: 'image',
    file: img05,
    dur: 4.5,
    audio: path.join(audioDir, 'c05_deus.mp3'),
    leadIn: 0.5,
    zs: '1.02', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.48',
    label: 'Deus: Desfrutem da criação com amor'
  },

  // ATO 6: A Árvore e o Mandamento (16.5s)
  {
    id: 'shot_06a_deus_mandamento',
    type: 'image',
    file: img06,
    dur: 10.5,
    audio: path.join(audioDir, 'c06_deus.mp3'),
    leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.4',
    label: 'Deus: A cerca de proteção da obediência'
  },
  {
    id: 'shot_06b_narrador_cuidado',
    type: 'image',
    file: img06,
    dur: 6.0,
    audio: path.join(audioDir, 'c06_narrador.mp3'),
    leadIn: 0.5,
    zs: '1.08', ze: '1.15', cx: 'iw*0.52', cy: 'ih*0.55',
    label: 'Narrador: Mandamento de amor e cuidado'
  },

  // ATO 7: A Escolha e a Queda (18.5s)
  {
    id: 'shot_07a_serpente_duvida',
    type: 'image',
    file: img07,
    dur: 6.0,
    audio: path.join(audioDir, 'c07_serpente.mp3'),
    leadIn: 0.5,
    zs: '1.10', ze: '1.20', cx: 'iw*0.35', cy: 'ih*0.38',
    label: 'Serpente: Será mesmo que Deus disse?'
  },
  {
    id: 'shot_07b_eva_colhe_fruto',
    type: 'image',
    file: img07,
    dur: 9.0,
    audio: path.join(audioDir, 'c07_narrador.mp3'),
    leadIn: 0.5,
    zs: '1.05', ze: '1.15', cx: 'iw*0.6', cy: 'ih*0.45',
    label: 'Narrador: Eva colhe e oferece o fruto'
  },
  {
    id: 'shot_07c_adao_fala_triste',
    type: 'image',
    file: img07,
    dur: 3.5,
    audio: path.join(audioDir, 'c07_adao.mp3'),
    leadIn: 0.5,
    zs: '1.18', ze: '1.25', cx: 'iw*0.4', cy: 'ih*0.45',
    label: 'Adão: Eva... o que nós fizemos?'
  },

  // ATO 8: O Medo e o Esconderijo (9.5s)
  {
    id: 'shot_08a_narrador_culpa',
    type: 'image',
    file: img08,
    dur: 3.0,
    audio: path.join(audioDir, 'c08_narrador.mp3'),
    leadIn: 0.4,
    zs: '1.0', ze: '1.06', cx: 'iw*0.5', cy: 'ih*0.48',
    label: 'Narrador: O medo entrou no coração'
  },
  {
    id: 'shot_08b_deus_chama',
    type: 'image',
    file: img08,
    dur: 3.0,
    audio: path.join(audioDir, 'c08_deus.mp3'),
    leadIn: 0.4,
    zs: '1.06', ze: '1.12', cx: 'iw*0.5', cy: 'ih*0.35',
    label: 'Deus: Adão, onde você está?'
  },
  {
    id: 'shot_08c_adao_escondido',
    type: 'image',
    file: img08,
    dur: 3.5,
    audio: path.join(audioDir, 'c08_adao.mp3'),
    leadIn: 0.4,
    zs: '1.16', ze: '1.24', cx: 'iw*0.45', cy: 'ih*0.5',
    label: 'Adão: Tive medo e me escondi'
  },

  // ATO 9: A Saída e o Amor que Restaura (10.5s)
  {
    id: 'shot_09a_saida_anjo',
    type: 'image',
    file: img09,
    dur: 6.0,
    audio: path.join(audioDir, 'c09_narrador.mp3'),
    leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.45',
    label: 'Narrador: A partida sob o cuidado dos anjos'
  },
  {
    id: 'shot_09b_deus_vestimentas',
    type: 'image',
    file: img09,
    dur: 4.5,
    audio: path.join(audioDir, 'c09_deus.mp3'),
    leadIn: 0.5,
    zs: '1.08', ze: '1.16', cx: 'iw*0.48', cy: 'ih*0.5',
    label: 'Deus: Vestimentas de carinho e proteção'
  },

  // ATO 10: A Grande Promessa & O Futuro (17.5s)
  {
    id: 'shot_10a_narrador_promessa',
    type: 'image',
    file: img10,
    dur: 6.0,
    audio: path.join(audioDir, 'c10_narrador.mp3'),
    leadIn: 0.5,
    zs: '1.0', ze: '1.07', cx: 'iw*0.5', cy: 'ih*0.5',
    label: 'Narrador: A promessa do Salvador'
  },
  {
    id: 'shot_10b_eva_esperanca',
    type: 'image',
    file: img10,
    dur: 3.5,
    audio: path.join(audioDir, 'c10_eva.mp3'),
    leadIn: 0.4,
    zs: '1.12', ze: '1.20', cx: 'iw*0.55', cy: 'ih*0.45',
    label: 'Eva: Há um futuro de esperança'
  },
  {
    id: 'shot_10c_fechamento_aurora',
    type: 'image',
    file: img10,
    dur: 8.0,
    audio: path.join(audioDir, 'c10_narrador_fim.mp3'),
    leadIn: 0.8,
    zs: '1.05', ze: '1.15', cx: 'iw*0.5', cy: 'ih*0.45',
    label: 'Narrador: Caminhando com fé rumo ao novo amanhecer'
  }
];

async function generateMasterFilm() {
  const totalDuration = SHOTS.reduce((acc, s) => acc + s.dur, 0);
  console.log(`Total de Planos a Renderizar: ${SHOTS.length}`);
  console.log(`Duracao Total do Filme: ${totalDuration.toFixed(2)}s (~${Math.floor(totalDuration/60)}m ${Math.round(totalDuration%60)}s)\n`);

  const segmentVideoFiles = [];
  const segmentAudioFiles = [];

  // 1. Gerar áudios e vídeos sincronizados para cada shot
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

    // B. Video: Render do corte visual em 1080p
    if (s.type === 'video') {
      execFileSync(ffmpegStatic, [
        '-y',
        '-stream_loop', '-1',
        '-i', s.file,
        '-t', s.dur.toString(),
        '-vf', 'scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=25',
        '-c:v', 'libx264',
        '-preset', 'veryfast',
        '-crf', '19',
        '-pix_fmt', 'yuv420p',
        segVid
      ]);
    } else {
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
  }

  console.log('\n[CONCAT] Unindo vídeo e áudio dos 24 planos...');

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
  console.log(`\n[SUCESSO] Filme Master Adão e Eva gerado com perfeição: ${outputFile} (${sizeMb} MB)`);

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
    Key: 'videos/Filme_Adao_e_Eva.mp4',
    Body: fs.createReadStream(outputFile),
    ContentType: 'video/mp4'
  });

  await r2Client.send(uploadCmd);
  console.log('[R2 OK] Upload concluído: https://pub-bf22f5d21d6d4607a123c603ac5632d1.r2.dev/videos/Filme_Adao_e_Eva.mp4');
}

generateMasterFilm().catch(console.error);
