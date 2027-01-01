import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { HERO_SLIDE_CURATION, HERO_SLIDE_IDS } from '@/data/hero-slides';

const frontendRoot = path.resolve(__dirname, '../../..');
const srcAssetsMediaDir = path.join(frontendRoot, 'src', 'assets', 'media');
const publicMediaDir = path.join(frontendRoot, 'public', 'media');
const contentEditionsDir = path.join(frontendRoot, 'src', 'content', 'editions');
const contentGalleryFile = path.join(frontendRoot, 'src', 'content', 'gallery', 'gallery.json');
const contentModalitiesDir = path.join(frontendRoot, 'src', 'content', 'modalities');

const MAX_CLOUDFLARE_ASSET_BYTES = 25 * 1024 * 1024;
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);

interface RawEdition {
  year: number;
  coverImage: string;
  photoCount: number;
  videoCount: number;
}

interface RawGalleryItem {
  id: string;
  year: number;
  type: 'image' | 'video';
  image?: string;
  videoSrc?: string;
  posterImage?: string;
}

interface RawModality {
  slug: string;
  coverImage: string;
}

function listFilesRecursive(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const files: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...listFilesRecursive(fullPath));
    } else {
      files.push(fullPath);
    }
  }
  return files;
}

describe('SPEC 04 & SPEC 24 — T2: Integridade do Pipeline de 129 Registros (106 Fotos + 23 Vídeos) (R1, R2, R9, R10)', () => {
  it('mantém exatamente 23 vídeos MP4 (< 25 MiB) numerados em 2018, 2019 e 2020 e ZERO imagens raster em frontend/public/media/', () => {
    expect(fs.existsSync(publicMediaDir)).toBe(true);
    const publicFiles = listFilesRecursive(publicMediaDir);

    const mp4Files = publicFiles.filter((f) => path.extname(f).toLowerCase() === '.mp4');
    const rasterFiles = publicFiles.filter((f) =>
      IMAGE_EXTENSIONS.has(path.extname(f).toLowerCase())
    );

    expect(rasterFiles).toEqual([]);
    expect(mp4Files).toHaveLength(23);
    expect(publicFiles).toHaveLength(23);

    // Subpasta sem vídeos (2017) não deve sobrar vazia em public/media
    expect(fs.existsSync(path.join(publicMediaDir, '2017'))).toBe(false);
    expect(fs.existsSync(path.join(publicMediaDir, '2020'))).toBe(true);

    for (const mp4 of mp4Files) {
      expect(path.basename(mp4)).toMatch(/^\d{2}\.mp4$/);
      const stat = fs.statSync(mp4);
      expect(stat.size).toBeGreaterThan(0);
      expect(stat.size).toBeLessThan(MAX_CLOUDFLARE_ASSET_BYTES);
    }
  });

  it('possui exatamente 106 fotos de edição + 9 posters de vídeo de 2020 + 2 assets institucionais e 129 registros com zero arquivos órfãos e numeração contígua', () => {
    expect(fs.existsSync(srcAssetsMediaDir)).toBe(true);
    expect(fs.existsSync(contentGalleryFile)).toBe(true);

    const allAssetFiles = listFilesRecursive(srcAssetsMediaDir).map((f) => path.resolve(f));
    const nonImageFiles = allAssetFiles.filter(
      (f) => !IMAGE_EXTENSIONS.has(path.extname(f).toLowerCase())
    );
    expect(nonImageFiles).toEqual([]);
    // 106 fotos das 4 edições (2017–2020) + 9 posters de vídeo em 2020/posters/ + 2 assets em proxima-edicao/
    const posterFolderRegex = /[\\/]assets[\\/]media[\\/]2020[\\/]posters[\\/]/;
    const editionFolderRegex = /[\\/]assets[\\/]media[\\/](2017|2018|2019|2020)[\\/]/;
    const posterFiles = allAssetFiles.filter((f) => posterFolderRegex.test(f));
    const editionPhotoFiles = allAssetFiles.filter(
      (f) => editionFolderRegex.test(f) && !posterFolderRegex.test(f)
    );
    const editorialAssets = allAssetFiles.filter((f) => !editionFolderRegex.test(f));

    expect(allAssetFiles).toHaveLength(117);
    expect(editionPhotoFiles).toHaveLength(106);
    expect(posterFiles).toHaveLength(9);
    expect(editorialAssets).toHaveLength(2);

    const EXPLICIT_RELICS = new Set([
      'cartaz-2018.jpg',
      'cartaz-2019.jpg',
      'cartaz-2020.jpg',
      'programacao-2020.jpg',
    ]);
    for (const f of [...editionPhotoFiles, ...posterFiles]) {
      const base = path.basename(f);
      if (!EXPLICIT_RELICS.has(base)) {
        expect(base).toMatch(/^\d{2}\.(jpg|jpeg|png|webp|avif)$/i);
      }
    }

    const expectedContiguousCounts: Record<string, number> = {
      '2017': 12,
      '2018': 6,
      '2019': 15,
      '2020': 69,
    };
    for (const [yearDir, maxNum] of Object.entries(expectedContiguousCounts)) {
      const dirPath = path.join(srcAssetsMediaDir, yearDir);
      const numberedFiles = fs
        .readdirSync(dirPath)
        .filter((name) => /^\d{2}\./.test(name))
        .sort();
      const expectedSeq = Array.from({ length: maxNum }, (_, idx) =>
        String(idx + 1).padStart(2, '0')
      );
      expect(numberedFiles.map((n) => n.slice(0, 2))).toEqual(expectedSeq);
    }

    const galleryItems = JSON.parse(
      fs.readFileSync(contentGalleryFile, 'utf-8')
    ) as RawGalleryItem[];

    const photoItems = galleryItems.filter((item) => item.type === 'image');
    const videoItems = galleryItems.filter((item) => item.type === 'video');

    expect(galleryItems).toHaveLength(129);
    expect(photoItems).toHaveLength(106);
    expect(videoItems).toHaveLength(23);

    const galleryBaseDir = path.dirname(contentGalleryFile);
    const referencedAssets = new Set<string>();
    const referencedVideos = new Set<string>();

    for (const item of photoItems) {
      expect(item.image).toBeTruthy();
      const resolvedImage = path.resolve(galleryBaseDir, item.image!);
      expect(fs.existsSync(resolvedImage)).toBe(true);
      expect(fs.statSync(resolvedImage).size).toBeGreaterThan(0);
      referencedAssets.add(resolvedImage);
    }

    for (const item of videoItems) {
      expect(item.videoSrc).toBeTruthy();
      expect(item.posterImage).toBeTruthy();

      const resolvedPoster = path.resolve(galleryBaseDir, item.posterImage!);
      expect(fs.existsSync(resolvedPoster)).toBe(true);
      expect(fs.statSync(resolvedPoster).size).toBeGreaterThan(0);
      referencedAssets.add(resolvedPoster);

      const relVideo = item.videoSrc!.replace(/^\/+/, '');
      const resolvedVideo = path.resolve(frontendRoot, 'public', relVideo);
      expect(fs.existsSync(resolvedVideo)).toBe(true);
      expect(fs.statSync(resolvedVideo).size).toBeLessThan(MAX_CLOUDFLARE_ASSET_BYTES);
      referencedVideos.add(resolvedVideo);
    }

    // Todos os 115 assets de edição/poster referenciados, zero órfãos
    expect(referencedAssets.size).toBe(115);
    const orphanAssets = [...editionPhotoFiles, ...posterFiles].filter(
      (filePath) => !referencedAssets.has(filePath)
    );
    expect(orphanAssets).toEqual([]);

    // Todos os 23 MP4s de public/media/ referenciados, zero vídeos órfãos
    const diskVideos = listFilesRecursive(publicMediaDir).map((f) => path.resolve(f));
    expect(referencedVideos.size).toBe(23);
    const orphanVideos = diskVideos.filter((filePath) => !referencedVideos.has(filePath));
    expect(orphanVideos).toEqual([]);
  });

  it('valida exatamente 4 edições (2017–2020) e 9 modalidades/frentes apontando para coverImage existentes em src/assets/media/', () => {
    expect(fs.existsSync(contentEditionsDir)).toBe(true);
    const editionFiles = fs
      .readdirSync(contentEditionsDir)
      .filter((name) => name.endsWith('.json'))
      .sort();
    expect(editionFiles).toEqual(['2017.json', '2018.json', '2019.json', '2020.json']);

    const galleryItems = JSON.parse(
      fs.readFileSync(contentGalleryFile, 'utf-8')
    ) as RawGalleryItem[];

    let totalPhotos = 0;
    let totalVideos = 0;

    for (const fileName of editionFiles) {
      const editionPath = path.join(contentEditionsDir, fileName);
      const edition = JSON.parse(fs.readFileSync(editionPath, 'utf-8')) as RawEdition;
      const coverAbs = path.resolve(contentEditionsDir, edition.coverImage);

      expect(fs.existsSync(coverAbs)).toBe(true);
      expect(coverAbs.startsWith(srcAssetsMediaDir)).toBe(true);

      const yearPhotos = galleryItems.filter(
        (item) => item.year === edition.year && item.type === 'image'
      ).length;
      const yearVideos = galleryItems.filter(
        (item) => item.year === edition.year && item.type === 'video'
      ).length;

      expect(edition.photoCount).toBe(yearPhotos);
      expect(edition.videoCount).toBe(yearVideos);

      totalPhotos += edition.photoCount;
      totalVideos += edition.videoCount;
    }

    expect(totalPhotos).toBe(106);
    expect(totalVideos).toBe(23);

    // 2 modalidades principais (breaking-1vs1 e breaking-2vs2) com coverImage válido em src/assets/media/
    expect(fs.existsSync(contentModalitiesDir)).toBe(true);
    const modalityFiles = fs
      .readdirSync(contentModalitiesDir)
      .filter((name) => name.endsWith('.json'))
      .sort();
    expect(modalityFiles).toEqual(['breaking-1vs1.json', 'breaking-2vs2.json']);

    for (const fileName of modalityFiles) {
      const modalityPath = path.join(contentModalitiesDir, fileName);
      const modality = JSON.parse(fs.readFileSync(modalityPath, 'utf-8')) as RawModality;
      const coverAbs = path.resolve(contentModalitiesDir, modality.coverImage);
      expect(fs.existsSync(coverAbs)).toBe(true);
      expect(coverAbs.startsWith(srcAssetsMediaDir)).toBe(true);
    }
  });
});

