const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

console.log('=== PRODUCAO CINEMATOGRAFICA DO FILME: ABERTURA DO MAR VERMELHO ===');
console.log('=== TEMPORADA 2 • EPISODIO 3 (EP 8) | 10 ATOS CANONICOS | FULL HD 1080p ===\n');

const scenesDir = path.resolve('EDITORIAL_LIBRARY/MAR_VERMELHO_MASTER_SCENES');
const audioDir = path.resolve('EDITORIAL_LIBRARY/COMPACT_AUDIO_MAR_VERMELHO');
const tempDir = path.resolve('EDITORIAL_LIBRARY/TEMP_COMPACT_FILM_MAR_VERMELHO');
if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

const outputFile = path.resolve('EDITORIAL_LIBRARY/Filme_Abertura_do_Mar_Vermelho.mp4');
const desktopPath1 = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Filme_Abertura_do_Mar_Vermelho.mp4';
const desktopPath2 = 'C:\\Users\\lucia\\Desktop\\Filme_Abertura_do_Mar_Vermelho.mp4';

const SCENE_FILES = {
  c01: path.join(scenesDir, '01_saida_egito_coluna_nuvem.jpg'),
  c02: path.join(scenesDir, '02_acampamento_beira_mar.jpg'),
  c03: path.join(scenesDir, '03_carruagens_farao_aproximando.jpg'),
  c04: path.join(scenesDir, '04_povo_clamor_moises_fe.jpg'),
  c05: path.join(scenesDir, '05_coluna_fogo_protecao.jpg'),
  c06: path.join(scenesDir, '06_moises_estende_cajado.jpg'),
  c07: path.join(scenesDir, '07_abertura_mar_muralhas_agua.jpg'),
  c08: path.join(scenesDir, '08_travessia_pe_enxuto.jpg'),
  c09: path.join(scenesDir, '09_fechamento_aguas_vitoria.jpg'),
  c10: path.join(scenesDir, '10_cantico_miria_celebracao.jpg'),
};

const audioMeta = JSON.parse(
  fs.readFileSync(path.join(audioDir, 'audio_metadata_mar_vermelho.json'), 'utf8')
);

const CAMERAS = [
  { zs: '1.00', ze: '1.08', cx: 'iw*0.50', cy: 'ih*0.50' },
  { zs: '1.08', ze: '1.17', cx: 'iw*0.46', cy: 'ih*0.50' },
  { zs: '1.10', ze: '1.20', cx: 'iw*0.54', cy: 'ih*0.48' },
];

const actCount = {};
const SHOTS = audioMeta.map((m) => {
  const actKey = m.id.slice(0, 3); // c01..c10
  const idxInAct = actCount[actKey] || 0;
  actCount[actKey] = idxInAct + 1;
  const cam = CAMERAS[idxInAct % CAMERAS.length];
  return {
    id: `shot_${m.id}`,
    file: SCENE_FILES[actKey],
    dur: parseFloat((m.dur + 1.0).toFixed(2)),
    audio: path.join(audioDir, `${m.id}.mp3`),
    leadIn: 0.45,
    ...cam,
    label: m.text.slice(0, 55),
  };
});

