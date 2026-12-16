const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

console.log('=== PRODUCAO CINEMATOGRAFICA DO FILME: MOISES — O MENINO DO NILO ===');
console.log('=== TEMPORADA 2 • EPISODIO 2 (EP 7) | 10 ATOS CANONICOS | FULL HD 1080p ===\n');

const scenesDir = path.resolve('EDITORIAL_LIBRARY/MOISES_MASTER_SCENES');
const audioDir = path.resolve('EDITORIAL_LIBRARY/COMPACT_AUDIO_MOISES');
const tempDir = path.resolve('EDITORIAL_LIBRARY/TEMP_COMPACT_FILM_MOISES');
if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

const outputFile = path.resolve('EDITORIAL_LIBRARY/Filme_Moises_o_Menino_do_Nilo.mp4');
const desktopPath1 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Filme_Moises_o_Menino_do_Nilo.mp4';
const desktopPath2 = 'C:\\Users\\lucia\\Desktop\\Filme_Moises_o_Menino_do_Nilo.mp4';

// 10 Canonical Image Assets
const img01 = path.join(scenesDir, '01_nascimento_secreto_bebe.jpg');
const img02 = path.join(scenesDir, '02_joquebede_cesto_papiro.jpg');
const img03 = path.join(scenesDir, '03_cestinho_nilo_miria.jpg');
const img04 = path.join(scenesDir, '04_princesa_encontra_bebe.jpg');
const img05 = path.join(scenesDir, '05_miria_princesa_joquebede.jpg');
const img06 = path.join(scenesDir, '06_moises_palacio_egito.jpg');
const img07 = path.join(scenesDir, '07_moises_partida_midia.jpg');
const img08 = path.join(scenesDir, '08_moises_pastor_deserto.jpg');
const img09 = path.join(scenesDir, '09_sarca_ardente_sagrada.jpg');
const img10 = path.join(scenesDir, '10_chamado_cajado_missao.jpg');

