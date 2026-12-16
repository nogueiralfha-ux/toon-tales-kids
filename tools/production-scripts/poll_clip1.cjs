const fs = require('fs');
const path = require('path');
require('dotenv').config();

const falKey = process.env.FAL_KEY;
const status_url = 'https://queue.fal.run/fal-ai/kling-video/requests/01a0c0bb-c1ec-7c61-9fd4-f03c31e2f2e8/status';
const response_url = 'https://queue.fal.run/fal-ai/kling-video/requests/01a0c0bb-c1ec-7c61-9fd4-f03c31e2f2e8';

async function pollAndDownload() {
  console.log('Polling Kling for new Scene 1 (quiet mouth)...');
  const startTime = Date.now();
  let completedData = null;

  while (!completedData) {
    await new Promise(r => setTimeout(r, 4000));
    const elapsed = Math.round((Date.now() - startTime) / 1000);

    const statusRes = await fetch(status_url, {
      headers: { 'Authorization': `Key ${falKey}` }
    });

    if (!statusRes.ok) {
      console.log(`[WARN] Status returned ${statusRes.status}, retrying...`);
      continue;
    }

    const statusData = await statusRes.json();
    console.log(`[Clip 1 - ${elapsed}s] Status: ${statusData.status}`);

    if (statusData.status === 'COMPLETED') {
      const resultRes = await fetch(response_url, {
        headers: { 'Authorization': `Key ${falKey}` }
      });
      completedData = await resultRes.json();
      break;
    } else if (statusData.status === 'FAILED' || statusData.status === 'ERROR') {
      throw new Error(`Generation failed: ${JSON.stringify(statusData)}`);
    }
  }

  const videoUrl = completedData.video?.url;
  if (!videoUrl) throw new Error('No video URL returned');

  console.log(`Downloading new clip from ${videoUrl}...`);
  const vidRes = await fetch(videoUrl);
  const buf = Buffer.from(await vidRes.arrayBuffer());

  const targetPath = path.resolve('EDITORIAL_LIBRARY/ABRAAO_ANIMATED_CLIPS/clip_01_ur_deserto.mp4');
  fs.writeFileSync(targetPath, buf);
  console.log(`[SUCCESS] Saved new clip_01_ur_deserto.mp4 (${(buf.length / (1024 * 1024)).toFixed(2)} MB)`);
}

pollAndDownload().catch(err => {
  console.error(err);
  process.exit(1);
});
