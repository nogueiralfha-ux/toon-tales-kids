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

async function uploadV2() {
  const filePath = 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\Filme_A_Criacao_MASTER_PROTOTYPE.mp4';
  const buffer = fs.readFileSync(filePath);
  
  console.log('Uploading MASTER V2 video to R2...');
  const command = new PutObjectCommand({
    Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
    Key: 'videos/FILME_A_CRIACAO_MASTER_V2.mp4',
    Body: buffer,
    ContentType: 'video/mp4',
  });
  
  await r2Client.send(command);
  console.log('Upload MASTER V2 successful! Key: videos/FILME_A_CRIACAO_MASTER_V2.mp4');
}

uploadV2().catch(console.error);
