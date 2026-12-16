const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

console.log('=== CRIANDO FILME DEMO COM MÚLTIPLOS ÂNGULOS (ZERO REPETIÇÃO) ===');

const demoDir = path.resolve('EDITORIAL_LIBRARY/DEMO_MULTI_ANGLE');
if (!fs.existsSync(demoDir)) fs.mkdirSync(demoDir, { recursive: true });

const audioDir = path.resolve('EDITORIAL_LIBRARY/DEMO_SAMPLE_DIALOGUE');
const imgTent = path.resolve('EDITORIAL_LIBRARY/ABRAAO_MASTER_SCENES/scene_03_sara_tenda.jpg');
const clipTent = path.resolve('EDITORIAL_LIBRARY/ABRAAO_ANIMATED_CLIPS/clip_03_sara_tenda.mp4');
const clipCaravan = path.resolve('EDITORIAL_LIBRARY/ABRAAO_ANIMATED_CLIPS/clip_04_caravana.mp4');

const audio1 = path.join(audioDir, '01_narrador.mp3'); // 6.74s
const audio2 = path.join(audioDir, '02_abraao.mp3');   // 6.75s
const audio3 = path.join(audioDir, '03_sara.mp3');     // 5.30s
const audio4 = path.join(audioDir, '04_abraao.mp3');   // 6.37s
const audio5 = path.join(audioDir, '05_narrador.mp3'); // 5.57s

// =========================================================================
// SHOT 1: PLANO GERAL (ESTABELECIMENTO DA TENDA) - Narrador (6.74s)
// =========================================================================
console.log('[SHOT 1/5] Plano Geral da Tenda (Narrador - 6.74s)...');
const shot1Video = path.join(demoDir, 'shot_1.mp4');
const frames1 = Math.round(6.74 * 25);
execFileSync(ffmpegStatic, [
  '-y',
  '-i', imgTent,
  '-vf', `scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,zoompan=z='min(zoom+0.0003,1.06)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames1}:s=1920x1080:fps=25`,
  '-c:v', 'libx264',
  '-preset', 'veryfast',
  '-crf', '19',
  '-pix_fmt', 'yuv420p',
  shot1Video
]);

// Mux with audio 1
const shot1Final = path.join(demoDir, 'shot_1_final.mp4');
execFileSync(ffmpegStatic, [
  '-y',
  '-i', shot1Video,
  '-i', audio1,
  '-c:v', 'copy',
  '-c:a', 'aac',
  '-b:a', '192k',
  '-shortest',
  shot1Final
]);

// =========================================================================
// SHOT 2: CLOSE / ÂNGULO FOCADO EM ABRAÃO FALANDO (6.75s)
// =========================================================================
console.log('[SHOT 2/5] Close focado em Abraão falando (6.75s)...');
const shot2Video = path.join(demoDir, 'shot_2.mp4');
const frames2 = Math.round(6.75 * 25);
// Framing on left side (Abraham): center x around iw*0.35, y around ih*0.45
execFileSync(ffmpegStatic, [
  '-y',
  '-i', imgTent,
  '-vf', `scale=2600:1450,crop=1920:1080:150:180,zoompan=z='min(zoom+0.0002,1.05)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames2}:s=1920x1080:fps=25`,
  '-c:v', 'libx264',
  '-preset', 'veryfast',
  '-crf', '19',
  '-pix_fmt', 'yuv420p',
  shot2Video
]);

const shot2Final = path.join(demoDir, 'shot_2_final.mp4');
execFileSync(ffmpegStatic, [
  '-y',
  '-i', shot2Video,
  '-i', audio2,
  '-c:v', 'copy',
  '-c:a', 'aac',
  '-b:a', '192k',
  '-shortest',
  shot2Final
]);

// =========================================================================
// SHOT 3: CONTRA-PLANO / CLOSE EM SARA RESPONDENDO (5.30s)
// =========================================================================
console.log('[SHOT 3/5] Close focado em Sara respondendo (5.30s)...');
const shot3Video = path.join(demoDir, 'shot_3.mp4');
const frames3 = Math.round(5.30 * 25);
// Framing on right side (Sarah): center x around iw*0.65, y around ih*0.45
execFileSync(ffmpegStatic, [
  '-y',
  '-i', imgTent,
  '-vf', `scale=2600:1450,crop=1920:1080:550:180,zoompan=z='min(zoom+0.0002,1.05)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames3}:s=1920x1080:fps=25`,
  '-c:v', 'libx264',
  '-preset', 'veryfast',
  '-crf', '19',
  '-pix_fmt', 'yuv420p',
  shot3Video
]);