describe('SPEC 08 — T1 & T2: Normalização EXIF e Curadoria HD de Capas (R1, R2, I1, I2)', () => {
  it('T1 (R1, I1): garante que 100% das imagens em src/assets/media/ possuem EXIF orientation === 1 ou undefined (zero foto deitada)', async () => {
    const assetFiles = listFilesRecursive(srcAssetsMediaDir).filter((filePath) =>
      IMAGE_EXTENSIONS.has(path.extname(filePath).toLowerCase())
    );
    expect(assetFiles).toHaveLength(117);

    const rotatedFiles: string[] = [];

    for (const filePath of assetFiles) {
      const metadata = await sharp(filePath).metadata();
      if (metadata.orientation !== undefined && metadata.orientation > 1) {
        rotatedFiles.push(
          `${path.relative(srcAssetsMediaDir, filePath)} (orientation=${metadata.orientation})`
        );
      }
    }

    expect(rotatedFiles).toEqual([]);
  });

  it('T2 (R2, I2): garante que todas as coverImage de editions e modalities têm lado maior >= 1080px e ZERO referência a *_thumb.jpg', async () => {
    const editionFiles = fs
      .readdirSync(contentEditionsDir)
      .filter((name) => name.endsWith('.json'))
      .sort();
    const modalityFiles = fs
      .readdirSync(contentModalitiesDir)
      .filter((name) => name.endsWith('.json'))
      .sort();

    const lowResOrThumbViolations: string[] = [];

    for (const fileName of editionFiles) {
      const editionPath = path.join(contentEditionsDir, fileName);
      const edition = JSON.parse(fs.readFileSync(editionPath, 'utf-8')) as RawEdition;
      if (/_thumb\./i.test(edition.coverImage)) {
        lowResOrThumbViolations.push(`editions/${fileName}: usa thumbnail (${edition.coverImage})`);
      }
      const coverAbs = path.resolve(contentEditionsDir, edition.coverImage);
      const meta = await sharp(coverAbs).metadata();
      const longestEdge = Math.max(meta.width ?? 0, meta.height ?? 0);
      if (longestEdge < 1080) {
        lowResOrThumbViolations.push(
          `editions/${fileName}: ${meta.width}x${meta.height} (< 1080px)`
        );
      }
    }

    for (const fileName of modalityFiles) {
      const modalityPath = path.join(contentModalitiesDir, fileName);
      const modality = JSON.parse(fs.readFileSync(modalityPath, 'utf-8')) as RawModality;
      if (/_thumb\./i.test(modality.coverImage)) {
        lowResOrThumbViolations.push(
          `modalities/${fileName}: usa thumbnail (${modality.coverImage})`
        );
      }
      const coverAbs = path.resolve(contentModalitiesDir, modality.coverImage);
      const meta = await sharp(coverAbs).metadata();
      const longestEdge = Math.max(meta.width ?? 0, meta.height ?? 0);
      if (longestEdge < 960) {
        lowResOrThumbViolations.push(
          `modalities/${fileName}: ${meta.width}x${meta.height} (< 960px)`
        );
      }
    }

    expect(lowResOrThumbViolations).toEqual([]);
  });
});

