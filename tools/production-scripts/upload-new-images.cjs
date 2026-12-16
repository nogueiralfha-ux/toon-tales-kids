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
  'scene_01_darkness_1789171541479.jpg',
  'scene_09_perfect_1789218259283.jpg',
  'scene_10_rest_1789218293371.jpg',
  'scene_11_kids_1789218337415.jpg',
  'scene_12_outro_1789218382266.jpg'
];
const artifactDir = 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3';

async function uploadAll() {
  for (let i = 0; i < images.length; i++) {
    const filename = images[i];
    const filePath = path.join(artifactDir, filename);
    const buffer = fs.readFileSync(filePath);
    
    // Upload them to R2
    const key = `images/season1/episode01/${filename}`;
    
    console.log(`Uploading ${key}...`);
    const command = new PutObjectCommand({
      Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: 'image/jpeg',
    });
    
    await r2Client.send(command);
  }
  console.log('New images uploaded successfully!');
}

uploadAll().catch(console.error);
