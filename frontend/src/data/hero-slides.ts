import type { ImageMetadata } from 'astro';
import type { EditionYear } from '@/lib/media-catalog';

export interface HeroSlide {
  readonly id: string;
  readonly year: EditionYear;
  readonly editionLabel: string;
  readonly caption: string;
  readonly image: ImageMetadata;
  readonly alt: string;
}

export interface HeroSlideCurationEntry {
  readonly id: string;
  readonly year: EditionYear;
  readonly editionLabel: string;
  readonly caption: string;
}

export interface HeroSlideGallerySource {
  readonly id: string;
  readonly year: EditionYear;
  readonly type: 'image' | 'video';
  readonly title?: string;
  readonly alt: string;
  readonly image?: ImageMetadata;
  readonly featured?: boolean;
}

export const HERO_SLIDE_CURATION = [
  {
    id: '2020-rap-celebracao-noturna',
    year: 2020,
    editionLabel: '4ª Edição (2020)',
    caption: 'Celebração das Crews na 4ª Edição',
  },
  {
    id: '2019-premiados-terceira-edicao',
    year: 2019,
    editionLabel: '3ª Edição (2019)',
    caption: 'Premiados & Brasão Encontro Cultural OB',
  },
  {
    id: '2018-freestep-premiados-quadra',
    year: 2018,
    editionLabel: '2ª Edição (2018)',
    caption: 'Free Step, Breaking & Nova Geração',
  },
  {
    id: '2017-evento-quadra-coberta-01',
    year: 2017,
    editionLabel: '1ª Edição (2017)',
    caption: 'Origem do Movimento na Quadra Coberta',
  },
  {
    id: '2017-evento-quadra-coberta-02',
    year: 2017,
    editionLabel: '1ª Edição (2017)',
    caption: 'Roda Aberta & Encontro na Quadra Coberta',
  },
] as const satisfies readonly HeroSlideCurationEntry[];

export type HeroSlideId = (typeof HERO_SLIDE_CURATION)[number]['id'];

export const HERO_SLIDE_IDS: readonly HeroSlideId[] = HERO_SLIDE_CURATION.map(
  (entry) => entry.id
);

const EDITION_LABEL_BY_YEAR: Record<EditionYear, string> = {
  2017: '1ª Edição (2017)',
  2018: '2ª Edição (2018)',
  2019: '3ª Edição (2019)',
  2020: '4ª Edição (2020)',
};

export function formatHeroSlideCaption(
  slide: Pick<HeroSlide, 'editionLabel' | 'caption'>
): string {
  return `${slide.editionLabel} • ${slide.caption}`;
}

export function resolveHeroSlides(
  gallery: readonly HeroSlideGallerySource[]
): HeroSlide[] {
  const imageById = new Map<string, HeroSlideGallerySource & { image: ImageMetadata }>();

  for (const item of gallery) {
    if (item.type === 'image' && item.image) {
      imageById.set(item.id, item as HeroSlideGallerySource & { image: ImageMetadata });
    }
  }

  const curatedSlides: HeroSlide[] = [];

  for (const entry of HERO_SLIDE_CURATION) {
    const match = imageById.get(entry.id);
    if (!match) {
      continue;
    }

    curatedSlides.push({
      id: entry.id,
      year: match.year,
      editionLabel: entry.editionLabel,
      caption: entry.caption,
      image: match.image,
      alt: match.alt,
    });
  }

  if (curatedSlides.length > 0) {
    return curatedSlides;
  }

  const fallback =
    gallery.find((item) => item.type === 'image' && item.image && item.featured) ??
    gallery.find((item) => item.type === 'image' && item.image);

  if (!fallback || !fallback.image) {
    return [];
  }

  return [
    {
      id: fallback.id,
      year: fallback.year,
      editionLabel: EDITION_LABEL_BY_YEAR[fallback.year],
      caption: fallback.title ?? fallback.alt,
      image: fallback.image,
      alt: fallback.alt,
    },
  ];
}
