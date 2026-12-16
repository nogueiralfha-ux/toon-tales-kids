const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const fs = require('fs');
const path = require('path');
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
  const file = path.join(__dirname, 'Livro_Ilustrado_Criacao_Completo.pdf');
  const buffer = fs.readFileSync(file);
  const key = 'ebooks/Livro_Ilustrado_Criacao_Completo.pdf';

  console.log(`Uploading ${key} (${buffer.length} bytes)...`);
  const command = new PutObjectCommand({
    Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
    Key: key,
    Body: buffer,
    ContentType: 'application/pdf',
    CacheControl: 'public, max-age=3600',
  });

  await r2Client.send(command);
  console.log(`Successfully uploaded to https://pub-bf22f5d21d6d4607a123c603ac5632d1.r2.dev/${key}`);
}

upload().catch(console.error);
