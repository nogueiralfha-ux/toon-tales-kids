const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

console.log('=== PRODUCAO CINEMATOGRAFICA DO FILME: ABRAAO E AS ESTRELAS ===');
console.log('=== DURAÇÃO: ~3m57s | 10 ATOS CANONICOS | FULL HD 1080p ===\n');

const scenesDir = path.resolve('EDITORIAL_LIBRARY/ABRAAO_MASTER_SCENES');
const audioDir = path.resolve('EDITORIAL_LIBRARY/COMPACT_AUDIO_ABRAAO');
const tempDir = path.resolve('EDITORIAL_LIBRARY/TEMP_COMPACT_FILM_ABRAAO');
if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

const outputFile = path.resolve('EDITORIAL_LIBRARY/Filme_Abraao_e_as_Estrelas.mp4');
const desktopPath1 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Filme_Abraao_e_as_Estrelas.mp4';
const desktopPath2 = 'C:\\Users\\lucia\\Desktop\\Filme_Abraao_e_as_Estrelas.mp4';

// 10 Canonical Image Assets
const img01 = path.join(scenesDir, 'scene_01_ur_deserto.jpg');
const img02 = path.join(scenesDir, 'scene_02_chamado.jpg');
const img03 = path.join(scenesDir, 'scene_03_sara_tenda.jpg');
const img04 = path.join(scenesDir, 'scene_04_caravana.jpg');
const img05 = path.join(scenesDir, 'scene_05_canaa_altar.jpg');
const img06 = path.join(scenesDir, 'scene_06_estrelas.jpg');
const img07 = path.join(scenesDir, 'scene_07_alianca_futuro.jpg');
const img08 = path.join(scenesDir, 'scene_08_visitantes.jpg');
const img09 = path.join(scenesDir, 'scene_09_isaque_nascimento.jpg');
const img10 = path.join(scenesDir, 'scene_10_isaque_estrelas.jpg');

