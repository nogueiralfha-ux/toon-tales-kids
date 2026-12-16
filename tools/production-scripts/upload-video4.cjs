const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const fs = require('fs');
require('dotenv').config();

const r2Client = new S3Client({
  region: 'auto',
  endpoint: process.env.CLOUDFLARE_R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY,
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_KEY,
  },
});

async function upload() {
  const filePath = 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\Filme_A_Criacao_V4_ABSOLUTE_SYNC.mp4';
  const buffer = fs.readFileSync(filePath);
  
  console.log('Uploading V4 ABSOLUTE SYNC video to Cloudflare R2...');
  const command = new PutObjectCommand({
    Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
    Key: 'videos/Filme_A_Criacao_V4_ABSOLUTE_SYNC.mp4',
    Body: buffer,
    ContentType: 'video/mp4',
  });
  
  await r2Client.send(command);
  console.log('Upload V4 successful!');
}

upload().catch(console.error);
