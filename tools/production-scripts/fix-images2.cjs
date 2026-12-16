const ffmpeg = require('fluent-ffmpeg');
const ffmpegStatic = require('ffmpeg-static');
ffmpeg.setFfmpegPath(ffmpegStatic);

function process(input, filters, output) {
  return new Promise((res, rej) => {
    ffmpeg(input)
      .videoFilters(filters)
      .save(output)
      .on('end', res)
      .on('error', rej);
  });
}

async function run() {
  console.log('Fixing image 1...');
  await process(
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\creation_01_light_1789077987815.jpg',
    [
      { filter: 'drawbox', options: 'x=580:y=180:w=320:h=100:color=white:t=fill' },
      { filter: 'drawbox', options: 'x=180:y=340:w=180:h=70:color=white:t=fill' },
      { filter: 'drawbox', options: 'x=420:y=720:w=200:h=60:color=white:t=fill' },
      { filter: 'drawbox', options: 'x=0:y=800:w=1024:h=224:color=white:t=fill' }
    ],
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\fixed_creation_01.jpg'
  );
  console.log('Fixing image 2...');
  await process(
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\creation_02_sky_1789077996250.jpg',
    [{ filter: 'drawbox', options: 'x=100:y=40:w=824:h=180:color=white:t=fill' }],
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\fixed_creation_02.jpg'
  );
  console.log('Fixing image 4...');
  await process(
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\creation_04_plants_1789078013405.jpg',
    [
      { filter: 'drawbox', options: 'x=40:y=40:w=944:h=120:color=white:t=fill' },
      { filter: 'drawbox', options: 'x=770:y=120:w=200:h=160:color=white:t=fill' }
    ],
    'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\fixed_creation_04.jpg'
  );
  console.log('Done!');
}
run().catch(console.error);
