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
  console.log('Criando PDF...');
  
  // Imagens do protótipo que a IA gerou
  const images = [
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\coloring_cover_1789077009495.jpg',
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\coloring_creation_1_1789076899206.jpg',
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\coloring_creation_2_1789076929826.jpg'
  ];

  const doc = new PDFDocument({ size: 'A4', margin: 0 });
  const pdfPath = 'Livro_Colorir_Criacao_Prototipo.pdf';
  doc.pipe(fs.createWriteStream(pdfPath));

  for (let i = 0; i < images.length; i++) {
    if (i > 0) doc.addPage();
    
    // Adiciona a imagem cobrindo grande parte da folha (com margem para impressão)
    doc.image(images[i], 50, 50, { width: 495, align: 'center', valign: 'center' });
    
    // Rodapé
    doc.fontSize(14)
       .fillColor('#888888')
       .text('Toon Tales Kids - A Bíblia em Áudio', 0, 780, {
         align: 'center',
         width: doc.page.width
       });
       
    // Borda preta em volta da folha (estilo livro)
    doc.rect(25, 25, doc.page.width - 50, doc.page.height - 50).stroke();
  }

  doc.end();
  console.log('PDF gerado localmente:', pdfPath);

  // Esperar o stream fechar
  await new Promise(r => setTimeout(r, 2000));

  console.log('Enviando PDF para a Nuvem R2...');
  const buffer = fs.readFileSync(pdfPath);
  const command = new PutObjectCommand({
    Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
    Key: 'ebooks/Livro_Colorir_Criacao.pdf',
    Body: buffer,
    ContentType: 'application/pdf',
  });
  await r2Client.send(command);
  
  const publicUrl = `${process.env.CLOUDFLARE_R2_PUBLIC_URL}/ebooks/Livro_Colorir_Criacao.pdf`;
  console.log('✅ PDF no ar! URL:', publicUrl);
}

createColoringBook().catch(console.error);
