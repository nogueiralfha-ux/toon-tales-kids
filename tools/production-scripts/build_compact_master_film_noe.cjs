const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

console.log('=== PRODUCAO CINEMATOGRAFICA DO FILME: A ARCA DE NOE ===');
console.log('=== DURAÇÃO: ~3m00s | 10 ATOS CANONICOS | FULL HD 1080p ===\n');

const scenesDir = path.resolve('EDITORIAL_LIBRARY/NOE_MASTER_SCENES');
const audioDir = path.resolve('EDITORIAL_LIBRARY/COMPACT_AUDIO_NOE');
const tempDir = path.resolve('EDITORIAL_LIBRARY/TEMP_COMPACT_FILM_NOE');
if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

const outputFile = path.resolve('EDITORIAL_LIBRARY/Filme_A_Arca_de_Noe.mp4');
const desktopPath1 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Filme_A_Arca_de_Noe.mp4';
const desktopPath2 = 'C:\\Users\\lucia\\Desktop\\Filme_A_Arca_de_Noe.mp4';

// 10 Canonical Image Assets
const img01 = path.join(scenesDir, '01_chamado_deus.jpg');
const img02 = path.join(scenesDir, '02_projeto_arca.jpg');
const img03 = path.join(scenesDir, '03_construcao_arca.jpg');
const img04 = path.join(scenesDir, '04_animais_pares.jpg');
const img05 = path.join(scenesDir, '05_fechamento_porta.jpg');
const img06 = path.join(scenesDir, '06_grande_diluvio.jpg');
const img07 = path.join(scenesDir, '07_espera_pomba.jpg');
const img08 = path.join(scenesDir, '08_ramo_oliveira.jpg');
const img09 = path.join(scenesDir, '09_saida_ararate.jpg');
const img10 = path.join(scenesDir, '10_arco_iris.jpg');

