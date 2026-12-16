const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
const fs = require('fs');

async function run() {
  const tts = new MsEdgeTTS();
  const testLines = ['Primeira linha de teste', 'Segunda linha de teste', 'Terceira linha de teste'];
  for (let i = 0; i < testLines.length; i++) {
    await tts.setMetadata('pt-BR-AntonioNeural', OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(testLines[i]);
    await new Promise((res, rej) => {
      const fileName = `test_${i}.mp3`;
      const ws = fs.createWriteStream(fileName);
      audioStream.pipe(ws);
      ws.on('finish', () => {
        console.log('Success line', i, 'bytes:', fs.statSync(fileName).size);
        fs.unlinkSync(fileName);
        res();
      });
      audioStream.on('error', rej);
    });
    await new Promise(r => setTimeout(r, 600));
  }
  console.log('All lines tested successfully!');
}

run().catch(console.error);
