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

async function runLipSync() {
  console.log('=== TESTANDO LIP-SYNC REAL (BOCA MEXENDO NA FALA) ===');

  const abrahamFace = path.resolve('EDITORIAL_LIBRARY/LIPSYNC_FACES/abraham_portrait.jpg');
  const abrahamAudio = path.resolve('EDITORIAL_LIBRARY/DEMO_SAMPLE_DIALOGUE/02_abraao.mp3');

  const imgUrl = await uploadToR2(abrahamFace, 'staging/abraham_portrait.jpg', 'image/jpeg');
  const audUrl = await uploadToR2(abrahamAudio, 'staging/02_abraao.mp3', 'audio/mpeg');

  console.log('Image:', imgUrl);
  console.log('Audio:', audUrl);

  console.log('Chamando SadTalker no fal.ai...');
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

  const { status_url, response_url } = queueData;
  const startTime = Date.now();

  while (true) {
    await new Promise(r => setTimeout(r, 4000));
    const elapsed = Math.round((Date.now() - startTime) / 1000);
    const sRes = await fetch(status_url, {
      headers: { 'Authorization': `Key ${falKey}` }
    });
    const sData = await sRes.json();
    console.log(`[${elapsed}s] Status: ${sData.status}`);

    if (sData.status === 'COMPLETED') {
      const rRes = await fetch(response_url, {
        headers: { 'Authorization': `Key ${falKey}` }
      });
      const resJson = await rRes.json();
      console.log('Result:', JSON.stringify(resJson, null, 2));

      const vUrl = resJson.video?.url;
      if (vUrl) {
        const vRes = await fetch(vUrl);
        const vBuf = Buffer.from(await vRes.arrayBuffer());
        const out = path.resolve('EDITORIAL_LIBRARY/LIPSYNC_FACES/abraham_speaking.mp4');
        fs.writeFileSync(out, vBuf);
        console.log(`[SUCESSO] Abraao falando com lip-sync salvo: ${out} (${(vBuf.length / 1024).toFixed(1)} KB)`);
      }
      break;
    } else if (sData.status === 'FAILED') {
      throw new Error(`SadTalker failed: ${JSON.stringify(sData)}`);
    }
  }
}

runLipSync().catch(console.error);
