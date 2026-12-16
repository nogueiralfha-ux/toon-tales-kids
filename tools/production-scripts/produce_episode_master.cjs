const fs = require('fs');
const path = require('path');
const jpeg = require('jpeg-js');
const PDFDocument = require('pdfkit');
const { execFileSync } = require('child_process');
const ffmpegStatic = require('ffmpeg-static');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

const specPath = process.argv[2];
if (!specPath) {
  console.error('Uso: node produce_episode_master.cjs <episodes_specs/epXX.json>');
  process.exit(1);
}

const spec = JSON.parse(fs.readFileSync(path.resolve(specPath), 'utf8'));

const scenesDir = path.resolve(spec.scenesDir);
const lineartsDir = path.resolve(spec.lineartsDir);
const audioDir = path.resolve(spec.audioDir);
const tempDir = path.resolve(spec.tempDir);
const outIllPdf = path.resolve(spec.illustratedPdfName);
const outColPdf = path.resolve(spec.coloringPdfName);
const outMp4 = path.resolve('EDITORIAL_LIBRARY', spec.videoName);

if (!fs.existsSync(lineartsDir)) fs.mkdirSync(lineartsDir, { recursive: true });
if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

// ==================== 1. SOBEL LINE ARTS ====================
function processLineArt(inPath, outPath) {
  const jpegData = fs.readFileSync(inPath);
  const raw = jpeg.decode(jpegData, { useTArray: true });
  const w = raw.width;
  const h = raw.height;
  const gray = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    gray[i] = Math.round(0.299 * raw.data[i * 4] + 0.587 * raw.data[i * 4 + 1] + 0.114 * raw.data[i * 4 + 2]);
  }
  const smooth = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    const yw = y * w, yPrev = yw - w, yNext = yw + w;
    for (let x = 1; x < w - 1; x++) {
      const sum = gray[yPrev + x - 1] + gray[yPrev + x] + gray[yPrev + x + 1]
                + gray[yw + x - 1] + gray[yw + x] + gray[yw + x + 1]
                + gray[yNext + x - 1] + gray[yNext + x] + gray[yNext + x + 1];
      smooth[yw + x] = Math.round(sum / 9);
    }
  }
  const edges = new Uint8Array(w * h);
  for (let y = 2; y < h - 2; y++) {
    const yw = y * w, yPrev = yw - w, yNext = yw + w;
    for (let x = 2; x < w - 2; x++) {
      const gx = -smooth[yPrev + x - 1] + smooth[yPrev + x + 1] - 2 * smooth[yw + x - 1] + 2 * smooth[yw + x + 1] - smooth[yNext + x - 1] + smooth[yNext + x + 1];
      const gy = -smooth[yPrev + x - 1] - 2 * smooth[yPrev + x] - smooth[yPrev + x + 1] + smooth[yNext + x - 1] + 2 * smooth[yNext + x] + smooth[yNext + x + 1];
      edges[yw + x] = Math.min(255, Math.sqrt(gx * gx + gy * gy)) > 36 ? 255 : 0;
    }
  }
  const outData = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const yw = y * w;
    for (let x = 0; x < w; x++) {
      const idx = (yw + x) * 4;
      const isEdge =
        edges[yw + x] === 255 ||
        (x + 1 < w && edges[yw + x + 1] === 255) ||
        (y + 1 < h && edges[(y + 1) * w + x] === 255) ||
        (x + 1 < w && y + 1 < h && edges[(y + 1) * w + x + 1] === 255);
      const val = isEdge ? 0 : 255;
      outData[idx] = val; outData[idx + 1] = val; outData[idx + 2] = val; outData[idx + 3] = 255;
    }
  }
  const encoded = jpeg.encode({ data: outData, width: w, height: h }, 92);
  fs.writeFileSync(outPath, encoded.data);
}

