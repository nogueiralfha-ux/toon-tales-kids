const { S3Client, ListObjectsV2Command } = require('@aws-sdk/client-s3');
require('dotenv').config();

const r2Client = new S3Client({
  region: 'auto',
  endpoint: process.env.CLOUDFLARE_R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY,
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_KEY,
  },
});

async function run() {
  const command = new ListObjectsV2Command({ Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME });
  const response = await r2Client.send(command);
  const mp3s = response.Contents.filter(c => c.Key.endsWith('.mp3')).map(c => c.Key);
  console.log(mp3s.sort());
}
run().catch(console.error);
