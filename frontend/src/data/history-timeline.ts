import type { ImageMetadata } from 'astro';
import { EVENT_STATUS, type EventStatus } from '@/data/event-status';
import { formatEventDatePtBr } from '@/lib/format-date';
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

export interface TimelineCta {
  readonly label: string;
  readonly href: string;
  readonly external?: boolean;
}

export interface TimelineUpcomingChapter {
  readonly kind: 'upcoming';
  readonly id: 'capitulo-proxima-edicao';
  readonly chapterNumber: '05';
  readonly chapterLabel: string;
  readonly title: 'Próxima Edição';
  readonly badgeLabel: string;
  readonly description: string;
  readonly state: EventStatus['state'];
  readonly confirmedDateLabel?: string;
  readonly confirmedDateIso?: string;
  readonly nextEditionNumber?: number;
  readonly primaryCta: TimelineCta;
  readonly secondaryCta: TimelineCta;
}

export type HistoryTimelineChapter =
  | TimelineEditionChapter
  | TimelineUpcomingChapter;

function buildUpcomingChapter(
  eventStatus: EventStatus
): TimelineUpcomingChapter {
  if (eventStatus.state === 'edicao_anunciada') {
    const confirmedDateLabel = formatEventDatePtBr(
      eventStatus.confirmedDateIso
    );

    return {
      kind: 'upcoming',
      id: 'capitulo-proxima-edicao',
      chapterNumber: '05',
      chapterLabel: `Capítulo 05 • ${eventStatus.nextEditionNumber}ª Edição Confirmada`,
      title: 'Próxima Edição',
      badgeLabel: `${eventStatus.nextEditionNumber}ª Edição Confirmada • ${eventStatus.cityState}`,
      description: `A ${eventStatus.nextEditionNumber}ª Edição do Encontro Cultural de Ouro Branco está confirmada em ${eventStatus.locationName} para ${confirmedDateLabel}. Confira a programação oficial e participe da roda.`,
      state: 'edicao_anunciada',
      confirmedDateLabel,
      confirmedDateIso: eventStatus.confirmedDateIso,
      nextEditionNumber: eventStatus.nextEditionNumber,
      primaryCta: {
        label: eventStatus.ctaPrimary.label,
        href: eventStatus.registrationUrl,
        external: true,
      },
      secondaryCta: {
        label: 'Ver Programação Oficial',
        href: '/programacao',
      },
    };
  }

  return {
    kind: 'upcoming',
    id: 'capitulo-proxima-edicao',
    chapterNumber: '05',
    chapterLabel: 'Capítulo 05 • Próximo Marco em Preparação',
    title: 'Próxima Edição',
    badgeLabel: `Em preparação • ${eventStatus.cityState}`,
    description:
      'O próximo capítulo da história do Encontro Cultural de Ouro Branco - AL está sendo preparado pela organização. Assim que a nova data e a programação oficial forem confirmadas, este marco será atualizado com todas as informações.',
    state: 'acervo_preparacao',
    primaryCta: {
      label: 'Acompanhar Programação',
      href: '/programacao',
    },
    secondaryCta: {
      label: 'Conhecer a história e organização',
      href: '/sobre',
    },
  };
}

/**
 * Constrói a Linha do Tempo cronológica do ECOB (2017 -> 2018 -> 2019 -> 2020 -> Próxima Edição).
 * Deriva o 5º capítulo estritamente de EVENT_STATUS sem criar arquivos JSON fictícios.
 */
export function buildHistoryTimeline(
  editions: readonly TimelineEditionInput[],
  eventStatus: EventStatus = EVENT_STATUS
): HistoryTimelineChapter[] {
  const sortedAsc = [...editions].sort((a, b) => a.year - b.year);

  const historicalChapters: TimelineEditionChapter[] = sortedAsc.map(
    (edition, index) => {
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
    }
  );

  return [...historicalChapters, buildUpcomingChapter(eventStatus)];
}
