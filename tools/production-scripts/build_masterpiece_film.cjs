const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

const scenesDir = path.resolve('EDITORIAL_LIBRARY/ABRAAO_MASTER_SCENES');
const clipsDir = path.resolve('EDITORIAL_LIBRARY/ABRAAO_ANIMATED_CLIPS');
const audioFile = path.resolve('EDITORIAL_LIBRARY/episode05-completo.mp3');
const outputFile = path.resolve('EDITORIAL_LIBRARY/Filme_Abraao_e_as_Estrelas.mp4');
const desktopFile = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Filme_Abraao_e_as_Estrelas.mp4';
const tempDir = path.resolve('EDITORIAL_LIBRARY/TEMP_CINEMA_BUILD');

if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

console.log('=== TOON TALES KIDS: CINEMATIC MASTERPIECE FILM PRODUCTION ===');
console.log('Target duration: 00:06:25.44 (385.44s) | 1080p Full HD | 25 FPS\n');

// 12 Master Narrative Segments
const timeline = [
  // 0: Abertura Musical & Apresentação (Vinheta)
  {
    name: '00_abertura_vinheta',
    duration: 23.5,
    type: 'single_image',
    image: path.join(scenesDir, 'cover_abraao.jpg'),
    zoomExpr: "zoompan=z='min(zoom+0.0003,1.08)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=588:s=1920x1080:fps=25"
  },
  // 1: Cena 1 - Ur dos Caldeus (Uma Voz no Silêncio)
  {
    name: '01_ur_deserto',
    duration: 21.0,
    type: 'composite',
    image: path.join(scenesDir, 'scene_01_ur_deserto.jpg'),
    clip: path.join(clipsDir, 'clip_01_ur_deserto.mp4'),
    p1Duration: 6.0,
    p2Duration: 5.0,
    p3Duration: 10.0,
    p1Expr: "zoompan=z='min(zoom+0.0003,1.05)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=150:s=1920x1080:fps=25",
    p3Expr: "zoompan=z='1.05+0.0002*on':x='iw/2-(iw/zoom/2)+on*0.1':y='ih/2-(ih/zoom/2)':d=250:s=1920x1080:fps=25"
  },
  // 2: Cena 2 - O Chamado Divino (A Voz de Deus)
  {
    name: '02_chamado',
    duration: 26.5,
    type: 'composite',
    image: path.join(scenesDir, 'scene_02_chamado.jpg'),
    clip: path.join(clipsDir, 'clip_02_chamado.mp4'),
    p1Duration: 7.0,
    p2Duration: 5.0,
    p3Duration: 14.5,
    p1Expr: "zoompan=z='min(zoom+0.0003,1.05)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=175:s=1920x1080:fps=25",
    p3Expr: "zoompan=z='1.05+0.0002*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)-on*0.1':d=363:s=1920x1080:fps=25"
  },
  // 3: Cena 3 - A Decisão com Sara na Tenda
  {
    name: '03_sara_tenda',
    duration: 21.5,
    type: 'composite',
    image: path.join(scenesDir, 'scene_03_sara_tenda.jpg'),
    clip: path.join(clipsDir, 'clip_03_sara_tenda.mp4'),
    p1Duration: 4.0,
    p2Duration: 5.0,
    p3Duration: 12.5,
    p1Expr: "zoompan=z='min(zoom+0.0003,1.04)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=100:s=1920x1080:fps=25",
    p3Expr: "zoompan=z='1.04+0.0002*on':x='iw/2-(iw/zoom/2)+on*0.15':y='ih/2-(ih/zoom/2)':d=313:s=1920x1080:fps=25"
  },
  // 4: Cena 4 - A Grande Caravana no Deserto
  {
    name: '04_caravana',
    duration: 21.5,
    type: 'composite',
    image: path.join(scenesDir, 'scene_04_caravana.jpg'),
    clip: path.join(clipsDir, 'clip_04_caravana.mp4'),
    p1Duration: 6.0,
    p2Duration: 5.0,
    p3Duration: 10.5,
    p1Expr: "zoompan=z=1.06:x='if(lte(on,1),(iw-iw/zoom)*0.1,x+0.3)':y='(ih-ih/zoom)/2':d=150:s=1920x1080:fps=25",
    p3Expr: "zoompan=z=1.08:x='if(lte(on,1),(iw-iw/zoom)*0.3,x+0.2)':y='(ih-ih/zoom)/2':d=263:s=1920x1080:fps=25"
  },
  // 5: Cena 5 - A Terra Prometida & O Altar de Canaã
  {
    name: '05_canaa_altar',
    duration: 16.8,
    type: 'composite',
    image: path.join(scenesDir, 'scene_05_canaa_altar.jpg'),
    clip: path.join(clipsDir, 'clip_05_canaa_altar.mp4'),
    p1Duration: 4.0,
    p2Duration: 5.0,
    p3Duration: 7.8,
    p1Expr: "zoompan=z='min(zoom+0.0003,1.04)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=100:s=1920x1080:fps=25",
    p3Expr: "zoompan=z='1.04+0.0003*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)-on*0.15':d=195:s=1920x1080:fps=25"
  },
  // 6: Cena 6 - As Estrelas do Céu & A Grande Promessa
  {
    name: '06_estrelas',
    duration: 22.0,
    type: 'composite',
    image: path.join(scenesDir, 'scene_06_estrelas.jpg'),
    clip: path.join(clipsDir, 'clip_06_estrelas.mp4'),
    p1Duration: 4.0,
    p2Duration: 5.0,
    p3Duration: 13.0,
    p1Expr: "zoompan=z='min(zoom+0.0003,1.04)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=100:s=1920x1080:fps=25",
    p3Expr: "zoompan=z='1.04+0.0002*on':x='iw/2-(iw/zoom/2)':y='if(lte(on,1),(ih-ih/zoom)*0.7,max((ih-ih/zoom)*0.1,y-0.25))':d=325:s=1920x1080:fps=25"
  },
  // 7: Cena 7 - A Aliança & O Novo Nome Abraão
  {
    name: '07_alianca_futuro',
    duration: 38.0,
    type: 'composite',
    image: path.join(scenesDir, 'scene_07_alianca_futuro.jpg'),
    clip: path.join(clipsDir, 'clip_07_alianca_futuro.mp4'),
    p1Duration: 8.0,
    p2Duration: 5.0,
    p3Duration: 25.0,
    p1Expr: "zoompan=z='min(zoom+0.0003,1.06)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=200:s=1920x1080:fps=25",
    p3Expr: "zoompan=z='1.06+0.00015*on':x='iw/2-(iw/zoom/2)+on*0.1':y='ih/2-(ih/zoom/2)':d=625:s=1920x1080:fps=25"
  },
  // 8: Cena 8 - Os Três Visitantes sob os Carvalhos
  {
    name: '08_visitantes',
    duration: 28.9,
    type: 'composite',
    image: path.join(scenesDir, 'scene_08_visitantes.jpg'),
    clip: path.join(clipsDir, 'clip_08_visitantes.mp4'),
    p1Duration: 6.0,
    p2Duration: 5.0,
    p3Duration: 17.9,
    p1Expr: "zoompan=z='min(zoom+0.0003,1.05)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=150:s=1920x1080:fps=25",
    p3Expr: "zoompan=z='1.05+0.0002*on':x='iw/2-(iw/zoom/2)+on*0.12':y='ih/2-(ih/zoom/2)':d=448:s=1920x1080:fps=25"
  },
  // 9: Cena 9 - O Menino do Riso: Nasce Isaque!
  {
    name: '09_isaque_nascimento',
    duration: 19.9,
    type: 'composite',
    image: path.join(scenesDir, 'scene_09_isaque_nascimento.jpg'),
    clip: path.join(clipsDir, 'clip_09_isaque_nascimento.mp4'),
    p1Duration: 4.0,
    p2Duration: 5.0,
    p3Duration: 10.9,
    p1Expr: "zoompan=z='min(zoom+0.0003,1.04)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=100:s=1920x1080:fps=25",
    p3Expr: "zoompan=z='1.04+0.0002*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)-on*0.1':d=273:s=1920x1080:fps=25"
  },
  // 10: Cena 10 - A Grande Lição de Fé & Isaque sob as Estrelas
  {
    name: '10_isaque_estrelas',
    duration: 45.4,
    type: 'composite',
    image: path.join(scenesDir, 'scene_10_isaque_estrelas.jpg'),
    clip: path.join(clipsDir, 'clip_10_isaque_estrelas.mp4'),
    p1Duration: 8.0,
    p2Duration: 5.0,
    p3Duration: 32.4,
    p1Expr: "zoompan=z='min(zoom+0.0003,1.05)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=200:s=1920x1080:fps=25",
    p3Expr: "zoompan=z='1.05+0.00015*on':x='iw/2-(iw/zoom/2)':y='if(lte(on,1),(ih-ih/zoom)*0.7,max((ih-ih/zoom)*0.1,y-0.15))':d=810:s=1920x1080:fps=25"
  },
  // 11: Encerramento Oficial & Canção Tema
  {
    name: '11_encerramento_tema',
    duration: 100.44,
    type: 'single_image',
    image: path.join(scenesDir, 'cover_abraao.jpg'),
    zoomExpr: "zoompan=z='min(zoom+0.0001,1.10)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=2511:s=1920x1080:fps=25"
  }
];

