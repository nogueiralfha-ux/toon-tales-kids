import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import * as sdk from 'microsoft-cognitiveservices-speech-sdk';
import { S3Client, PutObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import * as dotenv from 'dotenv';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegStatic from 'ffmpeg-static';

import { ALL_EPISODES } from './src/data/catalog';

// @ts-ignore
ffmpeg.setFfmpegPath(ffmpegStatic);
dotenv.config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const r2Client = new S3Client({
  region: 'auto',
  endpoint: process.env.CLOUDFLARE_R2_ENDPOINT!,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY!,
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_KEY!,
  },
});

// Map de vozes para todos os episódios!
const VOICE_MAP: Record<string, { voice: string; style: string; rate?: string; pitch?: string }> = {
  'NARRADOR': { voice: 'pt-BR-AntonioNeural', style: 'newscast-casual', rate: '+0%', pitch: '+5Hz' },
  'DEUS': { voice: 'pt-BR-DonatoNeural', style: 'narration-professional', rate: '-10%', pitch: '-10Hz' },
  'JESUS': { voice: 'pt-BR-DonatoNeural', style: 'gentle', rate: '-5%' },
  'ADAO': { voice: 'pt-BR-AntonioNeural', style: 'gentle', rate: '+0%' },
  'EVA': { voice: 'pt-BR-GiovannaNeural', style: 'cheerful', rate: '+5%' },
  'NOE': { voice: 'pt-BR-AntonioNeural', style: 'serious', rate: '-5%' },
  'ABRAAO': { voice: 'pt-BR-AntonioNeural', style: 'gentle', rate: '+0%' },
  'SARA': { voice: 'pt-BR-FranciscaNeural', style: 'gentle', rate: '+0%' },
  'MOISES': { voice: 'pt-BR-FabioNeural', style: 'serious', rate: '-5%' },
  'FARAO': { voice: 'pt-BR-HumbertoNeural', style: 'angry', rate: '+10%' },
  'DAVI': { voice: 'pt-BR-AntonioNeural', style: 'cheerful', rate: '+5%' },
  'GOLIAS': { voice: 'pt-BR-RogerioNeural', style: 'angry', rate: '+15%' },
  'MARIA': { voice: 'pt-BR-FranciscaNeural', style: 'gentle', rate: '-5%' },
  'JOSE': { voice: 'pt-BR-AntonioNeural', style: 'gentle', rate: '+0%' },
  'PEDRO': { voice: 'pt-BR-AntonioNeural', style: 'cheerful', rate: '+5%' },
  'PAULO': { voice: 'pt-BR-FabioNeural', style: 'serious', rate: '-5%' },
  'SILAS': { voice: 'pt-BR-AntonioNeural', style: 'gentle', rate: '+0%' },
  'ESPIRITO_SANTO': { voice: 'pt-BR-YaraNeural', style: 'calm', rate: '-10%' },
  'ANJO': { voice: 'pt-BR-FranciscaNeural', style: 'calm', rate: '-5%' },
  'CRIANCA': { voice: 'pt-BR-YaraNeural', style: 'cheerful', rate: '+5%' },
  'CONSTRUTOR': { voice: 'pt-BR-JulioNeural', style: 'serious', rate: '+0%' },
  'LIDER': { voice: 'pt-BR-AntonioNeural', style: 'serious', rate: '-5%' }
};