// 23 Cinematic Shots Specification
const SHOTS = [
  // ATO 1: Noite no Deserto de Ur (20.6s)
  {
    id: 'shot_01a_narrador',
    file: img01, dur: 10.8, audio: path.join(audioDir, 'c01_narrador.mp3'), leadIn: 0.6,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Abrão em Ur dos Caldeus'
  },
  {
    id: 'shot_01b_abraao',
    file: img01, dur: 9.8, audio: path.join(audioDir, 'c01_abraao.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.16', cx: 'iw*0.55', cy: 'ih*0.55', label: 'Abraão: Meus olhos contemplam as estrelas'
  },

  // ATO 2: O Chamado Celestial (24.0s)
  {
    id: 'shot_02a_deus',
    file: img02, dur: 14.5, audio: path.join(audioDir, 'c02_deus.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.35', label: 'Deus: Saia da sua terra e vá para a terra que mostrarei'
  },
  {
    id: 'shot_02b_abraao',
    file: img02, dur: 9.5, audio: path.join(audioDir, 'c02_abraao.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.5', cy: 'ih*0.6', label: 'Abraão: Eis-me aqui Senhor, eu confio na Tua voz'
  },

  // ATO 3: A Conversa com Sara na Tenda (20.4s)
  {
    id: 'shot_03a_abraao',
    file: img03, dur: 11.2, audio: path.join(audioDir, 'c03_abraao.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.4', cy: 'ih*0.5', label: 'Abraão: O Deus Altíssimo falou ao meu coração'
  },
  {
    id: 'shot_03b_sara',
    file: img03, dur: 9.2, audio: path.join(audioDir, 'c03_sara.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.65', cy: 'ih*0.5', label: 'Sara: Onde você for eu irei com fé'
  },

  // ATO 4: A Grande Caravana no Deserto (22.3s)
  {
    id: 'shot_04a_narrador',
    file: img04, dur: 13.0, audio: path.join(audioDir, 'c04_narrador.mp3'), leadIn: 0.6,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: A caravana avançando pelo deserto'
  },
  {
    id: 'shot_04b_abraao',
    file: img04, dur: 9.3, audio: path.join(audioDir, 'c04_abraao.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.16', cx: 'iw*0.35', cy: 'ih*0.55', label: 'Abraão: Cada passo nesta areia é um passo de fé'
  },

  // ATO 5: Chegada a Canaã e o Altar (19.5s)
  {
    id: 'shot_05a_narrador',
    file: img05, dur: 11.0, audio: path.join(audioDir, 'c05_narrador.mp3'), leadIn: 0.6,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Chegada à formosa terra de Canaã'
  },
  {
    id: 'shot_05b_abraao',
    file: img05, dur: 8.5, audio: path.join(audioDir, 'c05_abraao.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Abraão: Ergamos aqui um altar de pedras ao Senhor'
  },

  // ATO 6: As Estrelas e a Promessa (29.8s)
  {
    id: 'shot_06a_narrador',
    file: img06, dur: 9.5, audio: path.join(audioDir, 'c06_narrador.mp3'), leadIn: 0.6,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Deus conduz Abrão para fora da tenda'
  },
  {
    id: 'shot_06b_deus',
    file: img06, dur: 12.0, audio: path.join(audioDir, 'c06_deus.mp3'), leadIn: 0.5,
    zs: '1.06', ze: '1.14', cx: 'iw*0.5', cy: 'ih*0.3', label: 'Deus: Olhe para os céus e conte as estrelas'
  },
  {
    id: 'shot_06c_abraao',
    file: img06, dur: 8.3, audio: path.join(audioDir, 'c06_abraao.mp3'), leadIn: 0.5,
    zs: '1.12', ze: '1.22', cx: 'iw*0.5', cy: 'ih*0.6', label: 'Abraão: Eu creio, Senhor! Para Ti não há impossível'
  },

  // ATO 7: A Aliança Eterna (22.8s)
  {
    id: 'shot_07a_deus',
    file: img07, dur: 13.6, audio: path.join(audioDir, 'c07_deus.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.4', label: 'Deus: Seu nome será Abraão e sua esposa Sara'
  },
  {
    id: 'shot_07b_narrador',
    file: img07, dur: 9.2, audio: path.join(audioDir, 'c07_narrador.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.16', cx: 'iw*0.55', cy: 'ih*0.55', label: 'Narrador: Uma aliança eterna selada entre Céu e Terra'
  },

  // ATO 8: Os Mensageiros Celestiais (19.9s)
  {
    id: 'shot_08a_anjo',
    file: img08, dur: 11.4, audio: path.join(audioDir, 'c08_anjo.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.6', cy: 'ih*0.45', label: 'Anjo: No tempo determinado Sara terá um filho'
  },
  {
    id: 'shot_08b_sara',
    file: img08, dur: 8.5, audio: path.join(audioDir, 'c08_sara.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.35', cy: 'ih*0.5', label: 'Sara: Um filho na minha idade? O Senhor nos encheu de riso'
  },

  // ATO 9: O Nascimento de Isaque (26.9s)
  {
    id: 'shot_09a_narrador',
    file: img09, dur: 12.8, audio: path.join(audioDir, 'c09_narrador.mp3'), leadIn: 0.6,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Nasce o menino Isaque, riso e alegria'
  },
  {
    id: 'shot_09b_sara',
    file: img09, dur: 7.5, audio: path.join(audioDir, 'c09_sara.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.16', cx: 'iw*0.4', cy: 'ih*0.48', label: 'Sara: Deus me encheu de riso e felicidade'
  },
  {
    id: 'shot_09c_abraao',
    file: img09, dur: 6.6, audio: path.join(audioDir, 'c09_abraao.mp3'), leadIn: 0.5,
    zs: '1.12', ze: '1.20', cx: 'iw*0.6', cy: 'ih*0.45', label: 'Abraão: Bendito seja o Senhor que nunca falha'
  },

  // ATO 10: Abraão e Isaque sob as Estrelas (30.5s)
  {
    id: 'shot_10a_isaque',
    file: img10, dur: 7.0, audio: path.join(audioDir, 'c10_isaque.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.6', cy: 'ih*0.55', label: 'Isaque: Papai, veja quantas estrelas no céu'
  },
  {
    id: 'shot_10b_abraao',
    file: img10, dur: 11.0, audio: path.join(audioDir, 'c10_abraao.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.16', cx: 'iw*0.4', cy: 'ih*0.45', label: 'Abraão: Cada estrela lembra que o amor de Deus nunca tem fim'
  },
  {
    id: 'shot_10c_narrador_fim',
    file: img10, dur: 12.5, audio: path.join(audioDir, 'c10_narrador_fim.mp3'), leadIn: 0.6,
    zs: '1.10', ze: '1.22', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Abraão tornou-se o grande Pai da Fé'
  }
];

async function generateMasterFilmAbraao() {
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

  console.log('\n[CONCAT] Unindo vídeo e áudio dos 23 planos...');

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
  console.log(`\n[SUCESSO] Filme Master Abraao e as Estrelas gerado: ${outputFile} (${sizeMb} MB)`);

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
    Key: 'videos/Filme_Abraao_e_as_Estrelas.mp4',
    Body: fs.createReadStream(outputFile),
    ContentType: 'video/mp4'
  });

  await r2Client.send(uploadCmd);
  console.log('[R2 OK] Upload concluído: https://pub-bf22f5d21d6d4607a123c603ac5632d1.r2.dev/videos/Filme_Abraao_e_as_Estrelas.mp4');
}

generateMasterFilmAbraao().catch(console.error);