async function main() {
  const totalDuration = SHOTS.reduce((acc, s) => acc + s.dur, 0);
  console.log(`Total de Planos: ${SHOTS.length} | Duracao Total: ${totalDuration.toFixed(1)}s`);

  const segmentVideoFiles = [];
  const segmentAudioFiles = [];

  for (let i = 0; i < SHOTS.length; i++) {
    const s = SHOTS[i];
    const segVid = path.join(tempDir, `vid_${i.toString().padStart(2, '0')}.mp4`);
    const segAud = path.join(tempDir, `aud_${i.toString().padStart(2, '0')}.wav`);
    segmentVideoFiles.push(segVid);
    segmentAudioFiles.push(segAud);

    console.log(`[${i + 1}/${SHOTS.length}] ${s.id} (${s.dur}s)`);

    const delayMs = Math.round(s.leadIn * 1000);
    execFileSync(ffmpegStatic, [
      '-y', '-i', s.audio,
      '-af', `adelay=${delayMs}|${delayMs},apad`,
      '-t', s.dur.toString(), '-ar', '44100', '-ac', '2',
      segAud
    ]);

    const frames = Math.max(Math.round(s.dur * 25), 1);
    const zIncr = (parseFloat(s.ze) - parseFloat(s.zs)) / frames;
    const zoomExpr = `min(zoom+${zIncr.toFixed(7)},${s.ze})`;
    const vf = `scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,zoompan=z='${zoomExpr}':x='${s.cx}-(iw/zoom/2)':y='${s.cy}-(ih/zoom/2)':d=${frames}:s=1920x1080:fps=25`;

    execFileSync(ffmpegStatic, [
      '-y', '-i', s.file,
      '-vf', vf,
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p',
      segVid
    ]);
  }

  const vidListFile = path.join(tempDir, 'vid_list.txt');
  fs.writeFileSync(vidListFile, segmentVideoFiles.map(f => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');
  const rawVideo = path.join(tempDir, 'raw_video.mp4');
  execFileSync(ffmpegStatic, ['-y', '-f', 'concat', '-safe', '0', '-i', vidListFile, '-c', 'copy', rawVideo]);

  const audListFile = path.join(tempDir, 'aud_list.txt');
  fs.writeFileSync(audListFile, segmentAudioFiles.map(f => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');
  const dialogueAudio = path.join(tempDir, 'dialogue_master.wav');
  execFileSync(ffmpegStatic, ['-y', '-f', 'concat', '-safe', '0', '-i', audListFile, dialogueAudio]);

  const bgMusic = path.resolve('assets/audio/trilha.mp3');
  const finalAudio = path.join(tempDir, 'final_soundtrack.aac');
  execFileSync(ffmpegStatic, [
    '-y', '-i', dialogueAudio, '-stream_loop', '-1', '-i', bgMusic,
    '-filter_complex', `[0:a]volume=1.3[vocal];[1:a]volume=0.18,afade=t=in:ss=0:d=3,afade=t=out:st=${Math.max(0, totalDuration - 4)}:d=4[music];[vocal][music]amix=inputs=2:duration=first:dropout_transition=2[out]`,
    '-map', '[out]', '-c:a', 'aac', '-b:a', '256k', finalAudio
  ]);

  execFileSync(ffmpegStatic, [
    '-y', '-i', rawVideo, '-i', finalAudio,
    '-c:v', 'copy', '-c:a', 'copy', '-movflags', '+faststart',
    outputFile
  ]);

  const sizeMb = (fs.statSync(outputFile).size / (1024 * 1024)).toFixed(2);
  console.log(`\n[SUCESSO] Filme Master Mar Vermelho gerado: ${outputFile} (${sizeMb} MB)`);

  try { fs.copyFileSync(outputFile, desktopPath1); } catch (e) {}
  try { fs.copyFileSync(outputFile, desktopPath2); } catch (e) {}

  // Upload Video + Both PDFs to Cloudflare R2
  const r2Client = new S3Client({
    region: 'auto',
    endpoint: process.env.CLOUDFLARE_R2_ENDPOINT,
    credentials: {
      accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY,
      secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_KEY,
    },
  });

  const uploads = [
    { file: outputFile, key: 'videos/Filme_Abertura_do_Mar_Vermelho.mp4', type: 'video/mp4' },
    { file: path.resolve('Livro_Ilustrado_Mar_Vermelho_Completo.pdf'), key: 'ebooks/Livro_Ilustrado_Mar_Vermelho_Completo.pdf', type: 'application/pdf' },
    { file: path.resolve('Livro_Colorir_Mar_Vermelho_Completo.pdf'), key: 'ebooks/Livro_Colorir_Mar_Vermelho_Completo.pdf', type: 'application/pdf' },
  ];

  for (const u of uploads) {
    console.log(`[R2] Uploading ${u.key}...`);
    await r2Client.send(new PutObjectCommand({
      Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
      Key: u.key,
      Body: fs.readFileSync(u.file),
      ContentType: u.type,
    }));
    console.log(`[R2 OK] https://pub-bf22f5d21d6d4607a123c603ac5632d1.r2.dev/${u.key}`);
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