const segmentFiles = [];

for (let i = 0; i < timeline.length; i++) {
  const seg = timeline[i];
  const segOutputFile = path.join(tempDir, `final_seg_${i.toString().padStart(2, '0')}.mp4`);
  segmentFiles.push(segOutputFile);

  console.log(`[SEGMENT ${i + 1}/12] Processing ${seg.name} (${seg.duration}s)...`);

  if (fs.existsSync(segOutputFile) && fs.statSync(segOutputFile).size > 500000) {
    console.log(`[SKIP] ${seg.name} already rendered (${(fs.statSync(segOutputFile).size / (1024 * 1024)).toFixed(2)} MB)`);
    continue;
  }

  if (seg.type === 'single_image') {
    execFileSync(ffmpegStatic, [
      '-y',
      '-i', seg.image,
      '-vf', `scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,${seg.zoomExpr}`,
      '-c:v', 'libx264',
      '-preset', 'veryfast',
      '-crf', '19',
      '-pix_fmt', 'yuv420p',
      segOutputFile
    ]);
  } else if (seg.type === 'composite') {
    const p1File = path.join(tempDir, `sub_${i}_p1.mp4`);
    const p2File = path.join(tempDir, `sub_${i}_p2.mp4`);
    const p3File = path.join(tempDir, `sub_${i}_p3.mp4`);

    // Part 1: Establishing Shot
    execFileSync(ffmpegStatic, [
      '-y',
      '-i', seg.image,
      '-vf', `scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,${seg.p1Expr}`,
      '-c:v', 'libx264',
      '-preset', 'veryfast',
      '-crf', '19',
      '-pix_fmt', 'yuv420p',
      p1File
    ]);

    // Part 2: Living 3D Animated Hero Shot
    execFileSync(ffmpegStatic, [
      '-y',
      '-i', seg.clip,
      '-t', seg.p2Duration.toString(),
      '-vf', 'scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,fps=25',
      '-c:v', 'libx264',
      '-preset', 'veryfast',
      '-crf', '19',
      '-pix_fmt', 'yuv420p',
      p2File
    ]);

    // Part 3: Emotional Closing / Transition Shot
    execFileSync(ffmpegStatic, [
      '-y',
      '-i', seg.image,
      '-vf', `scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,${seg.p3Expr}`,
      '-c:v', 'libx264',
      '-preset', 'veryfast',
      '-crf', '19',
      '-pix_fmt', 'yuv420p',
      p3File
    ]);

    // Concat Part 1 + Part 2 + Part 3
    execFileSync(ffmpegStatic, [
      '-y',
      '-i', p1File,
      '-i', p2File,
      '-i', p3File,
      '-filter_complex', '[0:v][1:v][2:v]concat=n=3:v=1:a=0[v]',
      '-map', '[v]',
      '-c:v', 'libx264',
      '-preset', 'veryfast',
      '-crf', '19',
      '-pix_fmt', 'yuv420p',
      segOutputFile
    ]);
  }

  console.log(`[OK] Completed Segment ${i + 1}: ${path.basename(segOutputFile)}`);
}