// ==================== 2. ILLUSTRATED BOOK PDF ====================
function buildIllustratedBook() {
  return new Promise((resolve, reject) => {
    const PAGE_W = 595.28, PAGE_H = 841.89;
    const P = spec.palette;
    const doc = new PDFDocument({ size: 'A4', margins: { top: 0, bottom: 0, left: 0, right: 0 }, autoFirstPage: false });
    const ws = fs.createWriteStream(outIllPdf);
    doc.pipe(ws);

    // Cover
    doc.addPage();
    doc.rect(0, 0, PAGE_W, PAGE_H).fill(P.navy);
    doc.rect(20, 20, PAGE_W - 40, PAGE_H - 40).strokeColor(P.gold).lineWidth(2).stroke();
    doc.roundedRect((PAGE_W - 240) / 2, 45, 240, 30, 15).fillAndStroke(P.goldLight, P.gold);
    doc.fillColor(P.goldDark).font('Helvetica-Bold').fontSize(11).text('TOON TALES KIDS • SÉRIE BÍBLICA 3D', (PAGE_W - 240) / 2, 54, { width: 240, align: 'center' });
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(26).text(spec.bookTitle, 20, 95, { width: PAGE_W - 40, align: 'center' });
    doc.fillColor(P.goldLight).font('Helvetica-Bold').fontSize(15).text(spec.bookSubtitle, 20, 134, { width: PAGE_W - 40, align: 'center' });

    const coverImg = path.join(scenesDir, spec.coverSceneFile);
    if (fs.existsSync(coverImg)) {
      doc.save();
      doc.roundedRect((PAGE_W - 460) / 2, 175, 460, 258, 12).clip();
      doc.image(coverImg, (PAGE_W - 460) / 2, 175, { width: 460, height: 258 });
      doc.restore();
      doc.roundedRect((PAGE_W - 460) / 2, 175, 460, 258, 12).strokeColor(P.gold).lineWidth(2.5).stroke();
    }

    const infoY = 460;
    doc.roundedRect(45, infoY, PAGE_W - 90, 195, 12).fillAndStroke(P.primary, P.border);
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(13).text(spec.coverHeadline, 55, infoY + 16, { width: PAGE_W - 110, align: 'center' });
    doc.fillColor(P.light).font('Helvetica').fontSize(10).text(spec.coverSynopsis, 60, infoY + 42, { width: PAGE_W - 120, align: 'center', lineGap: 3.5 });

    let startBX = (PAGE_W - (3 * 150 + 16)) / 2;
    spec.coverBadges.forEach((b) => {
      doc.roundedRect(startBX, infoY + 145, 150, 28, 6).fillAndStroke(P.goldLight, P.gold);
      doc.fillColor(P.goldDark).font('Helvetica-Bold').fontSize(8.5).text(b, startBX, infoY + 153, { width: 150, align: 'center' });
      startBX += 158;
    });
    doc.fillColor(P.light).font('Helvetica').fontSize(9).text(spec.footerLabel, 0, PAGE_H - 50, { width: PAGE_W, align: 'center' });

    // 10 Story Pages
    spec.acts.forEach((act, idx) => {
      doc.addPage();
      const pageNum = idx + 2;
      doc.roundedRect(36, 24, 130, 22, 11).fillAndStroke(P.light, P.primary);
      doc.fillColor(P.navy).font('Helvetica-Bold').fontSize(9).text(act.badge, 36, 30, { width: 130, align: 'center', lineBreak: false });
      doc.fillColor(P.navy).font('Helvetica-Bold').fontSize(13).text(act.title, 175, 27, { width: PAGE_W - 230, lineBreak: false });
      doc.roundedRect(PAGE_W - 76, 24, 40, 22, 11).fillAndStroke(P.goldLight, P.gold);
      doc.fillColor(P.goldDark).font('Helvetica-Bold').fontSize(9).text(String(pageNum), PAGE_W - 76, 30, { width: 40, align: 'center' });
      doc.strokeColor('#E2E8F0').lineWidth(1).moveTo(36, 52).lineTo(PAGE_W - 36, 52).stroke();

      const fullImg = path.join(scenesDir, act.file);
      const imgX = (PAGE_W - 480) / 2, imgY = 62;
      if (fs.existsSync(fullImg)) {
        doc.save();
        doc.roundedRect(imgX, imgY, 480, 270, 8).clip();
        doc.image(fullImg, imgX, imgY, { width: 480, height: 270 });
        doc.restore();
        doc.roundedRect(imgX, imgY, 480, 270, 8).strokeColor(P.gold).lineWidth(1.5).stroke();
      }

      let textY = imgY + 286;
      act.paragraphs.forEach((p) => {
        doc.fillColor('#0F172A').font('Helvetica').fontSize(10.5).text(p, 42, textY, { width: PAGE_W - 84, align: 'justify', lineGap: 3.5 });
        textY += doc.heightOfString(p, { width: PAGE_W - 84, lineGap: 3.5 }) + 8;
      });

      const cardY = PAGE_H - 105;
      doc.roundedRect(38, cardY, PAGE_W - 76, 68, 8).fillAndStroke(P.light, P.border);
      doc.fillColor(P.navy).font('Helvetica-Bold').fontSize(10).text('💡 Dica de Luz:', 50, cardY + 10);
      doc.fillColor('#0F172A').font('Helvetica-Oblique').fontSize(9.5).text(act.moral, 50, cardY + 26, { width: PAGE_W - 100, lineGap: 2.5 });
      doc.fillColor('#475569').font('Helvetica').fontSize(8).text(spec.footerLabel, 36, PAGE_H - 24, { width: PAGE_W - 72, align: 'center' });
    });

    // Page 12: Conclusion & Prayer
    doc.addPage();
    doc.roundedRect(36, 24, 130, 22, 11).fillAndStroke(P.light, P.primary);
    doc.fillColor(P.navy).font('Helvetica-Bold').fontSize(9).text('ENCERRAMENTO', 36, 30, { width: 130, align: 'center' });
    doc.fillColor(P.navy).font('Helvetica-Bold').fontSize(13).text('Conclusão & Oração em Família', 175, 27);
    doc.roundedRect(PAGE_W - 76, 24, 40, 22, 11).fillAndStroke(P.goldLight, P.gold);
    doc.fillColor(P.goldDark).font('Helvetica-Bold').fontSize(9).text('12', PAGE_W - 76, 30, { width: 40, align: 'center' });

    doc.roundedRect(36, 64, PAGE_W - 72, 165, 10).fillAndStroke(P.light, P.primary);
    doc.fillColor(P.navy).font('Helvetica-Bold').fontSize(14).text(spec.conclusionTitle, 48, 78, { width: PAGE_W - 96, align: 'center' });
    doc.fillColor('#0F172A').font('Helvetica').fontSize(10).text(spec.conclusionPoints, 52, 104, { width: PAGE_W - 104, lineGap: 3.5 });

    doc.roundedRect(36, 245, PAGE_W - 72, 110, 10).fillAndStroke(P.goldLight, P.gold);
    doc.fillColor(P.goldDark).font('Helvetica-Bold').fontSize(12).text('📜 Versículos para Memorizar em Família', 48, 257, { width: PAGE_W - 96, align: 'center' });
    doc.fillColor('#0F172A').font('Helvetica-Oblique').fontSize(9.5).text(spec.memoryVerses, 52, 281, { width: PAGE_W - 104, align: 'center', lineGap: 3.5 });

    doc.roundedRect(36, 370, PAGE_W - 72, 180, 10).fillAndStroke(P.light, P.border);
    doc.fillColor(P.navy).font('Helvetica-Bold').fontSize(13).text('🙏 Momento de Oração com as Crianças', 48, 384, { width: PAGE_W - 96, align: 'center' });
    doc.fillColor('#0F172A').font('Helvetica').fontSize(10).text(spec.familyPrayer, 52, 410, { width: PAGE_W - 104, align: 'center', lineGap: 3.5 });

    doc.end();
    ws.on('finish', resolve);
    ws.on('error', reject);
  });
}