function cleanText(text: string): string {
  return text.replace(/[<>]/g, '').replace(/&/g, ' e ').replace(/"/g, "'").replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
}

async function audioExistsInR2(key: string): Promise<boolean> {
  try {
    await r2Client.send(new HeadObjectCommand({ Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME, Key: key }));
    return true;
  } catch (error: any) {
    if (error.name === 'NotFound' || error.$metadata?.httpStatusCode === 404) return false;
    throw error;
  }
}

async function generateSceneAudio(dialogue: string, characterName: string): Promise<Buffer | null> {
  const cleanDialogue = cleanText(dialogue);
  let normChar = characterName.toUpperCase().replace('Ç', 'C').replace('Ã', 'A').replace('Í', 'I').trim();
  // match "CONSTRUTOR 1" to "CONSTRUTOR"
  if (normChar.startsWith('CONSTRUTOR')) normChar = 'CONSTRUTOR';
  if (normChar.startsWith('ANJO')) normChar = 'ANJO';
  const config = VOICE_MAP[normChar] || VOICE_MAP['NARRADOR'];

  const speechConfig = sdk.SpeechConfig.fromSubscription(process.env.AZURE_SPEECH_KEY!, process.env.AZURE_SPEECH_REGION!);
  speechConfig.speechSynthesisVoiceName = config.voice;
  speechConfig.speechSynthesisOutputFormat = sdk.SpeechSynthesisOutputFormat.Audio48Khz192KBitRateMonoMp3;

  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="pt-BR">
  <voice name="${config.voice}">
    <mstts:express-as style="${config.style}" styledegree="2">
      <prosody rate="${config.rate || '0%'}" pitch="${config.pitch || 'default'}">${cleanDialogue}</prosody>
    </mstts:express-as>
  </voice>
</speak>`;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return await new Promise((resolve, reject) => {
        const synthesizer = new sdk.SpeechSynthesizer(speechConfig);
        synthesizer.speakSsmlAsync(
          ssml,
          (result) => {
            synthesizer.close();
            if (result && result.audioData) resolve(Buffer.from(result.audioData));
            else reject(new Error('No audio data'));
          },
          (error) => {
            synthesizer.close();
            reject(error);
          }
        );
      });
    } catch (e) {
      if (attempt === 3) return null;
      await new Promise(r => setTimeout(r, 2000 * attempt));
    }
  }
  return null;
}

async function uploadToR2(buffer: Buffer, filePath: string, contentType: string): Promise<string> {
  const command = new PutObjectCommand({ Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME, Key: filePath, Body: buffer, ContentType: contentType });
  await r2Client.send(command);
  return `${process.env.CLOUDFLARE_R2_PUBLIC_URL}/${filePath}`;
}

async function buildFinalCinematic(tempVoiceFiles: string[], outputFile: string, title: string): Promise<void> {
  const bgmPath = 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\.user_uploaded\\uploaded_media_1789051021383.mp3';
  const introPath = 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\.user_uploaded\\uploaded_media_1789059462663.mp3';
  const transitionSfxPath = 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\.user_uploaded\\uploaded_media_1789057626719.mp3';
  const outroPath = 'C:\\Users\\lucia\\.gemini\\antigravity\\brain\\d007f9ff-aa76-44c3-b0d3-7010fe7fb3f3\\.user_uploaded\\uploaded_media_4_1789054021541.mp3';
  
  const transitionVoicePath = `transition_temp_${Date.now()}.mp3`;
  const tBuf = await generateSceneAudio(`Olá meus amiguinhos! Vamos juntos descobrir a história: ${title}!`, 'NARRADOR');
  fs.writeFileSync(transitionVoicePath, tBuf!);

  return new Promise(async (resolve, reject) => {
    const listVoiceFile = `concat_temp_${Date.now()}.txt`;
    const listVoiceContent = tempVoiceFiles.map(f => `file '${f}'`).join('\n');
    fs.writeFileSync(listVoiceFile, listVoiceContent);
    const tempVoicePath = `voice_temp_${Date.now()}.mp3`;
    const tempMixedPath = `mixed_temp_${Date.now()}.mp3`;

    try {
      await new Promise((res, rej) => {
        ffmpeg().input(listVoiceFile).inputOptions(['-f', 'concat', '-safe', '0']).outputOptions('-c', 'copy').save(tempVoicePath).on('end', res).on('error', rej);
      });
      await new Promise((res, rej) => {
        ffmpeg().input(tempVoicePath).input(bgmPath).inputOptions(['-stream_loop', '-1']).complexFilter(['[1:a]volume=0.10[bg]', '[0:a][bg]amix=inputs=2:duration=first:dropout_transition=2[a]']).outputOptions(['-map', '[a]', '-c:a', 'libmp3lame', '-q:a', '2']).save(tempMixedPath).on('end', res).on('error', rej);
      });
      await new Promise((res, rej) => {
        ffmpeg().input(introPath).input(transitionVoicePath).input(transitionSfxPath).input(tempMixedPath).input(outroPath).complexFilter(['[0:a][1:a][2:a][3:a][4:a]concat=n=5:v=0:a=1[out]']).outputOptions(['-map', '[out]', '-c:a', 'libmp3lame', '-ar', '44100', '-ac', '2', '-q:a', '2']).save(outputFile).on('end', res).on('error', rej);
      });
      resolve();
    } catch (err) {
      reject(err);
    } finally {
      if(fs.existsSync(listVoiceFile)) fs.unlinkSync(listVoiceFile);
      if(fs.existsSync(tempVoicePath)) fs.unlinkSync(tempVoicePath);
      if(fs.existsSync(tempMixedPath)) fs.unlinkSync(tempMixedPath);
      if(fs.existsSync(transitionVoicePath)) fs.unlinkSync(transitionVoicePath);
    }
  });
}

async function runMasterGenerator() {
  console.log('\n======================================================');
  console.log('🎬 SUPER GERADOR CINEMÁTICO: TODAS AS TEMPORADAS');
  console.log('======================================================\n');

  const files = fs.readdirSync('./src/data').filter(f => f.endsWith('Script.ts') || f === 'season5Opening.ts');
  
  // Custom mapping for files without explicit IDs in their meta
  const fileToIdMap: Record<string, string> = {
    'creationScript.ts': 't1e1',
    'adaoEvaScript.ts': 't1e2',
    'season5Opening.ts': 't5e0',
  };

  for (const file of files) {
    try {
      const mod = await import('./src/data/' + file);
      const sceneKey = Object.keys(mod).find(k => k.includes('_SCENES'));
      const metaKey = Object.keys(mod).find(k => k.includes('META'));
      
      let epId = fileToIdMap[file];
      if (!epId && metaKey && mod[metaKey].id) epId = mod[metaKey].id;
      if (!epId) {
         console.log(`⏭️ Pulando ${file} - ID do episódio não encontrado.`);
         continue;
      }
      
      const scenes = mod[sceneKey!];
      if (!scenes || !Array.isArray(scenes)) {
         console.log(`⏭️ Pulando ${file} - Formato de cena inválido.`);
         continue;
      }

      const epData = ALL_EPISODES.find(e => e.id === epId);
      if (!epData) {
         console.log(`⏭️ Pulando ${file} - Não encontrado no catalog.ts (${epId}).`);
         continue;
      }

      const seasonNum = epData.seasonNumber;
      const epNum = String(epData.episodeNumber).padStart(2, '0');
      const r2Key = `season${seasonNum}/episode${epNum}/episode${epNum}-completo.mp3`;

      const exists = await audioExistsInR2(r2Key);
      if (exists) {
        console.log(`✅ T${seasonNum}E${epNum} (${epData.title}) já existe no R2. Pulando.`);
        continue;
      }

      console.log(`\n⏳ Gerando: T${seasonNum}E${epNum} - ${epData.title} (${file})`);
      
      const tempFiles: string[] = [];
      let successCount = 0;

      for (const scene of scenes) {
        for (const line of scene.lines) {
           process.stdout.write(`   🎙️ ${line.character.substring(0, 10).padEnd(10)}: `);
           const audioBuffer = await generateSceneAudio(line.text, line.character);
           if (audioBuffer) {
             const rawFile = `temp_${epId}_${line.id}.mp3`;
             fs.writeFileSync(rawFile, audioBuffer);
             tempFiles.push(rawFile);
             successCount++;
             process.stdout.write(`✅\r`);
           } else {
             process.stdout.write(`❌ Falha!\n`);
           }
           await new Promise(r => setTimeout(r, 500)); // Azure Rate Limit protection
        }
      }
      console.log(`\n   🛠️ Mixando faixas (${successCount} blocos de voz)...`);
      const finalOutputFile = `final_${epId}.mp3`;
      await buildFinalCinematic(tempFiles, finalOutputFile, epData.title);

      console.log(`   ☁️ Enviando para a Nuvem (R2)...`);
      const finalBuffer = fs.readFileSync(finalOutputFile);
      const audioUrl = await uploadToR2(finalBuffer, r2Key, 'audio/mpeg');

      console.log(`   🎉 Finalizado: ${audioUrl}`);

      // Atualiza o banco do Supabase se necessário, só pro site pegar?
      // actually, site usa catalog.ts, we will update catalog.ts later if needed, but for now R2 key is standard!
      await supabase.from('episodes').update({ audio_url: audioUrl, status: 'ready' }).eq('id', epId);

      // Limpar os temporários
      tempFiles.forEach(f => { if(fs.existsSync(f)) fs.unlinkSync(f); });
      if(fs.existsSync(finalOutputFile)) fs.unlinkSync(finalOutputFile);

    } catch (e: any) {
      console.error(`\n❌ ERRO ao processar ${file}: ${e.message}`);
    }
  }

  console.log('\n✅✅ MEGA GERAÇÃO FINALIZADA COM SUCESSO! ✅✅');
}

runMasterGenerator().catch(console.error);
