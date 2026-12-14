import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import pngToIco from 'png-to-ico';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const CHAR_DIR = path.join(PUBLIC_DIR, 'characters');
const OG_DIR = path.join(PUBLIC_DIR, 'og');

async function main() {
  await fs.mkdir(OG_DIR, { recursive: true });

  // 1. og-default.jpg (1200x630)
  const bannerPath = path.join(PUBLIC_DIR, 'banner-oficial-hotmart.jpg');
  const ogDefaultPath = path.join(OG_DIR, 'og-default.jpg');
  await sharp(bannerPath)
    .resize(1200, 630, { fit: 'cover', position: 'center' })
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(ogDefaultPath);
  console.log('Generated', ogDefaultPath);

  // 2. apple-touch-icon.png (180x180) and favicon.ico (16/32/48)
  const pwaIconPath = path.join(PUBLIC_DIR, 'pwa-icon-512.png');
  const appleTouchPath = path.join(PUBLIC_DIR, 'apple-touch-icon.png');
  await sharp(pwaIconPath)
    .resize(180, 180, { fit: 'cover' })
    .png({ compressionLevel: 9 })
    .toFile(appleTouchPath);
  console.log('Generated', appleTouchPath);

  const icoBuffers = await Promise.all(
    [16, 32, 48].map((size) =>
      sharp(pwaIconPath).resize(size, size, { fit: 'cover' }).png().toBuffer()
    )
  );
  const icoOut = await pngToIco(icoBuffers);
  const faviconIcoPath = path.join(PUBLIC_DIR, 'favicon.ico');
  await fs.writeFile(faviconIcoPath, icoOut);
  console.log('Generated', faviconIcoPath);

  // 3. WebP (640w + 1600w) & OG 1200x630 para cada personagem JPG
  const files = await fs.readdir(CHAR_DIR);
  const jpgFiles = files.filter((f) => /\.jpg$/i.test(f));

  for (const file of jpgFiles) {
    const base = file.replace(/\.jpg$/i, '');
    const inputPath = path.join(CHAR_DIR, file);

    // OG 1200x630
    await sharp(inputPath)
      .resize(1200, 630, { fit: 'cover', position: 'attention' })
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(path.join(OG_DIR, `${base}.jpg`));

    // WebP 640
    await sharp(inputPath)
      .resize({ width: 640, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(path.join(CHAR_DIR, `${base}-640.webp`));

    // WebP 1600
    await sharp(inputPath)
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(path.join(CHAR_DIR, `${base}-1600.webp`));

    console.log(`Processed ${base}: OG + 640.webp + 1600.webp`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