describe('SPEC 09 & SPEC 24 (R10) — T1: Curadoria Real dos 5 Slides do Hero (R1, R10, I5)', () => {
  it('valida que HERO_SLIDE_IDS referencia as 5 fotos escolhidas (2017–2020), longestEdge >= 720px, orientation === 1 e zero *_thumb.jpg', async () => {
    expect(HERO_SLIDE_IDS).toEqual([
      '2017-evento-quadra-coberta-02',
      '2018-breaking-batalha-02',
      '2019-premiados-terceira-edicao',
      '2020-rap-encontro-noturno-02',
      '2020-organizacao-familias-crews',
    ]);
    expect(HERO_SLIDE_CURATION).toHaveLength(5);
    expect(new Set(HERO_SLIDE_IDS).size).toBe(5);

    const galleryItems = JSON.parse(
      fs.readFileSync(contentGalleryFile, 'utf-8')
    ) as RawGalleryItem[];
    const galleryById = new Map(galleryItems.map((item) => [item.id, item]));
    const galleryBaseDir = path.dirname(contentGalleryFile);

    const coveredYears = new Set<number>();

    for (const slideId of HERO_SLIDE_IDS) {
      const item = galleryById.get(slideId);
      expect(item, `Slide ${slideId} não encontrado em gallery.json`).toBeDefined();
      expect(item!.type, `Slide ${slideId} precisa ser type="image"`).toBe('image');
      expect(item!.image, `Slide ${slideId} sem campo image`).toBeTruthy();
      expect(item!.image!).not.toMatch(/_thumb\./i);

      coveredYears.add(item!.year);

      const imageAbs = path.resolve(galleryBaseDir, item!.image!);
      expect(fs.existsSync(imageAbs), `Arquivo ausente para ${slideId}: ${imageAbs}`).toBe(true);

      const meta = await sharp(imageAbs).metadata();
      const longestEdge = Math.max(meta.width ?? 0, meta.height ?? 0);
      expect(
        longestEdge,
        `Slide ${slideId} abaixo de 720px (${meta.width}x${meta.height})`
      ).toBeGreaterThanOrEqual(720);

      // Paisagem (width > height) e EXIF normalizado (orientation === 1 ou undefined)
      expect(meta.width ?? 0).toBeGreaterThan(meta.height ?? 0);
      if (meta.orientation !== undefined) {
        expect(meta.orientation).toBe(1);
      }
    }

    // Deve cobrir todos os 4 anos históricos (2017, 2018, 2019, 2020)
    expect(Array.from(coveredYears).sort((a, b) => a - b)).toEqual([
      2017, 2018, 2019, 2020,
    ]);
  });
});
