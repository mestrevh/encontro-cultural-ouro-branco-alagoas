import type { ImageMetadata } from 'astro';
import type { EditionStoryStatus, EditionYear } from '@/lib/media-catalog';

export interface TimelineEditionInput {
  year: EditionYear;
  ordinal: string;
  title: string;
  subtitle: string;
  description: string;
  coverImage: ImageMetadata;
  highlights: readonly string[];
  photoCount: number;
  videoCount: number;
  chapterLabel?: string;
  storyParagraphs?: readonly string[];
  storyStatus?: EditionStoryStatus;
}

export interface TimelineEditionChapter {
  readonly kind: 'edition';
  readonly id: string;
  readonly year: EditionYear;
  readonly chapterNumber: string;
  readonly chapterLabel: string;
  readonly ordinal: string;
  readonly title: string;
  readonly subtitle: string;
  readonly storyParagraphs: readonly string[];
  readonly storyStatus: EditionStoryStatus;
  readonly highlights: readonly string[];
  readonly coverImage: ImageMetadata;
  readonly photoCount: number;
  readonly videoCount: number;
  readonly href: string;
}

export type HistoryTimelineChapter = TimelineEditionChapter;

/**
 * Constrói a Linha do Tempo cronológica do ECOB (2017 -> 2018 -> 2019 -> 2020).
 */
export function buildHistoryTimeline(
  editions: readonly TimelineEditionInput[]
): TimelineEditionChapter[] {
  const sortedAsc = [...editions].sort((a, b) => a.year - b.year);

  return sortedAsc.map((edition, index) => {
    const chapterNumber = String(index + 1).padStart(2, '0');
    const storyParagraphs =
      edition.storyParagraphs && edition.storyParagraphs.length > 0
        ? [...edition.storyParagraphs]
        : [edition.description];

    return {
      kind: 'edition',
      id: `capitulo-${edition.year}`,
      year: edition.year,
      chapterNumber,
      chapterLabel:
        edition.chapterLabel ??
        `Capítulo ${chapterNumber} • ${edition.ordinal}`,
      ordinal: edition.ordinal,
      title: edition.title,
      subtitle: edition.subtitle,
      storyParagraphs,
      storyStatus: edition.storyStatus ?? 'rascunho_base',
      highlights: [...edition.highlights],
      coverImage: edition.coverImage,
      photoCount: edition.photoCount,
      videoCount: edition.videoCount,
      href: `/historia/${edition.year}`,
    };
  });
}
