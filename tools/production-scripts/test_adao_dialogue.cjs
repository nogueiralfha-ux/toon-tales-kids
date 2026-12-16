const ffmpeg = require('ffmpeg-static');
const cp = require('child_process');
const fs = require('fs');
const path = require('path');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

const falKey = process.env.FAL_KEY;
const r2Client = new S3Client({
  region: 'auto',
  endpoint: process.env.CLOUDFLARE_R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY,
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_KEY,
  },
});

async function uploadToR2(localPath, key, contentType) {
  const buf = fs.readFileSync(localPath);
  const cmd = new PutObjectCommand({
    Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
    Key: key,
    Body: buf,
    ContentType: contentType,
  });
  await r2Client.send(cmd);
  return `https://pub-bf22f5d21d6d4607a123c603ac5632d1.r2.dev/${key}`;
}

async function testDialogue() {
  console.log('Extracting audio for Adão: "Que lugar incrível!" (65.6s - 67.8s)...');
  const audioOut = 'test_dialogue_adao_incrivel.mp3';
  cp.execFileSync(ffmpeg, [
    '-y',
    '-ss', '65.6',
    '-t', '2.2',
    '-i', 'EPISODIO_02_ADAO_E_EVA_AUDIO_COMPLETO.mp3',
    '-c:a', 'libmp3lame',
    '-b:a', '192k',
    audioOut
  ]);

  const faceImg = path.resolve('EDITORIAL_LIBRARY/CHARACTERS/ADAO ORIGINAL(1).jpg');
  console.log('Uploading face and audio to R2...');
  const imgUrl = await uploadToR2(faceImg, 'staging/adao_test_face.jpg', 'image/jpeg');
  const audUrl = await uploadToR2(audioOut, 'staging/adao_test_audio.mp3', 'audio/mpeg');

  console.log('Calling SadTalker on fal.ai...');
  const submitRes = await fetch('https://queue.fal.run/fal-ai/sadtalker', {
    method: 'POST',
    headers: {
      'Authorization': `Key ${falKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      source_image_url: imgUrl,
      driven_audio_url: audUrl
    })
  });

  const queueData = await submitRes.json();
  console.log('Queue data:', queueData);
  if (!queueData.status_url) {
    console.error('No status_url returned:', queueData);
    return;
  }

  const { status_url, response_url } = queueData;
  const startTime = Date.now();
  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 3000));
    const sRes = await fetch(status_url, { headers: { 'Authorization': `Key ${falKey}` } });
    const sData = await sRes.json();
    console.log(`[${Math.round((Date.now() - startTime) / 1000)}s] Status: ${sData.status}`);
    if (sData.status === 'COMPLETED') {
      const rRes = await fetch(response_url, { headers: { 'Authorization': `Key ${falKey}` } });
      const resJson = await rRes.json();
      const vUrl = resJson.video?.url;
      console.log('Video URL:', vUrl);
      if (vUrl) {
        const vRes = await fetch(vUrl);
        const vBuf = Buffer.from(await vRes.arrayBuffer());
        fs.writeFileSync('test_adao_lipsync_result.mp4', vBuf);
        console.log(`[SUCCESS] Saved test_adao_lipsync_result.mp4 (${(vBuf.length / 1024).toFixed(1)} KB)`);
      }
      return;
    }
    if (sData.status === 'FAILED') {
      console.error('Failed:', sData);
      return;
    }
  }
}

testDialogue().catch(console.error);
