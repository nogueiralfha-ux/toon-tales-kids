const fs = require('fs');
const path = require('path');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

const falKey = process.env.FAL_KEY;
if (!falKey) {
  console.error('FAL_KEY not found in .env');
  process.exit(1);
}

const r2Client = new S3Client({
  region: 'auto',
  endpoint: process.env.CLOUDFLARE_R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY,
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_KEY,
  },
});

async function uploadToR2(localPath, r2Key) {
  console.log(`[R2] Uploading ${localPath} to ${r2Key}...`);
  const fileBuffer = fs.readFileSync(localPath);
  const command = new PutObjectCommand({
    Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
    Key: r2Key,
    Body: fileBuffer,
    ContentType: 'image/jpeg',
  });
  await r2Client.send(command);
  const publicUrl = `https://pub-bf22f5d21d6d4607a123c603ac5632d1.r2.dev/${r2Key}`;
  console.log(`[R2] Upload complete: ${publicUrl}`);
  return publicUrl;
}

async function vivifyKling(imageUrl, prompt, outputVideoPath) {
  console.log('\n[FAL.AI] Submitting Image-to-Video to fal-ai/kling-video/v1/standard/image-to-video...');
  const endpoint = 'fal-ai/kling-video/v1/standard/image-to-video';
  
  const payload = {
    prompt: prompt,
    image_url: imageUrl,
    duration: '5',
    aspect_ratio: '16:9'
  };

  const queueUrl = `https://queue.fal.run/${endpoint}`;
  const submitRes = await fetch(queueUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Key ${falKey}`,
      'Content-Type': 'application/json',
      'User-Agent': 'ToonTalesKids/1.0'
    },
    body: JSON.stringify(payload)
  });

  if (!submitRes.ok) {
    const errText = await submitRes.text();
    throw new Error(`Submit failed HTTP ${submitRes.status}: ${errText}`);
  }

  const queueData = await submitRes.json();
  const { status_url, response_url, request_id } = queueData;
  console.log(`[QUEUED] Request ID: ${request_id}`);
  console.log(`[STATUS URL] ${status_url}`);

  const startTime = Date.now();
  let completedData = null;

  while (!completedData) {
    await new Promise(r => setTimeout(r, 4000));
    const elapsed = Math.round((Date.now() - startTime) / 1000);
    
    const statusRes = await fetch(status_url, {
      headers: {
        'Authorization': `Key ${falKey}`
      }
    });

    if (!statusRes.ok) {
      console.log(`[WARN] Status check returned ${statusRes.status}, retrying...`);
      continue;
    }

    const statusData = await statusRes.json();
    console.log(`[${elapsed}s] Status: ${statusData.status}`);

    if (statusData.status === 'COMPLETED') {
      const resultRes = await fetch(response_url, {
        headers: {
          'Authorization': `Key ${falKey}`
        }
      });
      completedData = await resultRes.json();
      break;
    } else if (statusData.status === 'FAILED' || statusData.status === 'ERROR') {
      throw new Error(`Generation failed: ${JSON.stringify(statusData)}`);
    }
  }

  console.log('[COMPLETED] Result data:', JSON.stringify(completedData, null, 2));
  const videoUrl = completedData.video?.url;
  if (!videoUrl) {
    throw new Error('No video URL returned in completed data');
  }

  console.log(`[DOWNLOAD] Downloading animated video from ${videoUrl}...`);
  const vidRes = await fetch(videoUrl);
  if (!vidRes.ok) throw new Error(`Download failed HTTP ${vidRes.status}`);
  const vidBuffer = Buffer.from(await vidRes.arrayBuffer());
  fs.writeFileSync(outputVideoPath, vidBuffer);
  console.log(`[SUCCESS] Saved animated video to: ${outputVideoPath} (${(vidBuffer.length / (1024 * 1024)).toFixed(2)} MB)`);

  return { videoUrl, outputPath: outputVideoPath };
}

(async () => {
  try {
    const localImg = path.resolve('EDITORIAL_LIBRARY/ABRAAO_MASTER_SCENES/scene_06_estrelas.jpg');
    const r2Key = 'staging/scene_06_estrelas.jpg';
    const publicUrl = await uploadToR2(localImg, r2Key);

    const prompt = 'Disney Pixar 3D animated film style. Abraham standing in the desert at night looking up at the sky. He smiles gently with profound awe and faith, his silver beard and desert cloak fluttering in the soft breeze. The night sky is filled with thousands of glowing, twinkling stars moving subtly. Campfire smoke gently drifts. Extremely smooth cinematic character motion, breathing, realistic subtle head turn, pristine 3D animation quality.';
    const outputVideo = path.resolve('EDITORIAL_LIBRARY/ABRAAO_CENA06_ESTRELAS_VIVIFICADO_5S.mp4');

    const res = await vivifyKling(publicUrl, prompt, outputVideo);

    // Copy to user Desktop for instant preview
    const desktopCopy = 'C:\\Users\\lucia\\OneDrive\\Área de Trabalho\\Abraao_Estrelas_Animado_5s.mp4';
    fs.copyFileSync(outputVideo, desktopCopy);
    console.log(`[DESKTOP COPY] Copied to: ${desktopCopy}`);
  } catch (err) {
    console.error('[ERROR]', err);
    process.exit(1);
  }
})();
