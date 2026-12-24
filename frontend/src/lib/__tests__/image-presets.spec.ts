import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  IMAGE_PRESETS,
  getLightboxWidth,
  getOrientationProfile,
  getResponsiveWidths,
} from '../image-presets';

const srcDir = path.resolve(__dirname, '../..');

function walkAstroFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkAstroFiles(fullPath));
    } else if (entry.name.endsWith('.astro')) {
      results.push(fullPath);
    }
  }
  return results;
}

describe('SPEC 08 — T3: Presets de Imagem HD, Anti-Upscaling e Auditoria de <Picture /> (R3, I3)', () => {
  it('define todos os presets oficiais com quality >= 84 e <= 92 e formato WebP nítido', () => {
    const picturePresets = [
      IMAGE_PRESETS.hero,
      IMAGE_PRESETS.cover,
      IMAGE_PRESETS.bento,
      IMAGE_PRESETS.card,
      IMAGE_PRESETS.poster,
    ];

    for (const preset of picturePresets) {
      expect(preset.quality).toBeGreaterThanOrEqual(84);
      expect(preset.quality).toBeLessThanOrEqual(92);
      expect(preset.formats).toContain('webp');
      expect(preset.widths.length).toBeGreaterThanOrEqual(3);
      expect(preset.sizes.trim().length).toBeGreaterThan(0);
    }

    expect(IMAGE_PRESETS.hero.quality).toBeGreaterThanOrEqual(88);
    expect(IMAGE_PRESETS.lightbox.format).toBe('webp');
    expect(IMAGE_PRESETS.lightbox.quality).toBeGreaterThanOrEqual(88);
    expect(IMAGE_PRESETS.lightbox.maxWidth).toBe(2048);
  });

  it('SPEC 12 — R1: limita sizes de cover, card e poster ao teto real de max-w-6xl para economia de banda 4G', () => {
    expect(IMAGE_PRESETS.cover.sizes).toBe('(max-width: 1023px) 100vw, 480px');
    expect(IMAGE_PRESETS.card.sizes).toBe(
      '(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 272px'
    );
    expect(IMAGE_PRESETS.poster.sizes).toBe(
      '(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 272px'
    );
  });

  it('filtra widths contra upscaling — getResponsiveWidths nunca retorna largura acima de naturalWidth', () => {
    // Imagem 4K com preset card [400, 720, 1080]
    expect(getResponsiveWidths(4032, 'card')).toEqual([400, 720, 1080]);
    expect(getResponsiveWidths(4032, IMAGE_PRESETS.hero.widths)).toEqual([
      640, 1024, 1440, 1920, 2560,
    ]);

    // Imagem 960px com preset card [400, 720, 1080]: não pode fazer upscale para 1080
    expect(getResponsiveWidths(960, 'card')).toEqual([400, 720, 960]);

    // Imagem 720px com preset card [400, 720, 1080]: deduplicado, máximo 720
    expect(getResponsiveWidths(720, 'card')).toEqual([400, 720]);

    // Imagem menor que o menor breakpoint
    expect(getResponsiveWidths(320, 'card')).toEqual([320]);

    // Regra geral: nenhum width retornado ultrapassa naturalWidth
    for (const naturalWidth of [320, 640, 720, 960, 1080, 1440, 2268, 4032]) {
      const result = getResponsiveWidths(naturalWidth, 'hero');
      expect(result.length).toBeGreaterThanOrEqual(1);
      expect(Math.max(...result)).toBeLessThanOrEqual(naturalWidth);
      expect(result).toEqual([...new Set(result)].sort((a, b) => a - b));
    }

    expect(getLightboxWidth(4032)).toBe(2048);
    expect(getLightboxWidth(1080)).toBe(1080);
  });

  it('classifica orientação natural com aspectClass e objectPositionClass adequados (R4)', () => {
    expect(getOrientationProfile(4032, 2268)).toEqual({
      orientation: 'landscape',
      aspectClass: 'aspect-[4/3]',
      objectPositionClass: 'object-center',
    });

    expect(getOrientationProfile(2268, 4032)).toEqual({
      orientation: 'portrait',
      aspectClass: 'aspect-[4/5]',
      objectPositionClass: 'object-top',
    });

    expect(getOrientationProfile(960, 1280)).toEqual({
      orientation: 'portrait',
      aspectClass: 'aspect-[4/5]',
      objectPositionClass: 'object-top',
    });

    expect(getOrientationProfile(1080, 1080)).toEqual({
      orientation: 'square',
      aspectClass: 'aspect-square',
      objectPositionClass: 'object-center',
    });
  });

  it('auditoria estática (I3, SPEC 12 R1): TODO <Picture /> em frontend/src/ declara quality explícito e aceita fallbackFormat="webp"', () => {
    const astroFiles = walkAstroFiles(srcDir);
    expect(astroFiles.length).toBeGreaterThan(0);

    let totalPictureTags = 0;
    const missingQuality: string[] = [];
    const invalidFallbackFormat: string[] = [];

    for (const filePath of astroFiles) {
      const content = fs.readFileSync(filePath, 'utf-8');
      const matches = content.match(/<Picture\b[\s\S]*?\/>/g) ?? [];
      for (const tag of matches) {
        totalPictureTags += 1;
        if (!/\bquality\s*=/.test(tag)) {
          missingQuality.push(path.relative(srcDir, filePath).replace(/\\/g, '/'));
        }
        const fallbackMatch = tag.match(/\bfallbackFormat\s*=\s*["']([^"']+)["']/);
        if (
          fallbackMatch &&
          !['webp', 'jpeg', 'jpg', 'png', 'avif'].includes(fallbackMatch[1])
        ) {
          invalidFallbackFormat.push(
            `${path.relative(srcDir, filePath).replace(/\\/g, '/')} (${fallbackMatch[1]})`
          );
        }
      }
    }

    expect(totalPictureTags).toBeGreaterThanOrEqual(7);
    expect(missingQuality).toEqual([]);
    expect(invalidFallbackFormat).toEqual([]);
  });
});