// ==================== 3. COLORING BOOK PDF ====================
function buildColoringBook() {
  return new Promise((resolve, reject) => {
    const PAGE_W = 595.28, PAGE_H = 841.89;
    const P = spec.palette;
    const doc = new PDFDocument({ size: 'A4', margins: { top: 0, bottom: 0, left: 0, right: 0 }, autoFirstPage: false });
    const ws = fs.createWriteStream(outColPdf);
    doc.pipe(ws);

    // Cover
    doc.addPage();
    doc.rect(0, 0, PAGE_W, PAGE_H).fill(P.light);
    doc.rect(20, 20, PAGE_W - 40, PAGE_H - 40).strokeColor(P.primary).lineWidth(3).stroke();
    doc.roundedRect((PAGE_W - 260) / 2, 45, 260, 32, 16).fillAndStroke('#FFFFFF', P.primary);
    doc.fillColor(P.navy).font('Helvetica-Bold').fontSize(11).text('LIVRO OFICIAL DE COLORIR • EDIÇÃO KIDS', (PAGE_W - 260) / 2, 55, { width: 260, align: 'center' });
    doc.fillColor(P.navy).font('Helvetica-Bold').fontSize(26).text(spec.bookTitle, 20, 95, { width: PAGE_W - 40, align: 'center' });
    doc.fillColor(P.primary).font('Helvetica-Bold').fontSize(15).text(`${spec.bookSubtitle} • Para Colorir`, 20, 138, { width: PAGE_W - 40, align: 'center' });

    const frameX = (PAGE_W - 460) / 2, frameY = 175;
    doc.roundedRect(frameX, frameY, 460, 260, 12).fillAndStroke('#FFFFFF', P.border);
    const sampleLine = path.join(lineartsDir, spec.coverSceneFile.replace('.jpg', '_lineart.jpg'));
    if (fs.existsSync(sampleLine)) {
      doc.save();
      doc.roundedRect(frameX + 8, frameY + 8, 444, 244, 8).clip();
      doc.image(sampleLine, frameX + 8, frameY + 8, { width: 444, height: 244 });
      doc.restore();
    }

    const artistY = 465;
    doc.roundedRect(45, artistY, PAGE_W - 90, 195, 12).fillAndStroke('#FFFFFF', P.primary);
    doc.fillColor(P.navy).font('Helvetica-Bold').fontSize(14).text('🎨 Ficha do Pequeno Artista de Deus', 55, artistY + 18, { width: PAGE_W - 110, align: 'center' });
    doc.fillColor('#334155').font('Helvetica').fontSize(11)
      .text('Nome do Artista: ____________________________________________________', 65, artistY + 54)
      .text('Idade: ____________ anos     Data de Início: _____ / _____ / 2026', 65, artistY + 88)
      .text('Cores Favoritas: ____________________________________________________', 65, artistY + 122);
    doc.fillColor(P.primary).font('Helvetica-Bold').fontSize(10).text(spec.coloringMotto, 55, artistY + 158, { width: PAGE_W - 110, align: 'center' });

    // 10 Coloring Pages
    spec.acts.forEach((act, idx) => {
      doc.addPage();
      const pageNum = idx + 2;
      doc.roundedRect(36, 24, 110, 22, 11).fillAndStroke(P.light, P.primary);
      doc.fillColor(P.navy).font('Helvetica-Bold').fontSize(9).text('PINTURA 3D', 36, 30, { width: 110, align: 'center' });
      doc.fillColor(P.navy).font('Helvetica-Bold').fontSize(13).text(act.title, 155, 27, { width: PAGE_W - 210, lineBreak: false });
      doc.roundedRect(PAGE_W - 76, 24, 40, 22, 11).fillAndStroke(P.goldLight, P.gold);
      doc.fillColor(P.goldDark).font('Helvetica-Bold').fontSize(9).text(String(pageNum), PAGE_W - 76, 30, { width: 40, align: 'center' });
      doc.strokeColor('#E2E8F0').lineWidth(1).moveTo(36, 52).lineTo(PAGE_W - 36, 52).stroke();

      const linePath = path.join(lineartsDir, act.file.replace('.jpg', '_lineart.jpg'));
      const imgX = (PAGE_W - 490) / 2, imgY = 64;
      if (fs.existsSync(linePath)) {
        doc.save();
        doc.roundedRect(imgX, imgY, 490, 275, 10).clip();
        doc.image(linePath, imgX, imgY, { width: 490, height: 275 });
        doc.restore();
        doc.roundedRect(imgX, imgY, 490, 275, 10).strokeColor('#94A3B8').lineWidth(1.5).stroke();
      }

      const boxY = imgY + 291;
      doc.roundedRect(36, boxY, PAGE_W - 72, 80, 8).fillAndStroke(P.light, P.border);
      doc.fillColor(P.primary).font('Helvetica-Bold').fontSize(10.5).text(`Passagem Bíblica: ${act.ref}`, 48, boxY + 12);
      doc.fillColor('#1E293B').font('Helvetica').fontSize(10).text(act.coloringTip, 48, boxY + 34, { width: PAGE_W - 96, lineGap: 3 });
      doc.fillColor('#64748B').font('Helvetica').fontSize(9).text('Pintado com carinho por: ____________________________________   Data: _____ / _____ / ________', 36, boxY + 95, { width: PAGE_W - 72, align: 'center' });
    });

    // Page 12: Certificate
    doc.addPage();
    doc.rect(0, 0, PAGE_W, PAGE_H).fill('#F8FAFC');
    doc.rect(25, 25, PAGE_W - 50, PAGE_H - 50).strokeColor(P.primary).lineWidth(3).stroke();
    doc.rect(32, 32, PAGE_W - 64, PAGE_H - 64).strokeColor(P.gold).lineWidth(1.5).stroke();
    doc.fillColor(P.navy).font('Helvetica-Bold').fontSize(28).text('CERTIFICADO OFICIAL', 0, 75, { width: PAGE_W, align: 'center' });
    doc.fillColor(P.gold).font('Helvetica-Bold').fontSize(15).text('★ GRANDE ARTISTA MIRIM DA BÍBLIA ★', 0, 115, { width: PAGE_W, align: 'center' });
    doc.fillColor('#334155').font('Helvetica').fontSize(12).text('Certificamos com imensa alegria e louvor a Deus que', 0, 165, { width: PAGE_W, align: 'center' });
    doc.strokeColor('#94A3B8').lineWidth(1).moveTo(80, 235).lineTo(PAGE_W - 80, 235).stroke();
    doc.fillColor('#64748B').font('Helvetica-Oblique').fontSize(10).text('(Nome da Criança)', 0, 242, { width: PAGE_W, align: 'center' });
    doc.fillColor('#1E293B').font('Helvetica').fontSize(11).text(
      `concluiu com dedicação, talento e criatividade todas as ilustrações do livro\n\n"${spec.bookTitle}: AVENTURAS PARA COLORIR"\n\n${spec.certificateClosing}`,
      70, 275, { width: PAGE_W - 140, align: 'center', lineGap: 4 }
    );
    doc.circle(PAGE_W / 2, 435, 45).fillAndStroke(P.goldLight, P.gold);
    doc.fillColor(P.goldDark).font('Helvetica-Bold').fontSize(10).text('SELO DE\nEXCELÊNCIA\n★ ★ ★\nTOON TALES', PAGE_W / 2 - 40, 412, { width: 80, align: 'center' });

    doc.end();
    ws.on('finish', resolve);
    ws.on('error', reject);
  });
}