const shot3Final = path.join(demoDir, 'shot_3_final.mp4');
execFileSync(ffmpegStatic, [
  '-y',
  '-i', shot3Video,
  '-i', audio3,
  '-c:v', 'copy',
  '-c:a', 'aac',
  '-b:a', '192k',
  '-shortest',
  shot3Final
]);

// =========================================================================
// SHOT 4: PLANO CONJUNTO 3D VIVO (AMBOS EM MOVIMENTO REAL) (6.37s)
// =========================================================================
console.log('[SHOT 4/5] Plano Conjunto 3D Vivo (Ambos em movimento - 6.37s)...');
const shot4Video = path.join(demoDir, 'shot_4.mp4');
// Play clipTent naturally (speed 0.8x for 6.37s duration)
execFileSync(ffmpegStatic, [
  '-y',
  '-i', clipTent,
  '-t', '6.37',
  '-vf', 'setpts=1.26*PTS,scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,fps=25',
  '-c:v', 'libx264',
  '-preset', 'veryfast',
  '-crf', '19',
  '-pix_fmt', 'yuv420p',
  shot4Video
]);

const shot4Final = path.join(demoDir, 'shot_4_final.mp4');
execFileSync(ffmpegStatic, [
  '-y',
  '-i', shot4Video,
  '-i', audio4,
  '-c:v', 'copy',
  '-c:a', 'aac',
  '-b:a', '192k',
  '-shortest',
  shot4Final
]);

// =========================================================================
// SHOT 5: TRANSIÇÃO PARA A JORNADA - CARAVANA EM MOVIMENTO NO DESERTO (5.57s)
// =========================================================================
console.log('[SHOT 5/5] Transição para Caravana 3D em Movimento (5.57s)...');
const shot5Video = path.join(demoDir, 'shot_5.mp4');
execFileSync(ffmpegStatic, [
  '-y',
  '-i', clipCaravan,
  '-t', '5.57',
  '-vf', 'setpts=1.1*PTS,scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,fps=25',
  '-c:v', 'libx264',
  '-preset', 'veryfast',
  '-crf', '19',
  '-pix_fmt', 'yuv420p',
  shot5Video
]);

const shot5Final = path.join(demoDir, 'shot_5_final.mp4');
execFileSync(ffmpegStatic, [
  '-y',
  '-i', shot5Video,
  '-i', audio5,
  '-c:v', 'copy',
  '-c:a', 'aac',
  '-b:a', '192k',
  '-shortest',
  shot5Final
]);

// =========================================================================
// CONCATENAR TODAS AS 5 TOMADAS NUM FILME CONTÍNUO (SEM NENHUMA REPETIÇÃO)
// =========================================================================
console.log('\n[CONCAT] Unindo as 5 tomadas em sequência de cinema contínua...');
const finalOutput = path.resolve('EDITORIAL_LIBRARY/DEMO_MULTI_ANGLE/Modelo_Cinema_Multiplos_Angulos.mp4');
const desktop1 = 'C:\\Users\\lucia\\Desktop\\Modelo_Cinema_Multiplos_Angulos.mp4';
const desktop2 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Modelo_Cinema_Multiplos_Angulos.mp4';

const concatList = path.join(demoDir, 'final_list.txt');
const listContent = [shot1Final, shot2Final, shot3Final, shot4Final, shot5Final]
  .map(f => `file '${f.replace(/\\/g, '/')}'`)
  .join('\n');
fs.writeFileSync(concatList, listContent, 'utf8');

execFileSync(ffmpegStatic, [
  '-y',
  '-f', 'concat',
  '-safe', '0',
  '-i', concatList,
  '-c:v', 'libx264',
  '-preset', 'veryfast',
  '-crf', '19',
  '-pix_fmt', 'yuv420p',
  '-c:a', 'aac',
  '-b:a', '192k',
  finalOutput
]);

console.log(`[SUCESSO] Filme Multi-Ângulos gerado: ${finalOutput}`);
fs.copyFileSync(finalOutput, desktop1);
fs.copyFileSync(finalOutput, desktop2);
console.log('[COPIADO PARA AS DUAS ÁREAS DE TRABALHO]');

// Enviar para Cloudflare R2
const r2Client = new S3Client({
  region: 'auto',
  endpoint: process.env.CLOUDFLARE_R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY,
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_KEY,
  },
});

(async () => {
  const stream = fs.createReadStream(finalOutput);
  const command = new PutObjectCommand({
    Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
    Key: 'demos/Modelo_Cinema_Multiplos_Angulos.mp4',
    Body: stream,
    ContentType: 'video/mp4',
    CacheControl: 'public, max-age=3600',
  });
  await r2Client.send(command);
  console.log('[R2 PRONTO]: https://pub-bf22f5d21d6d4607a123c603ac5632d1.r2.dev/demos/Modelo_Cinema_Multiplos_Angulos.mp4');
})();
