import { z } from 'astro/zod';
import {
  EDITION_STORY_STATUSES,
  GALLERY_TAGS,
  VALID_EDITION_YEARS,
  type EditionStoryStatus,
  type EditionYear,
  type GalleryTag,
} from './media-constants';

export {
  EDITION_STORY_STATUSES,
  GALLERY_TAGS,
  VALID_EDITION_YEARS,
  type EditionStoryStatus,
  type EditionYear,
  type GalleryTag,
};

export const editionYearSchema = z.union([
  z.literal(2017),
  z.literal(2018),
  z.literal(2019),
  z.literal(2020),
]);

export const galleryTagSchema = z.enum(GALLERY_TAGS);

const FORBIDDEN_TEXT_REGEXES: readonly RegExp[] = [
  new RegExp(['un', 'splash\\.com'].join(''), 'i'),
  new RegExp(['forr[o\\u00f3]\\s+p[e\\u00e9]', '\\s+de\\s+serra'].join(''), 'i'),
  new RegExp(['jo[a\\u00e3]o\\s+', 'das\\s+neves'].join(''), 'i'),
  new RegExp(['trio\\s+', 'nordestino'].join(''), 'i'),
  new RegExp(['15\\u00aa\\s+', 'edi[c\\u00e7][a\\u00e3]o'].join(''), 'i'),
];

const RAW_FILENAME_ALT_REGEX =
  /\b(IMG[_-]\d{6,}|PicsArt[_-]|local_|ig_[A-Za-z0-9_-]{8,})/i;
const GENERIC_ALT_REGEX = /^(foto|imagem|video|vídeo|registro)(\s+\d+)?$/i;

export function hasForbiddenContent(text: string): boolean {
  return FORBIDDEN_TEXT_REGEXES.some((pattern) => pattern.test(text));
}

export function isDescriptiveAlt(alt: string): boolean {
  const trimmed = alt.trim();
  if (trimmed.length < 10) return false;
  if (GENERIC_ALT_REGEX.test(trimmed)) return false;
  if (RAW_FILENAME_ALT_REGEX.test(trimmed)) return false;
  if (hasForbiddenContent(trimmed)) return false;
  return true;
}

const cleanTextSchema = (minLen = 1) =>
  z
    .string()
    .trim()
    .min(minLen)
    .refine((val) => !hasForbiddenContent(val), {
      message: 'Texto contém referência fictícia ou URL externa proibida.',
    });

const cleanUrlSchema = z
  .string()
  .url()
  .refine((val) => !hasForbiddenContent(val), {
    message: 'URL aponta para domínio externo proibido.',
  });

export const assetImagePathSchema = z
  .string()
  .regex(
    /^\.\.\/\.\.\/assets\/media\/(2017|2018|2019|2020)\/(?:posters\/)?[A-Za-z0-9._-]+\.(jpg|jpeg|png|webp|avif)$/i,
    'Caminho de imagem deve apontar para ../../assets/media/<ano>/<arquivo>.'
  );

export const publicVideoSrcSchema = z
  .string()
  .regex(
    /^\/media\/(2018|2019|2020)\/[A-Za-z0-9._-]+\.mp4$/,
    'videoSrc deve apontar para /media/<ano>/<arquivo>.mp4.'
  );

export function createEditionSchema<TImage extends z.ZodTypeAny>(imageField: TImage) {
  return z
    .object({
      year: editionYearSchema,
      ordinal: cleanTextSchema(3),
      title: cleanTextSchema(5),
      subtitle: cleanTextSchema(10),
      description: cleanTextSchema(20).refine((val) => !/folcl[oó]ric/i.test(val), {
        message: 'Descrição da edição não deve usar clichê folclórico falso.',
      }),
      coverImage: imageField,
      highlights: z.array(cleanTextSchema(5)).min(1),
      photoCount: z.number().int().nonnegative(),
      videoCount: z.number().int().nonnegative(),
      chapterLabel: cleanTextSchema(5).optional(),
      storyParagraphs: z.array(cleanTextSchema(15)).min(1).optional(),
      storyStatus: z.enum(EDITION_STORY_STATUSES).default('rascunho_base'),
      eventDate: cleanTextSchema(4).optional(),
      eventLocation: cleanTextSchema(5).optional(),
      nextEditionHook: cleanTextSchema(10).optional(),
      themeKey: z.enum(['2017', '2018', '2019', '2020']).optional(),
      paletteName: cleanTextSchema(5).optional(),
    })
    .superRefine((data, ctx) => {
      if (data.photoCount + data.videoCount === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['photoCount'],
          message: 'Cada edição deve registrar ao menos uma foto ou vídeo.',
        });
      }
    });
}

