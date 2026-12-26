export type ImageFormat = 'webp' | 'avif';

export type PicturePresetName = 'hero' | 'cover' | 'bento' | 'card' | 'poster';

export interface ImageQualityPreset {
  readonly name: PicturePresetName;
  readonly formats: readonly ImageFormat[];
  readonly quality: number;
  readonly widths: readonly number[];
  readonly sizes: string;
}

export interface LightboxImagePreset {
  readonly name: 'lightbox';
  readonly format: 'webp';
  readonly maxWidth: number;
  readonly quality: number;
}

export type OrientationKind = 'landscape' | 'portrait' | 'square';

export interface OrientationProfile {
  readonly orientation: OrientationKind;
  readonly aspectClass: string;
  readonly objectPositionClass: 'object-center' | 'object-top';
}

export const IMAGE_PRESETS = {
  hero: {
    name: 'hero',
    formats: ['webp'],
    widths: [640, 1024, 1440, 1920, 2560],
    quality: 88,
    sizes: '100vw',
  },
  cover: {
    name: 'cover',
    formats: ['webp'],
    widths: [480, 768, 1080, 1440],
    quality: 86,
    sizes: '(max-width: 1023px) 100vw, 480px',
  },
  bento: {
    name: 'bento',
    formats: ['webp'],
    widths: [480, 768, 1080, 1440],
    quality: 86,
    sizes: '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 45vw',
  },
  card: {
    name: 'card',
    formats: ['webp'],
    widths: [400, 720, 1080],
    quality: 86,
    sizes: '(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 272px',
  },
  poster: {
    name: 'poster',
    formats: ['webp'],
    widths: [400, 720, 960],
    quality: 86,
    sizes: '(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 272px',
  },
  lightbox: {
    name: 'lightbox',
    format: 'webp',
    maxWidth: 2048,
    quality: 90,
  },
} as const satisfies Record<PicturePresetName, ImageQualityPreset> & {
  lightbox: LightboxImagePreset;
};

/**
 * Filtra os breakpoints responsivos de forma segura contra upscaling artificial.
 * Nunca retorna larguras maiores que `naturalWidth` nem gera variantes desnecessárias
 * acima do maior breakpoint do preset.
 */
export function getResponsiveWidths(
  naturalWidth: number,
  presetOrWidths: PicturePresetName | readonly number[]
): number[] {
  const safeNatural = Math.floor(naturalWidth);
  if (!Number.isFinite(safeNatural) || safeNatural <= 0) {
    return [];
  }

  const presetWidths =
    typeof presetOrWidths === 'string'
      ? IMAGE_PRESETS[presetOrWidths].widths
      : presetOrWidths;

  const positiveWidths = presetWidths
    .map((w) => Math.floor(w))
    .filter((w) => Number.isFinite(w) && w > 0);

  if (positiveWidths.length === 0) {
    return [safeNatural];
  }

  const maxPresetWidth = Math.max(...positiveWidths);
  const targetCeiling = Math.min(safeNatural, maxPresetWidth);

  const uniqueWidths = new Set<number>(
    positiveWidths.filter((w) => w <= targetCeiling)
  );
  uniqueWidths.add(targetCeiling);

  return Array.from(uniqueWidths).sort((a, b) => a - b);
}

/**
 * Determina o perfil de proporção e enquadramento a partir das dimensões naturais:
 * - Paisagem: aspect-[4/3] + object-center (evita cortar dançarinos ou exibir teto)
 * - Retrato: aspect-[4/5] + object-top (preserva rostos e enquadramento vertical)
 * - Quadrada: aspect-square + object-center
 */
export function getOrientationProfile(
  width: number,
  height: number
): OrientationProfile {
  const ratio = height > 0 ? width / height : 1;

  if (ratio >= 1.12) {
    return {
      orientation: 'landscape',
      aspectClass: 'aspect-[4/3]',
      objectPositionClass: 'object-center',
    };
  }

  if (ratio <= 0.88) {
    return {
      orientation: 'portrait',
      aspectClass: 'aspect-[4/5]',
      objectPositionClass: 'object-top',
    };
  }

  return {
    orientation: 'square',
    aspectClass: 'aspect-square',
    objectPositionClass: 'object-center',
  };
}

export function getObjectPositionForImage(
  width: number,
  height: number
): 'object-center' | 'object-top' {
  return getOrientationProfile(width, height).objectPositionClass;
}

export function getLightboxWidth(
  naturalWidth: number,
  maxWidth: number = IMAGE_PRESETS.lightbox.maxWidth
): number {
  const safeNatural = Math.floor(naturalWidth);
  if (!Number.isFinite(safeNatural) || safeNatural <= 0) {
    return maxWidth;
  }
  return Math.min(safeNatural, maxWidth);
}