// 24 Cinematic Shots Specification
const SHOTS = [
  // ATO 1: O Nascimento Secreto (19.1s)
  {
    id: 'shot_01a_narrador',
    file: img01, dur: 9.8, audio: path.join(audioDir, 'c01_narrador.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Nas terras do Egito nasce um lindo bebê'
  },
  {
    id: 'shot_01b_joquebede',
    file: img01, dur: 9.3, audio: path.join(audioDir, 'c01_joquebede.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.45', cy: 'ih*0.52', label: 'Joquebede: Meu filho querido, Deus o protegeu'
  },

  // ATO 2: O Cesto de Papiro e Fé (18.3s)
  {
    id: 'shot_02a_joquebede',
    file: img02, dur: 10.1, audio: path.join(audioDir, 'c02_joquebede.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.4', cy: 'ih*0.5', label: 'Joquebede: Miriã, ajude-me a trançar estes papiros'
  },
  {
    id: 'shot_02b_miria',
    file: img02, dur: 8.2, audio: path.join(audioDir, 'c02_miria.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.65', cy: 'ih*0.52', label: 'Miriã: Sim, mamãe! Os anjos de Deus vão guiar o bercinho'
  },

  // ATO 3: O Cestinho Navegando no Nilo (16.5s)
  {
    id: 'shot_03a_narrador',
    file: img03, dur: 8.6, audio: path.join(audioDir, 'c03_narrador.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.55', cy: 'ih*0.55', label: 'Narrador: O cestinho deslizando suavemente entre os juncos'
  },
  {
    id: 'shot_03b_miria',
    file: img03, dur: 7.9, audio: path.join(audioDir, 'c03_miria.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.35', cy: 'ih*0.45', label: 'Miriã: Vá com cuidado, irmãozinho... nunca me afastarei'
  },

  // ATO 4: A Princesa do Egito Encontra o Bebê (26.7s)
  {
    id: 'shot_04a_princesa',
    file: img04, dur: 9.1, audio: path.join(audioDir, 'c04_princesa.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.6', cy: 'ih*0.45', label: 'Princesa: Vejam minhas aias! Tragam aquele cesto até mim'
  },
  {
    id: 'shot_04b_narrador',
    file: img04, dur: 8.5, audio: path.join(audioDir, 'c04_narrador.mp3'), leadIn: 0.5,
    zs: '1.06', ze: '1.14', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: A filha do Faraó viu o bebê chorando com compaixão'
  },
  {
    id: 'shot_04c_princesa_carinho',
    file: img04, dur: 9.1, audio: path.join(audioDir, 'c04_princesa_carinho.mp3'), leadIn: 0.5,
    zs: '1.10', ze: '1.20', cx: 'iw*0.4', cy: 'ih*0.52', label: 'Princesa: Que doce e precioso... cuidarei como meu filho'
  },

  // ATO 5: A Sabedoria de Miriã (25.7s)
  {
    id: 'shot_05a_miria',
    file: img05, dur: 9.2, audio: path.join(audioDir, 'c05_miria.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.35', cy: 'ih*0.5', label: 'Miriã: Deseja que eu chame uma mulher hebreia para amamentar?'
  },
  {
    id: 'shot_05b_princesa',
    file: img05, dur: 7.4, audio: path.join(audioDir, 'c05_princesa.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.16', cx: 'iw*0.6', cy: 'ih*0.45', label: 'Princesa: Sim, menina esperta! Vá depressa e traga uma boa babá'
  },
  {
    id: 'shot_05c_joquebede',
    file: img05, dur: 9.1, audio: path.join(audioDir, 'c05_joquebede.mp3'), leadIn: 0.5,
    zs: '1.10', ze: '1.20', cx: 'iw*0.48', cy: 'ih*0.52', label: 'Joquebede: Graças dou a Ti meu Deus! Posso segurá-lo em paz'
  },

  // ATO 6: Moisés nos Palácios do Egito (18.4s)
  {
    id: 'shot_06a_narrador',
    file: img06, dur: 9.3, audio: path.join(audioDir, 'c06_narrador.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Porque das águas eu o tirei: chamou-se Moisés'
  },
  {
    id: 'shot_06b_moises_jovem',
    file: img06, dur: 9.1, audio: path.join(audioDir, 'c06_moises_jovem.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.48', cy: 'ih*0.5', label: 'Moisés Jovem: Jamais esquecerei o amor do meu povo e de Deus'
  },

  // ATO 7: A Jornada pelas Dunas de Midiã (18.7s)
  {
    id: 'shot_07a_narrador',
    file: img07, dur: 10.2, audio: path.join(audioDir, 'c07_narrador.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Zelo e refúgio nas terras distantes de Midiã'
  },
  {
    id: 'shot_07b_moises_jornada',
    file: img07, dur: 8.5, audio: path.join(audioDir, 'c07_moises_jornada.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.45', cy: 'ih*0.48', label: 'Moisés: Sob a vastidão deste céu, coloco meus passos em Deus'
  },

  // ATO 8: O Pastor Manso e Vigilante (18.3s)
  {
    id: 'shot_08a_narrador',
    file: img08, dur: 10.5, audio: path.join(audioDir, 'c08_narrador.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Anos de paciência apascentando o rebanho no deserto'
  },
  {
    id: 'shot_08b_moises_pastor',
    file: img08, dur: 7.8, audio: path.join(audioDir, 'c08_moises_pastor.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.45', cy: 'ih*0.52', label: 'Moisés: Pastorear estas ovelhas ensina a ser manso e vigilante'
  },

  // ATO 9: O Encontro Santo na Sarça Ardente (32.4s)
  {
    id: 'shot_09a_narrador',
    file: img09, dur: 10.7, audio: path.join(audioDir, 'c09_narrador.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Ao pé do Monte Horebe, uma sarça em chamas vivas'
  },
  {
    id: 'shot_09b_deus_sarca',
    file: img09, dur: 12.5, audio: path.join(audioDir, 'c09_deus_sarca.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.62', cy: 'ih*0.45', label: 'Deus: Moisés! Tire as sandálias, este lugar é terra santa!'
  },
  {
    id: 'shot_09c_moises_reverencia',
    file: img09, dur: 9.2, audio: path.join(audioDir, 'c09_moises_reverencia.mp3'), leadIn: 0.5,
    zs: '1.10', ze: '1.20', cx: 'iw*0.35', cy: 'ih*0.55', label: 'Moisés: Eis-me aqui, Senhor! Teu servo se inclina com tremor'
  },

  // ATO 10: O Chamado e o Cajado da Libertação (30.7s)
  {
    id: 'shot_10a_deus_envio',
    file: img10, dur: 11.7, audio: path.join(audioDir, 'c10_deus_envio.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.4', label: 'Deus: Ouvi o clamor do meu povo! Eu o envio a Faraó'
  },
  {
    id: 'shot_10b_moises_obediencia',
    file: img10, dur: 8.8, audio: path.join(audioDir, 'c10_moises_obediencia.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.5', cy: 'ih*0.45', label: 'Moisés: Com o Teu cajado nas mãos, anunciarei a Tua liberdade!'
  },
  {
    id: 'shot_10c_narrador_fim',
    file: img10, dur: 10.2, audio: path.join(audioDir, 'c10_narrador_fim.mp3'), leadIn: 0.5,
    zs: '1.10', ze: '1.22', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: De bebê salvo das águas ao grande libertador de Israel'
  }
];

async function generateMasterFilmMoises() {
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
  console.log(`\n[SUCESSO] Filme Master Moises gerado: ${outputFile} (${sizeMb} MB)`);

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
    Key: 'videos/Filme_Moises_o_Menino_do_Nilo.mp4',
    Body: fs.readFileSync(outputFile),
    ContentType: 'video/mp4'
  });

  await r2Client.send(uploadCmd);
  console.log('[R2 OK] Upload concluído: https://pub-bf22f5d21d6d4607a123c603ac5632d1.r2.dev/videos/Filme_Moises_o_Menino_do_Nilo.mp4');
}

generateMasterFilmMoises().catch(console.error);
