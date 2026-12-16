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

const images = [
  'cena_01_luz_1789136242445.jpg',
  'cena_02_ceu_1789136253520.jpg',
  'cena_03_terra_1789136265430.jpg',
  'cena_04_plantas_1789136277274.jpg',
  'cena_05_sol_lua_1789136318506.jpg',
  'cena_06_peixes_1789136328460.jpg',
  'cena_07_passaros_1789136339830.jpg',
  'cena_08_animais_1789136352027.jpg',
  'cena_09_domesticos_1789136429048.jpg',
  'cena_10_homem_1789136440744.jpg',
  'cena_11_mulher_1789136451251.jpg'
];
const artifactDir = 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3';

async function uploadAll() {
  for (let i = 0; i < images.length; i++) {
    const filename = images[i];
    const filePath = path.join(artifactDir, filename);
    const buffer = fs.readFileSync(filePath);
    
    // We rename them cleanly in R2 to scene_01.jpg, etc.
    const key = `images/season1/episode01/scene_${String(i+1).padStart(2, '0')}.jpg`;
    
    console.log(`Uploading ${key}...`);
    const command = new PutObjectCommand({
      Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: 'image/jpeg',
    });
    
    await r2Client.send(command);
  }
  console.log('All images uploaded successfully!');
}

uploadAll().catch(console.error);
