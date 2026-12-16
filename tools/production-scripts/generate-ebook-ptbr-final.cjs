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
  console.log('Criando PDF Final com a Contra-Capa Oficial...');
  
  const coverImage = 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\coloring_cover_no_text_1789077520176.jpg';
  const backCoverImage = 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\.user_uploaded\\media_1789077543007.jpg';
  const images = [
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\coloring_creation_1_1789076899206.jpg',
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\coloring_creation_2_1789076929826.jpg'
  ];

  const doc = new PDFDocument({ size: 'A4', margin: 0 });
  const pdfPath = 'Livro_Colorir_Criacao_PTBR_Final.pdf';
  doc.pipe(fs.createWriteStream(pdfPath));

  // --- PÁGINA 1: CAPA COM TEXTO PT-BR ---
  doc.image(coverImage, 50, 150, { width: 495, align: 'center' });
  doc.fontSize(50).fillColor('black').text('LIVRO DE COLORIR', 0, 50, { align: 'center', width: doc.page.width });
  doc.fontSize(40).fillColor('black').text('A CRIAÇÃO', 0, 100, { align: 'center', width: doc.page.width });
  doc.fontSize(16).fillColor('#444444').text('Baixe mais episódios em: https://toon-tales-kids.vercel.app', 0, 780, { align: 'center', width: doc.page.width });
  doc.rect(25, 25, doc.page.width - 50, doc.page.height - 50).stroke();

  // --- PÁGINAS DE DESENHO ---
  for (let i = 0; i < images.length; i++) {
    doc.addPage();
    doc.image(images[i], 50, 100, { width: 495, align: 'center', valign: 'center' });
    doc.fontSize(14).fillColor('#888888').text('Toon Tales Kids - A Bíblia em Áudio | toon-tales-kids.vercel.app', 0, 780, { align: 'center', width: doc.page.width });
    doc.rect(25, 25, doc.page.width - 50, doc.page.height - 50).stroke();
  }

  // --- CONTRA-CAPA FINAL DA IMAGEM OFICIAL ---
  doc.addPage();
  // Centraliza e ajusta a imagem final na página toda (com margem)
  doc.image(backCoverImage, 25, 25, { width: doc.page.width - 50, height: doc.page.height - 50 });

  doc.end();
  console.log('PDF gerado localmente:', pdfPath);

  await new Promise(r => setTimeout(r, 2000));

  console.log('Enviando para a Nuvem R2...');
  const buffer = fs.readFileSync(pdfPath);
  const command = new PutObjectCommand({
    Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
    Key: 'ebooks/Livro_Colorir_Criacao_PTBR.pdf',
    Body: buffer,
    ContentType: 'application/pdf',
  });
  await r2Client.send(command);
  
  const publicUrl = `${process.env.CLOUDFLARE_R2_PUBLIC_URL}/ebooks/Livro_Colorir_Criacao_PTBR.pdf`;
  console.log('✅ PDF FINAL no ar! URL:', publicUrl);
}

createColoringBook().catch(console.error);
