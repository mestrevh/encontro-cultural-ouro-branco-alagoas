import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const MEDIA_DIR = path.resolve(process.cwd(), 'src/assets/media');

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else if (/\.(jpe?g|png|webp)$/i.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

async function normalizeExifOrientations() {
  const files = walkFiles(MEDIA_DIR);
  let fixedCount = 0;

  for (const file of files) {
    const metadata = await sharp(file).metadata();
    if (metadata.orientation && metadata.orientation !== 1) {
      const ext = path.extname(file).toLowerCase();
      const pipeline = sharp(file).rotate();

      let buffer;
      if (ext === '.webp') {
        buffer = await pipeline.webp({ quality: 92 }).toBuffer();
      } else if (ext === '.png') {
        buffer = await pipeline.png().toBuffer();
      } else {
        buffer = await pipeline
          .jpeg({ quality: 92, mozjpeg: true })
          .toBuffer();
      }

      fs.writeFileSync(file, buffer);
      const after = await sharp(file).metadata();
      fixedCount += 1;
      console.log(
        `Fixed: ${path.relative(MEDIA_DIR, file)} | before=${metadata.width}x${metadata.height} (ori=${metadata.orientation}) -> after=${after.width}x${after.height} (ori=${after.orientation ?? 1})`
      );
    }
  }

  console.log(`EXIF normalization complete. Fixed ${fixedCount} of ${files.length} images.`);
}

normalizeExifOrientations().catch((error) => {
  console.error(error);
  process.exit(1);
});
