const fs = require('fs');
const https = require('https');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegStatic = require('ffmpeg-static');
ffmpeg.setFfmpegPath(ffmpegStatic);

const audioUrl = 'https://pub-bf22f5d21d6d4607a123c603ac5632d1.r2.dev/season1/episode01/episode01-completo.mp3';
const audioFile = 'episode01-completo.mp3';

// 11 images generated so far
const images = [
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_01_luz_1789136242445.jpg',
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_02_ceu_1789136253520.jpg',
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_03_terra_1789136265430.jpg',
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_04_plantas_1789136277274.jpg',
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_05_sol_lua_1789136318506.jpg',
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_06_peixes_1789136328460.jpg',
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_07_passaros_1789136339830.jpg',
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_08_animais_1789136352027.jpg',
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_09_domesticos_1789136429048.jpg',
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_10_homem_1789136440744.jpg',
  'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_11_mulher_1789136451251.jpg'
];

async function downloadAudio() {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(audioFile)) return resolve();
    console.log('Downloading audio...');
    const file = fs.createWriteStream(audioFile);
    https.get(audioUrl, (response) => {
      response.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', reject);
  });
}

async function createSlideshow() {
  await downloadAudio();
  
  // We want to map these 11 images to the ~7 min audio.
  // 7 mins = 420 seconds. 420 / 11 = ~38 seconds per image.
  // To avoid complex zoompan issues with 38 seconds (too long), 
  // we'll just make a simpler crossfade slideshow or simple loop for the prototype.
  
  // Create a text file for ffmpeg concat demuxer
  let listContent = '';
  images.forEach(img => {
    // duration 38.5 seconds per image
    // ffmpeg expects paths with forward slashes or escaped backslashes
    const safePath = img.replace(/\\/g, '/');
    listContent += `file '${safePath}'\nduration 38.5\n`;
  });
  // The last image needs to be repeated once without duration due to concat demuxer quirk
  listContent += `file '${images[images.length-1].replace(/\\/g, '/')}'\n`;
  
  fs.writeFileSync('images_list.txt', listContent);
  
  const outputFile = 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\Filme_A_Criacao_Prototipo.mp4';
  
  console.log('Building prototype video with 11 images...');
  
  return new Promise((resolve, reject) => {
    ffmpeg()
      .input('images_list.txt')
      .inputOptions(['-f concat', '-safe 0'])
      .input(audioFile)
      .outputOptions([
        '-c:v libx264',
        '-pix_fmt yuv420p',
        '-r 24',
        '-c:a aac',
        '-shortest' // end video when shortest stream (audio) ends
      ])
      .save(outputFile)
      .on('start', (cmd) => console.log('FFmpeg started:', cmd))
      .on('end', () => {
        console.log('Video generated successfully:', outputFile);
        resolve(outputFile);
      })
      .on('error', (err) => {
        console.error('Error generating video:', err);
        reject(err);
      });
  });
}

createSlideshow().catch(console.error);
