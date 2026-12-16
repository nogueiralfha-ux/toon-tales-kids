const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

console.log('=== PRODUCAO CINEMATOGRAFICA DO FILME: JOSE DO EGITO ===');
console.log('=== TEMPORADA 2 • EPISODIO 1 (EP 6) | 10 ATOS CANONICOS | FULL HD 1080p ===\n');

const scenesDir = path.resolve('EDITORIAL_LIBRARY/JOSE_MASTER_SCENES');
const audioDir = path.resolve('EDITORIAL_LIBRARY/COMPACT_AUDIO_JOSE');
const tempDir = path.resolve('EDITORIAL_LIBRARY/TEMP_COMPACT_FILM_JOSE');
if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

const outputFile = path.resolve('EDITORIAL_LIBRARY/Filme_Jose_do_Egito.mp4');
const desktopPath1 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Filme_Jose_do_Egito.mp4';
const desktopPath2 = 'C:\\Users\\lucia\\Desktop\\Filme_Jose_do_Egito.mp4';

// 10 Canonical Image Assets
const img01 = path.join(scenesDir, '01_jose_jaco_canaa.jpg');
const img02 = path.join(scenesDir, '02_tunica_colorida.jpg');
const img03 = path.join(scenesDir, '03_sonhos_trigo_estrelas.jpg');
const img04 = path.join(scenesDir, '04_inveja_cisterna.jpg');
const img05 = path.join(scenesDir, '05_caravana_egito.jpg');
const img06 = path.join(scenesDir, '06_fidelidade_potifar.jpg');
const img07 = path.join(scenesDir, '07_interpretacao_prisao.jpg');
const img08 = path.join(scenesDir, '08_diante_farao.jpg');
const img09 = path.join(scenesDir, '09_governador_celeiros.jpg');
const img10 = path.join(scenesDir, '10_perdao_abraço_irmaos.jpg');