// 25 Cinematic Shots Specification
const SHOTS = [
  // ATO 1: O Chamado (28.0s)
  {
    id: 'shot_01a_abertura_chamado',
    file: img01, dur: 10.5, audio: path.join(audioDir, 'c01_narrador.mp3'), leadIn: 0.8,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Noé andava com Deus'
  },
  {
    id: 'shot_01b_deus_fala_noe',
    file: img01, dur: 12.0, audio: path.join(audioDir, 'c01_deus.mp3'), leadIn: 0.5,
    zs: '1.06', ze: '1.14', cx: 'iw*0.5', cy: 'ih*0.4', label: 'Deus: Noé meu amigo fiel'
  },
  {
    id: 'shot_01c_noe_reverencia',
    file: img01, dur: 5.5, audio: path.join(audioDir, 'c01_noe.mp3'), leadIn: 0.5,
    zs: '1.16', ze: '1.24', cx: 'iw*0.5', cy: 'ih*0.48', label: 'Noé: Eis-me aqui Senhor'
  },

  // ATO 2: O Projeto da Arca (20.5s)
  {
    id: 'shot_02a_deus_projeto',
    file: img02, dur: 8.5, audio: path.join(audioDir, 'c02_deus.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.07', cx: 'iw*0.5', cy: 'ih*0.55', label: 'Deus: Construa uma grande arca'
  },
  {
    id: 'shot_02b_noe_explica',
    file: img02, dur: 6.0, audio: path.join(audioDir, 'c02_noe.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.16', cx: 'iw*0.4', cy: 'ih*0.45', label: 'Noé: Deus nos deu uma grande missão'
  },
  {
    id: 'shot_02c_esposa_apoia',
    file: img02, dur: 6.0, audio: path.join(audioDir, 'c02_esposa.mp3'), leadIn: 0.5,
    zs: '1.12', ze: '1.20', cx: 'iw*0.65', cy: 'ih*0.45', label: 'Esposa: Confiaremos no Senhor'
  },

  // ATO 3: A Construção e a Fé (17.0s)
  {
    id: 'shot_03a_construcao_geral',
    file: img03, dur: 11.0, audio: path.join(audioDir, 'c03_narrador.mp3'), leadIn: 0.6,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.48', label: 'Narrador: Dia após dia trabalhando com fé'
  },
  {
    id: 'shot_03b_noe_encoraja',
    file: img03, dur: 6.0, audio: path.join(audioDir, 'c03_noe.mp3'), leadIn: 0.5,
    zs: '1.12', ze: '1.20', cx: 'iw*0.6', cy: 'ih*0.55', label: 'Noé: Cada tábua é um ato de confiança'
  },

  // ATO 4: A Marcha dos Animais (21.0s)
  {
    id: 'shot_04a_animais_procissao',
    file: img04, dur: 14.5, audio: path.join(audioDir, 'c04_narrador.mp3'), leadIn: 0.8,
    zs: '1.0', ze: '1.09', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Animais em pares caminhando em paz'
  },
  {
    id: 'shot_04b_noe_acolhe_animais',
    file: img04, dur: 6.5, audio: path.join(audioDir, 'c04_noe.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.16', cx: 'iw*0.55', cy: 'ih*0.6', label: 'Noé: O Senhor os trouxe até nós'
  },

  // ATO 5: O Fechamento da Porta (15.5s)
  {
    id: 'shot_05a_familia_sobe',
    file: img05, dur: 3.5, audio: path.join(audioDir, 'c05_narrador.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.06', cx: 'iw*0.45', cy: 'ih*0.45', label: 'Narrador: A família entra na arca'
  },
  {
    id: 'shot_05b_deus_acolhe',
    file: img05, dur: 6.0, audio: path.join(audioDir, 'c05_deus.mp3'), leadIn: 0.5,
    zs: '1.06', ze: '1.12', cx: 'iw*0.42', cy: 'ih*0.42', label: 'Deus: Entrem em paz Meus filhos'
  },
  {
    id: 'shot_05c_mao_deus_fecha',
    file: img05, dur: 6.0, audio: path.join(audioDir, 'c05_narrador_porta.mp3'), leadIn: 0.5,
    zs: '1.10', ze: '1.22', cx: 'iw*0.65', cy: 'ih*0.65', label: 'Narrador: Deus fecha a porta com amor'
  },

  // ATO 6: O Dilúvio e a Segurança (20.5s)
  {
    id: 'shot_06a_arca_nas_ondas',
    file: img06, dur: 14.5, audio: path.join(audioDir, 'c06_narrador.mp3'), leadIn: 0.8,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.45', label: 'Narrador: A arca flutua com firmeza'
  },
  {
    id: 'shot_06b_noe_conforta',
    file: img06, dur: 6.0, audio: path.join(audioDir, 'c06_noe.mp3'), leadIn: 0.5,
    zs: '1.10', ze: '1.18', cx: 'iw*0.5', cy: 'ih*0.38', label: 'Noé: Deus é a nossa fortaleza'
  },

  // ATO 7: A Espera e a Pomba (18.5s)
  {
    id: 'shot_07a_aguas_baixando',
    file: img07, dur: 10.0, audio: path.join(audioDir, 'c07_narrador.mp3'), leadIn: 0.6,
    zs: '1.0', ze: '1.07', cx: 'iw*0.5', cy: 'ih*0.48', label: 'Narrador: O vento secando as águas'
  },
  {
    id: 'shot_07b_noe_solta_pomba',
    file: img07, dur: 8.5, audio: path.join(audioDir, 'c07_noe.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.45', cy: 'ih*0.4', label: 'Noé: Voe pombinha querida'
  },

  // ATO 8: O Ramo de Oliveira (23.0s)
  {
    id: 'shot_08a_pomba_retorna',
    file: img08, dur: 9.0, audio: path.join(audioDir, 'c08_narrador.mp3'), leadIn: 0.6,
    zs: '1.0', ze: '1.07', cx: 'iw*0.6', cy: 'ih*0.45', label: 'Narrador: A pomba branca volta'
  },
  {
    id: 'shot_08b_esposa_celebra',
    file: img08, dur: 8.0, audio: path.join(audioDir, 'c08_esposa.mp3'), leadIn: 0.5,
    zs: '1.10', ze: '1.18', cx: 'iw*0.55', cy: 'ih*0.45', label: 'Esposa: Um ramo verde de oliveira!'
  },
  {
    id: 'shot_08c_noe_louvor',
    file: img08, dur: 6.0, audio: path.join(audioDir, 'c08_noe.mp3'), leadIn: 0.5,
    zs: '1.14', ze: '1.22', cx: 'iw*0.65', cy: 'ih*0.4', label: 'Noé: A esperança renasceu!'
  },

  // ATO 9: A Saída no Ararate (16.0s)
  {
    id: 'shot_09a_deus_ordena_saida',
    file: img09, dur: 6.0, audio: path.join(audioDir, 'c09_deus.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.07', cx: 'iw*0.5', cy: 'ih*0.4', label: 'Deus: Saiam da arca e multipliquem a vida'
  },
  {
    id: 'shot_09b_animais_correm',
    file: img09, dur: 10.0, audio: path.join(audioDir, 'c09_narrador.mp3'), leadIn: 0.5,
    zs: '1.05', ze: '1.14', cx: 'iw*0.5', cy: 'ih*0.55', label: 'Narrador: Alegria nos campos floridos'
  },

  // ATO 10: O Altar e o Arco-Íris (22.5s)
  {
    id: 'shot_10a_noe_altar',
    file: img10, dur: 6.0, audio: path.join(audioDir, 'c10_noe.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.07', cx: 'iw*0.45', cy: 'ih*0.55', label: 'Noé: Erguemos este altar com gratidão'
  },
  {
    id: 'shot_10b_deus_arco_iris',
    file: img10, dur: 6.0, audio: path.join(audioDir, 'c10_deus.mp3'), leadIn: 0.5,
    zs: '1.05', ze: '1.14', cx: 'iw*0.5', cy: 'ih*0.35', label: 'Deus: Meu arco-íris é sinal da aliança'
  },
  {
    id: 'shot_10c_fechamento_glorioso',
    file: img10, dur: 10.5, audio: path.join(audioDir, 'c10_narrador_fim.mp3'), leadIn: 0.8,
    zs: '1.06', ze: '1.15', cx: 'iw*0.5', cy: 'ih*0.45', label: 'Narrador: O amor eterno de Deus'
  }
];

async function generateMasterFilmNoe() {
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

    // B. Video: Render do corte visual em 1080p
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

  console.log('\n[CONCAT] Unindo vídeo e áudio dos 25 planos...');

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
  console.log(`\n[SUCESSO] Filme Master A Arca de Noé gerado: ${outputFile} (${sizeMb} MB)`);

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
    Key: 'videos/Filme_A_Arca_de_Noe.mp4',
    Body: fs.createReadStream(outputFile),
    ContentType: 'video/mp4'
  });

  await r2Client.send(uploadCmd);
  console.log('[R2 OK] Upload concluído: https://pub-bf22f5d21d6d4607a123c603ac5632d1.r2.dev/videos/Filme_A_Arca_de_Noe.mp4');
}

generateMasterFilmNoe().catch(console.error);
