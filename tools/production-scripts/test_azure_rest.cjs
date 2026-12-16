const https = require('https');
require('dotenv').config();

const key = process.env.AZURE_SPEECH_KEY;
const region = process.env.AZURE_SPEECH_REGION;

const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="pt-BR">
  <voice name="pt-BR-AntonioNeural">Teste de voz.</voice>
</speak>`;

const req = https.request({
  hostname: `${region}.tts.speech.microsoft.com`,
  path: '/cognitiveservices/v1',
  method: 'POST',
  headers: {
    'Ocp-Apim-Subscription-Key': key,
    'Content-Type': 'application/ssml+xml',
    'X-Microsoft-OutputFormat': 'audio-16khz-128kbitrate-mono-mp3',
    'User-Agent': 'ToonTalesKids'
  }
}, res => {
  console.log('Status code:', res.statusCode);
  let data = [];
  res.on('data', chunk => data.push(chunk));
  res.on('end', () => {
    const buf = Buffer.concat(data);
    console.log('Received bytes:', buf.length);
    if (res.statusCode !== 200) {
      console.log('Response body:', buf.toString('utf8'));
    }
  });
});

req.on('error', e => console.error('Req error:', e));
req.write(ssml);
req.end();