// 26 Cinematic Shots Specification (Cortes dinâmicos focando no personagem que fala)
const SHOTS = [
  // ATO 1: O Jovem José e Jacó em Canaã (25.7s)
  {
    id: 'shot_01a_narrador',
    file: img01, dur: 9.2, audio: path.join(audioDir, 'c01_narrador.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Canaã ensolarada e o jovem José'
  },
  {
    id: 'shot_01b_jaco',
    file: img01, dur: 9.0, audio: path.join(audioDir, 'c01_jaco.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.16', cx: 'iw*0.4', cy: 'ih*0.5', label: 'Jacó: José meu filho amado, vejo sua pureza'
  },
  {
    id: 'shot_01c_jose',
    file: img01, dur: 7.5, audio: path.join(audioDir, 'c01_jose.mp3'), leadIn: 0.5,
    zs: '1.12', ze: '1.20', cx: 'iw*0.62', cy: 'ih*0.52', label: 'José: Amo ajudar a nossa família e contemplar as bênçãos'
  },

  // ATO 2: A Túnica de Muitas Cores (19.5s)
  {
    id: 'shot_02a_jaco',
    file: img02, dur: 10.2, audio: path.join(audioDir, 'c02_jaco.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.38', cy: 'ih*0.48', label: 'Jacó: Receba esta túnica especial de muitas cores'
  },
  {
    id: 'shot_02b_jose',
    file: img02, dur: 9.3, audio: path.join(audioDir, 'c02_jose.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.65', cy: 'ih*0.5', label: 'José: Oh pai, ela é maravilhosa! Jamais esquecerei'
  },

  // ATO 3: Os Sonhos Premonitórios (30.0s)
  {
    id: 'shot_03a_jose',
    file: img03, dur: 12.7, audio: path.join(audioDir, 'c03_jose.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'José: Ouçam o sonho dos feixes de trigo no campo'
  },
  {
    id: 'shot_03b_irmao',
    file: img03, dur: 8.6, audio: path.join(audioDir, 'c03_irmao.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.16', cx: 'iw*0.25', cy: 'ih*0.55', label: 'Irmão: Você acha que vai reinar sobre nós, sonhador?'
  },
  {
    id: 'shot_03c_jose_estrelas',
    file: img03, dur: 8.7, audio: path.join(audioDir, 'c03_jose_estrelas.mp3'), leadIn: 0.5,
    zs: '1.10', ze: '1.20', cx: 'iw*0.7', cy: 'ih*0.35', label: 'José: O sol, a lua e onze estrelas se inclinavam'
  },

  // ATO 4: A Inveja e a Cisterna no Deserto (27.7s)
  {
    id: 'shot_04a_narrador',
    file: img04, dur: 9.5, audio: path.join(audioDir, 'c04_narrador.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Ciúme e inveja nos pastos distantes de Dotã'
  },
  {
    id: 'shot_04b_irmao_cisterna',
    file: img04, dur: 8.9, audio: path.join(audioDir, 'c04_irmao_cisterna.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.16', cx: 'iw*0.65', cy: 'ih*0.45', label: 'Irmãos: Lá vem o sonhador! Vamos jogá-lo na cisterna seca'
  },
  {
    id: 'shot_04c_jose_choro',
    file: img04, dur: 9.3, audio: path.join(audioDir, 'c04_jose_choro.mp3'), leadIn: 0.5,
    zs: '1.12', ze: '1.22', cx: 'iw*0.35', cy: 'ih*0.65', label: 'José: Irmãos, por favor! Não me deixem no poço escuro'
  },

  // ATO 5: A Caravana Rumo ao Egito (20.0s)
  {
    id: 'shot_05a_narrador',
    file: img05, dur: 10.6, audio: path.join(audioDir, 'c05_narrador.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Mercadores e vinte moedas de prata rumo ao Egito'
  },
  {
    id: 'shot_05b_jose_oracao',
    file: img05, dur: 9.4, audio: path.join(audioDir, 'c05_jose_oracao.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.6', cy: 'ih*0.52', label: 'José: Senhor meu Deus, Tua mão protetora estará comigo'
  },

  // ATO 6: Fidelidade na Casa de Potifar (21.5s)
  {
    id: 'shot_06a_narrador',
    file: img06, dur: 11.9, audio: path.join(audioDir, 'c06_narrador.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Servindo com sabedoria na casa de Potifar'
  },
  {
    id: 'shot_06b_jose_fidelidade',
    file: img06, dur: 9.6, audio: path.join(audioDir, 'c06_jose_fidelidade.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.45', cy: 'ih*0.52', label: 'José: Integridade, honestidade e verdade para a honra de Deus'
  },

  // ATO 7: Esperança e Fé na Prisão Egípcia (23.0s)
  {
    id: 'shot_07a_narrador',
    file: img07, dur: 12.9, audio: path.join(audioDir, 'c07_narrador.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Injustiçado na masmorra, interpretando sonhos'
  },
  {
    id: 'shot_07b_jose_prisao',
    file: img07, dur: 10.1, audio: path.join(audioDir, 'c07_jose_prisao.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.4', cy: 'ih*0.48', label: 'José: Não pertencem a Deus as interpretações de todos os sonhos?'
  },

  // ATO 8: Diante de Faraó no Trono Real (39.8s)
  {
    id: 'shot_08a_farao',
    file: img08, dur: 13.3, audio: path.join(audioDir, 'c08_farao.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.7', cy: 'ih*0.45', label: 'Faraó: Tive sonhos que nenhum sábio consegue desvendar!'
  },
  {
    id: 'shot_08b_jose_farao',
    file: img08, dur: 15.8, audio: path.join(audioDir, 'c08_jose_farao.mp3'), leadIn: 0.5,
    zs: '1.06', ze: '1.14', cx: 'iw*0.35', cy: 'ih*0.52', label: 'José: Deus dará uma resposta de paz: 7 anos de fartura e 7 de fome'
  },
  {
    id: 'shot_08c_farao_decisao',
    file: img08, dur: 10.7, audio: path.join(audioDir, 'c08_farao_decisao.mp3'), leadIn: 0.5,
    zs: '1.10', ze: '1.20', cx: 'iw*0.65', cy: 'ih*0.42', label: 'Faraó: Onde encontraríamos homem tão sábio? Você governará!'
  },

  // ATO 9: O Governador e os Grandes Celeiros (22.1s)
  {
    id: 'shot_09a_narrador',
    file: img09, dur: 11.1, audio: path.join(audioDir, 'c09_narrador.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Vestes reais, anel de ouro e celeiros monumentais'
  },
  {
    id: 'shot_09b_jose_governador',
    file: img09, dur: 11.0, audio: path.join(audioDir, 'c09_jose_governador.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.4', cy: 'ih*0.48', label: 'José: Abram os grandes celeiros para proteger a vida!'
  },

  // ATO 10: O Perdão e o Abraço Fraterno (46.6s)
  {
    id: 'shot_10a_narrador',
    file: img10, dur: 11.8, audio: path.join(audioDir, 'c10_narrador.mp3'), leadIn: 0.5,
    zs: '1.0', ze: '1.08', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: Irmãos famintos chegam ao palácio sem reconhecê-lo'
  },
  {
    id: 'shot_10b_jose_perdao',
    file: img10, dur: 14.5, audio: path.join(audioDir, 'c10_jose_perdao.mp3'), leadIn: 0.5,
    zs: '1.08', ze: '1.18', cx: 'iw*0.6', cy: 'ih*0.48', label: 'José: Eu sou José! Vocês planejaram o mal, Deus transformou em bênção'
  },
  {
    id: 'shot_10c_irmaos_lagrimas',
    file: img10, dur: 8.3, audio: path.join(audioDir, 'c10_irmaos_lagrimas.mp3'), leadIn: 0.5,
    zs: '1.10', ze: '1.20', cx: 'iw*0.35', cy: 'ih*0.55', label: 'Irmãos: José... perdoe-nos! Seu coração é tão puro e generoso'
  },
  {
    id: 'shot_10d_narrador_fim',
    file: img10, dur: 12.0, audio: path.join(audioDir, 'c10_narrador_fim.mp3'), leadIn: 0.6,
    zs: '1.12', ze: '1.22', cx: 'iw*0.5', cy: 'ih*0.5', label: 'Narrador: O abraço da reconciliação: o amor vence todas as dores'
  }
];

async function generateMasterFilmJose() {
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

  console.log('\n[CONCAT] Unindo vídeo e áudio dos 26 planos...');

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
  console.log(`\n[SUCESSO] Filme Master Jose do Egito gerado: ${outputFile} (${sizeMb} MB)`);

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
    Key: 'videos/Filme_Jose_do_Egito.mp4',
    Body: fs.readFileSync(outputFile),
    ContentType: 'video/mp4'
  });

  await r2Client.send(uploadCmd);
  console.log('[R2 OK] Upload concluído: https://pub-bf22f5d21d6d4607a123c603ac5632d1.r2.dev/videos/Filme_Jose_do_Egito.mp4');
}

generateMasterFilmJose().catch(console.error);