export function createGalleryItemSchema<TImage extends z.ZodTypeAny>(imageField: TImage) {
  return z
    .object({
      id: z
        .string()
        .trim()
        .min(3)
        .regex(/^[a-z0-9-]+$/, 'ID deve usar slug minúsculo alfanumérico com hífens.'),
      year: editionYearSchema,
      type: z.enum(['image', 'video']),
      title: cleanTextSchema(5),
      alt: z
        .string()
        .trim()
        .min(10, 'alt deve ter ao menos 10 caracteres descritivos.')
        .refine((val) => isDescriptiveAlt(val), {
          message:
            'alt deve ser descritivo, sem nomes crus de arquivo (IMG_2017...) ou termos genéricos.',
        }),
      image: imageField.optional(),
      videoSrc: publicVideoSrcSchema.optional(),
      posterImage: imageField.optional(),
      source: z.enum(['local', 'instagram']),
      shortcode: z.string().trim().min(5).optional(),
      instagramUrl: cleanUrlSchema.optional(),
      date: z.string().trim().min(4).optional(),
      caption: cleanTextSchema(1).optional(),
      credits: cleanTextSchema(2).optional(),
      tags: z.array(galleryTagSchema).min(1),
      featured: z.boolean().optional(),
    })
    .superRefine((data, ctx) => {
      if (data.type === 'image') {
        if (!data.image) {
          ctx.addIssue({
            code: 'custom',
            path: ['image'],
            message: 'Item type="image" exige campo image válido.',
          });
        }
        if (data.videoSrc) {
          ctx.addIssue({
            code: 'custom',
            path: ['videoSrc'],
            message: 'Item type="image" não deve definir videoSrc.',
          });
        }
      }

      if (data.type === 'video') {
        if (!data.videoSrc) {
          ctx.addIssue({
            code: 'custom',
            path: ['videoSrc'],
            message: 'Item type="video" exige videoSrc apontando para /media/<ano>/*.mp4.',
          });
        }
        if (!data.posterImage) {
          ctx.addIssue({
            code: 'custom',
            path: ['posterImage'],
            message: 'Item type="video" exige posterImage otimizado obrigatório.',
          });
        }
        if (data.image) {
          ctx.addIssue({
            code: 'custom',
            path: ['image'],
            message: 'Item type="video" deve usar posterImage em vez de image.',
          });
        }
      }
    });
}

export function createModalitySchema<TImage extends z.ZodTypeAny>(imageField: TImage) {
  return z.object({
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9-]+$/, 'slug deve usar letras minúsculas, números e hífens.'),
    name: cleanTextSchema(2),
    format: cleanTextSchema(2),
    category: z.enum(['battle', 'culture']).default('battle'),
    editionCount: z.number().int().min(1).max(4).default(1),
    editionYearsLabel: cleanTextSchema(4).optional(),
    order: z.number().int().min(1).default(99),
    featuredInHome: z.boolean().default(false),
    tagline: cleanTextSchema(10).optional(),
    description: cleanTextSchema(20),
    rules: z.array(cleanTextSchema(10)).min(3),
    judgingCriteria: z.array(cleanTextSchema(5)).optional(),
    judges: z
      .array(
        z.object({
          name: cleanTextSchema(2),
          style: cleanTextSchema(2),
        })
      )
      .default([]),
    prizes: z.array(cleanTextSchema(2)).default([]),
    champions: z
      .array(
        z.object({
          year: editionYearSchema,
          name: cleanTextSchema(2),
        })
      )
      .default([]),
    coverImage: imageField,
  });
}

export const editionJsonSchema = createEditionSchema(assetImagePathSchema);
export const galleryItemJsonSchema = createGalleryItemSchema(assetImagePathSchema);
export const modalityJsonSchema = createModalitySchema(assetImagePathSchema);

export type EditionJson = z.infer<typeof editionJsonSchema>;
export type GalleryItemJson = z.infer<typeof galleryItemJsonSchema>;
export type ModalityJson = z.infer<typeof modalityJsonSchema>;

export interface GalleryFilterCriteria {
  year?: EditionYear | 'all';
  type?: 'image' | 'video' | 'all';
  tag?: GalleryTag | 'all';
  featuredOnly?: boolean;
}

export function sortEditionsDesc<T extends { year: number }>(editions: readonly T[]): T[] {
  return [...editions].sort((a, b) => b.year - a.year);
}

export function sortGalleryItems<T extends { year: number; featured?: boolean; id: string }>(
  items: readonly T[]
): T[] {
  return [...items].sort((a, b) => {
    if (b.year !== a.year) return b.year - a.year;
    if (Boolean(b.featured) !== Boolean(a.featured)) {
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    }
    return a.id.localeCompare(b.id);
  });
}

export function filterGalleryItems<
  T extends { year: number; type: 'image' | 'video'; tags: readonly string[]; featured?: boolean }
>(items: readonly T[], criteria: GalleryFilterCriteria): T[] {
  return items.filter((item) => {
    if (criteria.year && criteria.year !== 'all' && item.year !== criteria.year) {
      return false;
    }
    if (criteria.type && criteria.type !== 'all' && item.type !== criteria.type) {
      return false;
    }
    if (criteria.tag && criteria.tag !== 'all' && !item.tags.includes(criteria.tag)) {
      return false;
    }
    if (criteria.featuredOnly && !item.featured) {
      return false;
    }
    return true;
  });
}

export function countMediaByType<T extends { type: 'image' | 'video' }>(
  items: readonly T[]
): { total: number; photos: number; videos: number } {
  let photos = 0;
  let videos = 0;
  for (const item of items) {
    if (item.type === 'image') photos += 1;
    else videos += 1;
  }
  return { total: items.length, photos, videos };
}
