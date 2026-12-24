import edition2017 from '../content/editions/2017.json';
import edition2018 from '../content/editions/2018.json';
import edition2019 from '../content/editions/2019.json';
import edition2020 from '../content/editions/2020.json';
import galleryRaw from '../content/gallery/gallery.json';
import {
  editionJsonSchema,
  galleryItemJsonSchema,
  sortEditionsDesc,
  type EditionJson,
  type EditionYear,
  type GalleryItemJson,
  type GalleryTag,
} from '../lib/media-catalog';

export interface MediaItem {
  id: string;
  year: EditionYear;
  type: 'image' | 'video';
  src: string;
  assetPath?: string;
  posterAssetPath?: string;
  filename: string;
  shortcode?: string;
  instagram_url?: string;
  date?: string;
  caption?: string;
  credits?: string;
  source: 'local' | 'instagram';
  title: string;
  alt: string;
  tags: GalleryTag[];
  featured?: boolean;
}

export interface EdicaoCultural {
  year: EditionYear;
  title: string;
  subtitle: string;
  editionName: string;
  description: string;
  coverImage: string;
  highlights: string[];
  photoCount: number;
  videoCount: number;
  items: MediaItem[];
}

function toSrcAssetPath(relativeFromContent: string): string {
  return relativeFromContent.replace(/^\.\.\/\.\.\//, 'src/');
}

function extractFilename(filePath: string): string {
  const parts = filePath.split('/');
  return parts[parts.length - 1] ?? filePath;
}

const validatedEditions: readonly EditionJson[] = [
  edition2017,
  edition2018,
  edition2019,
  edition2020,
].map((raw) => editionJsonSchema.parse(raw));

const validatedGallery: readonly GalleryItemJson[] = (galleryRaw as unknown[]).map((raw) =>
  galleryItemJsonSchema.parse(raw)
);

function mapGalleryItem(item: GalleryItemJson): MediaItem {
  const assetPath = item.image ? toSrcAssetPath(item.image) : undefined;
  const posterAssetPath = item.posterImage ? toSrcAssetPath(item.posterImage) : undefined;
  const src = item.type === 'video' ? item.videoSrc! : assetPath!;

  return {
    id: item.id,
    year: item.year,
    type: item.type,
    src,
    assetPath,
    posterAssetPath,
    filename: extractFilename(src),
    shortcode: item.shortcode,
    instagram_url: item.instagramUrl,
    date: item.date,
    caption: item.caption,
    credits: item.credits,
    source: item.source,
    title: item.title,
    alt: item.alt,
    tags: item.tags,
    featured: item.featured,
  };
}

export const EDICOES_CULTURAIS: Record<EditionYear, EdicaoCultural> = Object.fromEntries(
  validatedEditions.map((edition) => {
    const items = validatedGallery
      .filter((item) => item.year === edition.year)
      .map(mapGalleryItem);

    const record: EdicaoCultural = {
      year: edition.year,
      title: edition.title,
      subtitle: edition.subtitle,
      editionName: `${edition.ordinal} (${edition.year})`,
      description: edition.description,
      coverImage: toSrcAssetPath(edition.coverImage),
      highlights: edition.highlights,
      photoCount: edition.photoCount,
      videoCount: edition.videoCount,
      items,
    };

    return [edition.year, record];
  })
) as Record<EditionYear, EdicaoCultural>;

export const getAllEdicoes = (): EdicaoCultural[] => {
  return sortEditionsDesc(Object.values(EDICOES_CULTURAIS));
};

export const getEdicaoByYear = (year: number): EdicaoCultural | undefined => {
  return EDICOES_CULTURAIS[year as EditionYear];
};

export const getAllMedia = (): MediaItem[] => {
  return getAllEdicoes().flatMap((e) => e.items);
};