// ==================== 4. MASTER 1080p FILM + R2 UPLOAD ====================
async function runAll() {
  const missing = spec.acts.filter((a) => !fs.existsSync(path.join(scenesDir, a.file)));
  if (missing.length > 0) {
    throw new Error(`Faltam ${missing.length} cenas em ${scenesDir}: ${missing.map((m) => m.file).join(', ')}`);
  }

  console.log(`=== [1/4] GERANDO 10 LINE ARTS PARA ${spec.bookTitle} ===`);
  for (const act of spec.acts) {
    const inP = path.join(scenesDir, act.file);
    const outP = path.join(lineartsDir, act.file.replace('.jpg', '_lineart.jpg'));
    processLineArt(inP, outP);
  }

  console.log(`=== [2/4] GERANDO LIVROS PDF (ILUSTRADO + COLORIR) ===`);
  await buildIllustratedBook();
  await buildColoringBook();

  console.log(`=== [3/4] RENDERIZANDO FILME MASTER 1080p: ${spec.videoName} ===`);
  const audioMeta = JSON.parse(fs.readFileSync(path.join(audioDir, spec.audioMetaName), 'utf8'));
  const CAMERAS = [
    { zs: '1.00', ze: '1.08', cx: 'iw*0.50', cy: 'ih*0.50' },
    { zs: '1.08', ze: '1.17', cx: 'iw*0.46', cy: 'ih*0.50' },
    { zs: '1.10', ze: '1.20', cx: 'iw*0.54', cy: 'ih*0.48' },
  ];
  const actMap = {};
  spec.acts.forEach((a, idx) => {
    const key = `c${String(idx + 1).padStart(2, '0')}`;
    actMap[key] = path.join(scenesDir, a.file);
  });

  const actCount = {};
  const SHOTS = audioMeta.map((m) => {
    const actKey = m.id.slice(0, 3);
    const idxInAct = actCount[actKey] || 0;
    actCount[actKey] = idxInAct + 1;
    return {
      id: `shot_${m.id}`,
      file: actMap[actKey],
      dur: parseFloat((m.dur + 1.0).toFixed(2)),
      audio: path.join(audioDir, `${m.id}.mp3`),
      leadIn: 0.45,
      ...CAMERAS[idxInAct % CAMERAS.length],
    };
  });

  const totalDuration = SHOTS.reduce((acc, s) => acc + s.dur, 0);
  const segVids = [], segAuds = [];

  for (let i = 0; i < SHOTS.length; i++) {
    const s = SHOTS[i];
    const segVid = path.join(tempDir, `vid_${String(i).padStart(2, '0')}.mp4`);
    const segAud = path.join(tempDir, `aud_${String(i).padStart(2, '0')}.wav`);
    segVids.push(segVid); segAuds.push(segAud);

    const delayMs = Math.round(s.leadIn * 1000);
    execFileSync(ffmpegStatic, ['-y', '-i', s.audio, '-af', `adelay=${delayMs}|${delayMs},apad`, '-t', String(s.dur), '-ar', '44100', '-ac', '2', segAud]);

    const frames = Math.max(Math.round(s.dur * 25), 1);
    const zIncr = (parseFloat(s.ze) - parseFloat(s.zs)) / frames;
    const vf = `scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,zoompan=z='min(zoom+${zIncr.toFixed(7)},${s.ze})':x='${s.cx}-(iw/zoom/2)':y='${s.cy}-(ih/zoom/2)':d=${frames}:s=1920x1080:fps=25`;
    execFileSync(ffmpegStatic, ['-y', '-i', s.file, '-vf', vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', segVid]);
  }

  const vidList = path.join(tempDir, 'vid_list.txt');
  fs.writeFileSync(vidList, segVids.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');
  const rawVideo = path.join(tempDir, 'raw_video.mp4');
  execFileSync(ffmpegStatic, ['-y', '-f', 'concat', '-safe', '0', '-i', vidList, '-c', 'copy', rawVideo]);

  const audList = path.join(tempDir, 'aud_list.txt');
  fs.writeFileSync(audList, segAuds.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');
  const dialogueAudio = path.join(tempDir, 'dialogue_master.wav');
  execFileSync(ffmpegStatic, ['-y', '-f', 'concat', '-safe', '0', '-i', audList, dialogueAudio]);

  const bgMusic = path.resolve('assets/audio/trilha.mp3');
  const finalAudio = path.join(tempDir, 'final_soundtrack.aac');
  execFileSync(ffmpegStatic, [
    '-y', '-i', dialogueAudio, '-stream_loop', '-1', '-i', bgMusic,
    '-filter_complex', `[0:a]volume=1.3[vocal];[1:a]volume=0.18,afade=t=in:ss=0:d=3,afade=t=out:st=${Math.max(0, totalDuration - 4)}:d=4[music];[vocal][music]amix=inputs=2:duration=first:dropout_transition=2[out]`,
    '-map', '[out]', '-c:a', 'aac', '-b:a', '256k', finalAudio
  ]);

  execFileSync(ffmpegStatic, ['-y', '-i', rawVideo, '-i', finalAudio, '-c:v', 'copy', '-c:a', 'copy', '-movflags', '+faststart', outMp4]);

  // Copy to Desktop
  for (const desk of ['C:\\Users\\lucia\\OneDrive\\Área de Trabalho', 'C:\\Users\\lucia\\Desktop']) {
    try {
      if (fs.existsSync(desk)) {
        fs.copyFileSync(outIllPdf, path.join(desk, spec.illustratedPdfName));
        fs.copyFileSync(outColPdf, path.join(desk, spec.coloringPdfName));
        fs.copyFileSync(outMp4, path.join(desk, spec.videoName));
      }
    } catch (e) {}
  }

  console.log(`=== [4/4] ENVIANDO FILME E LIVROS PARA CLOUDFLARE R2 ===`);
  const r2Client = new S3Client({
    region: 'auto',
    endpoint: process.env.CLOUDFLARE_R2_ENDPOINT,
    credentials: {
      accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY,
      secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_KEY,
    },
  });

  const items = [
    { file: outMp4, key: `videos/${spec.videoName}`, type: 'video/mp4' },
    { file: outIllPdf, key: `ebooks/${spec.illustratedPdfName}`, type: 'application/pdf' },
    { file: outColPdf, key: `ebooks/${spec.coloringPdfName}`, type: 'application/pdf' },
  ];

  for (const item of items) {
    await r2Client.send(new PutObjectCommand({
      Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
      Key: item.key,
      Body: fs.readFileSync(item.file),
      ContentType: item.type,
    }));
    console.log(`[R2 OK] https://pub-bf22f5d21d6d4607a123c603ac5632d1.r2.dev/${item.key}`);
  }
}

runAll().catch((err) => { console.error(err); process.exit(1); });
