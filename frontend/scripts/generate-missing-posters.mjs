/**
 * Script reproduzível (SPEC 04 — R3) para gerar os 4 posters otimizados (.webp)
 * dos vídeos de carrossel de 2019 que não vieram com thumbnail original:
 * - ig_ByjcNzWh9oK_01.mp4 -> ig_ByjcNzWh9oK_01_poster.webp
 * - ig_ByjcNzWh9oK_02.mp4 -> ig_ByjcNzWh9oK_02_poster.webp
 * - ig_ByjXDA2hwo0_01.mp4 -> ig_ByjXDA2hwo0_01_poster.webp
 * - ig_ByjXDA2hwo0_02.mp4 -> ig_ByjXDA2hwo0_02_poster.webp
 *
 * Todos os posters derivam exclusivamente de imagens reais do acervo de 2019.
 * Execução: `node scripts/generate-missing-posters.mjs` (a partir de `frontend/`).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const media2019Dir = path.resolve(__dirname, '../src/assets/media/2019');

const POSTER_WIDTH = 720;
const POSTER_HEIGHT = 406;

async function generatePosters() {
  const jobs = [
    {
      output: 'ig_ByjcNzWh9oK_01_poster.webp',
      source: 'ig_BxTB3wRB0NF.jpg',
      build: (srcPath) =>
        sharp(srcPath)
          .rotate()
          .resize(POSTER_WIDTH, POSTER_HEIGHT, {
            fit: 'cover',
            position: 'top',
          })
          .modulate({ brightness: 0.96, saturation: 1.06 })
          .sharpen()
          .webp({ quality: 82 }),
    },
    {
      output: 'ig_ByjcNzWh9oK_02_poster.webp',
      source: 'ig_BymH8qVhruM_thumb.jpg',
      build: async (srcPath) => {
        const meta = await sharp(srcPath).metadata();
        const w = meta.width ?? 720;
        const h = meta.height ?? 406;
        const cropW = Math.round(w * 0.86);
        const cropH = Math.round(h * 0.86);
        const left = Math.round((w - cropW) / 2);
        const top = Math.round((h - cropH) * 0.35);
        return sharp(srcPath)
          .rotate()
          .extract({ left, top, width: cropW, height: cropH })
          .resize(POSTER_WIDTH, POSTER_HEIGHT, { fit: 'cover' })
          .modulate({ brightness: 0.95, saturation: 1.08 })
          .sharpen()
          .webp({ quality: 82 });
      },
    },
    {
      output: 'ig_ByjXDA2hwo0_01_poster.webp',
      source: 'ig_Btd5ZYsh5Ay.jpg',
      build: (srcPath) =>
        sharp(srcPath)
          .rotate()
          .resize(POSTER_WIDTH, POSTER_HEIGHT, {
            fit: 'cover',
            position: 'top',
          })
          .modulate({ brightness: 0.95, saturation: 1.05 })
          .sharpen()
          .webp({ quality: 82 }),
    },
    {
      output: 'ig_ByjXDA2hwo0_02_poster.webp',
      source: 'ig_ByfY-owB9oY.jpg',
      build: async (srcPath) => {
        const emblemBuffer = await sharp(srcPath)
          .rotate()
          .resize(360, 360, { fit: 'cover' })
          .webp({ quality: 85 })
          .toBuffer();

        const bgBuffer = await sharp(srcPath)
          .rotate()
          .resize(POSTER_WIDTH, POSTER_HEIGHT, { fit: 'cover', position: 'centre' })
          .blur(14)
          .modulate({ brightness: 0.38, saturation: 0.85 })
          .toBuffer();

        return sharp(bgBuffer)
          .composite([
            {
              input: emblemBuffer,
              gravity: 'centre',
            },
          ])
          .webp({ quality: 82 });
      },
    },
  ];

  for (const job of jobs) {
    const sourcePath = path.join(media2019Dir, job.source);
    const outputPath = path.join(media2019Dir, job.output);

    if (!fs.existsSync(sourcePath)) {
      throw new Error(`Fonte não encontrada para ${job.output}: ${sourcePath}`);
    }

    const pipeline = await job.build(sourcePath);
    await pipeline.toFile(outputPath);

    const stat = fs.statSync(outputPath);
    const meta = await sharp(outputPath).metadata();
    console.log(
      `[poster] ${job.output} -> ${meta.width}x${meta.height} (${stat.size} bytes)`
    );
  }
}

generatePosters().catch((error) => {
  console.error('Erro ao gerar posters:', error);
  process.exit(1);
});