// Concatenate all 12 master segments and mux with master audio
console.log('\n[CONCAT] Merging all 12 narrative scenes with master audio (episode05-completo.mp3)...');
const concatInputs = segmentFiles.flatMap((f) => ['-i', f]);
const filterInputs = segmentFiles.map((_, idx) => `[${idx}:v]`).join('');
const filterComplex = `${filterInputs}concat=n=${segmentFiles.length}:v=1:a=0[outv]`;

execFileSync(ffmpegStatic, [
  '-y',
  ...concatInputs,
  '-i', audioFile,
  '-filter_complex', filterComplex,
  '-map', '[outv]',
  `-map`, `${segmentFiles.length}:a`,
  '-c:v', 'libx264',
  '-preset', 'fast',
  '-crf', '19',
  '-pix_fmt', 'yuv420p',
  '-c:a', 'aac',
  '-b:a', '192k',
  '-shortest',
  outputFile
]);

console.log(`\n[SUCCESS] Master Film Generated: ${outputFile}`);
const stats = fs.statSync(outputFile);
console.log(`File size: ${(stats.size / (1024 * 1024)).toFixed(2)} MB`);

// Overwrite Desktop file
fs.copyFileSync(outputFile, desktopFile);
console.log(`[DESKTOP UPDATED]: ${desktopFile}`);

// Upload to Cloudflare R2
console.log('\n[R2] Uploading master film to Cloudflare R2...');
const r2Client = new S3Client({
  region: 'auto',
  endpoint: process.env.CLOUDFLARE_R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY,
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_KEY,
  },
});

(async () => {
  const stream = fs.createReadStream(outputFile);
  const command = new PutObjectCommand({
    Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
    Key: 'videos/Filme_Abraao_e_as_Estrelas.mp4',
    Body: stream,
    ContentType: 'video/mp4',
    CacheControl: 'public, max-age=3600',
  });
  await r2Client.send(command);
  console.log('[R2 COMPLETE] Live at: https://pub-bf22f5d21d6d4607a123c603ac5632d1.r2.dev/videos/Filme_Abraao_e_as_Estrelas.mp4');
})();
