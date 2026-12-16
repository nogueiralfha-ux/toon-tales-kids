import * as sdk from 'microsoft-cognitiveservices-speech-sdk';
import dotenv from 'dotenv';
dotenv.config();

const AZURE_KEY = process.env.AZURE_SPEECH_KEY!;
const AZURE_REGION = process.env.AZURE_SPEECH_REGION!;

async function testTTS() {
  const speechConfig = sdk.SpeechConfig.fromSubscription(AZURE_KEY, AZURE_REGION);
  speechConfig.speechSynthesisVoiceName = 'pt-BR-JulioNeural';
  const audioConfig = sdk.AudioConfig.fromAudioFileOutput('test_s8_l1.mp3');
  const synthesizer = new sdk.SpeechSynthesizer(speechConfig, audioConfig);

  const text = 'Do pó da terra, Deus formou o homem, Adão, e soprou em suas narinas o fôlego de vida!';
  let ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="pt-BR">
    <voice name="pt-BR-JulioNeural">
      <prosody rate="0.95">${text}</prosody>
    </voice>
  </speak>`;

  synthesizer.speakSsmlAsync(
    ssml,
    result => {
      console.log('Result reason:', result.reason);
      console.log('Audio duration ms:', result.audioDuration);
      console.log('Error details:', result.errorDetails);
      synthesizer.close();
    },
    err => {
      console.error('Synthesize error:', err);
      synthesizer.close();
    }
  );
}

testTTS();
