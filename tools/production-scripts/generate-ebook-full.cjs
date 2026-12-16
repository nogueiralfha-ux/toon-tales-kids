const PDFDocument = require('pdfkit');
const fs = require('fs');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

const r2Client = new S3Client({
  region: 'auto',
  endpoint: process.env.CLOUDFLARE_R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY,
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_KEY,
  },
});

async function createColoringBook() {
  console.log('Montando o E-book com 10 páginas e versículos...');
  
  const coverImage = 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\coloring_cover_no_text_1789077520176.jpg';
  const backCoverImage = 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\.user_uploaded\\media_1789077543007.jpg';
  
  const pages = [
    { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\creation_01_light_1789077987815.jpg', verse: 'Gênesis 1:3 - Disse Deus: Haja luz, e houve luz.' },
    { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\creation_02_sky_1789077996250.jpg', verse: 'Gênesis 1:6 - Deus fez o firmamento para separar as águas.' },
    { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\creation_03_earth_1789078004959.jpg', verse: 'Gênesis 1:9 - Apareça a porção seca; e assim foi.' },
    { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\creation_04_plants_1789078013405.jpg', verse: 'Gênesis 1:11 - Que a terra produza vegetação e árvores.' },
    { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\creation_05_sun_moon_1789078061459.jpg', verse: 'Gênesis 1:16 - Deus fez o sol, a lua e as estrelas.' },
    { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\creation_06_fish_1789078070786.jpg', verse: 'Gênesis 1:20 - Encham-se as águas de seres vivos.' },
    { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\creation_07_birds_1789078080722.jpg', verse: 'Gênesis 1:20 - E voem as aves sobre a terra.' },
    { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\creation_08_animals_1789078094762.jpg', verse: 'Gênesis 1:24 - Produza a terra animais selvagens.' },
    { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\creation_09_domestic_animals_1789078153503.jpg', verse: 'Gênesis 1:24 - Deus fez também os animais domésticos.' },
    { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\creation_10_man_1789078165766.jpg', verse: 'Gênesis 1:27 - Criou Deus o homem à sua imagem.' }
  ];

  const doc = new PDFDocument({ size: 'A4', margin: 0 });
  const pdfPath = 'Livro_Colorir_Criacao_Completo.pdf';
  doc.pipe(fs.createWriteStream(pdfPath));

  // --- CAPA ---
  doc.image(coverImage, 50, 150, { width: 495, align: 'center' });
  doc.fontSize(50).fillColor('black').text('LIVRO DE COLORIR', 0, 50, { align: 'center', width: doc.page.width });
  doc.fontSize(40).fillColor('black').text('A CRIAÇÃO', 0, 100, { align: 'center', width: doc.page.width });
  doc.fontSize(16).fillColor('#444444').text('Baixe mais episódios em: https://toon-tales-kids.vercel.app', 0, 780, { align: 'center', width: doc.page.width });
  doc.rect(25, 25, doc.page.width - 50, doc.page.height - 50).stroke();

  // --- PÁGINAS COM VERSÍCULOS ---
  for (let i = 0; i < pages.length; i++) {
    doc.addPage();
    // Versículo no TOPO em negrito e grande
    doc.fontSize(20).fillColor('black').text(pages[i].verse, 35, 50, { align: 'center', width: doc.page.width - 70 });
    
    // Imagem no meio
    doc.image(pages[i].file, 50, 120, { width: 495, align: 'center', valign: 'center' });
    
    // Rodapé
    doc.fontSize(14).fillColor('#888888').text('Toon Tales Kids - A Bíblia em Áudio | toon-tales-kids.vercel.app', 0, 780, { align: 'center', width: doc.page.width });
    doc.rect(25, 25, doc.page.width - 50, doc.page.height - 50).stroke();
  }

  // --- CONTRA-CAPA ---
  doc.addPage();
  doc.image(backCoverImage, 25, 25, { width: doc.page.width - 50, height: doc.page.height - 50 });

  doc.end();
  await new Promise(r => setTimeout(r, 2000));

  const buffer = fs.readFileSync(pdfPath);
  const command = new PutObjectCommand({
    Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
    Key: 'ebooks/Livro_Colorir_Criacao_Completo.pdf',
    Body: buffer,
    ContentType: 'application/pdf',
  });
  await r2Client.send(command);
  
  const publicUrl = `${process.env.CLOUDFLARE_R2_PUBLIC_URL}/ebooks/Livro_Colorir_Criacao_Completo.pdf`;
  console.log('✅ PDF no ar! URL:', publicUrl);
}

createColoringBook().catch(console.error);
