const fs = require('fs');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegStatic = require('ffmpeg-static');
ffmpeg.setFfmpegPath(ffmpegStatic);

const audioFile = 'episode01-completo.mp3';
const outputFile = 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\Filme_A_Criacao_V2.mp4';

// We map the 11 images with exact seconds based on the script
const scenes = [
  { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_01_luz_1789136242445.jpg', duration: 102 },
  { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_02_ceu_1789136253520.jpg', duration: 48 },
  { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_03_terra_1789136265430.jpg', duration: 29 },
  { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_04_plantas_1789136277274.jpg', duration: 29 },
  { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_05_sol_lua_1789136318506.jpg', duration: 55 },
  { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_06_peixes_1789136328460.jpg', duration: 27 },
  { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_07_passaros_1789136339830.jpg', duration: 27 },
  { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_08_animais_1789136352027.jpg', duration: 27 },
  { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_09_domesticos_1789136429048.jpg', duration: 27 },
  { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_10_homem_1789136440744.jpg', duration: 58 },
  { file: 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\cena_11_mulher_1789136451251.jpg', duration: 154 }
];

const fps = 25;
let filterComplex = '';
let concatInputs = '';

const command = ffmpeg();

scenes.forEach((scene, index) => {
  command.input(scene.file);
  const frames = Math.floor(scene.duration * fps);
  
  // zoompan filter for each image: slow zoom into the center
  // z='min(zoom+0.0005,1.5)' creates a slow zoom
  // x, y center the zoom
  const filter = `[${index}:v]scale=8000:-1,zoompan=z='min(zoom+0.0005,1.5)':d=${frames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1920x1080,framerate=${fps}[v${index}];`;
  filterComplex += filter;
  concatInputs += `[v${index}]`;
});

filterComplex += `${concatInputs}concat=n=${scenes.length}:v=1:a=0[outv]`;

command.input(audioFile);

command
  .complexFilter(filterComplex, 'outv')
  .outputOptions([
    '-map [outv]',
    `-map ${scenes.length}:a`,
    '-c:v libx264',
    '-pix_fmt yuv420p',
    '-c:a aac',
    '-shortest'
  ])
  .save(outputFile)
  .on('start', (cmd) => console.log('FFmpeg started:', cmd))
  .on('progress', (p) => {
    // optional progress
  })
  .on('end', () => {
    console.log('\nVideo generated successfully:', outputFile);
    // Trigger upload
    require('child_process').execSync('node upload-video2.cjs');
  })
  .on('error', (err) => {
    console.error('Error generating video:', err);
  });

console.log('Building V2 prototype video with cinematic movement and sync...');
