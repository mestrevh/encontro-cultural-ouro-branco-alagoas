import type { ImageMetadata } from 'astro';
import { describe, expect, it } from 'vitest';
import { EVENT_STATUS, type EventStatus } from '@/data/event-status';
import {
  buildHistoryTimeline,
  type TimelineEditionInput,
} from '@/data/history-timeline';

const mockCoverImage = (name: string): ImageMetadata => ({
  src: `/_astro/${name}.webp`,
  width: 1200,
  height: 900,
  format: 'jpg',
});

const sampleEditionsUnordered: readonly TimelineEditionInput[] = [
  {
    year: 2020,
    ordinal: '4ª Edição',
    title: '4º Encontro Cultural de Ouro Branco',
    subtitle: 'União das crews, Free Step e roda de conversa',
    description: 'Quarta edição celebrando a união das crews em Ouro Branco.',
    coverImage: mockCoverImage('2020'),
    highlights: ['Roda de conversa na quadra'],
    photoCount: 19,
    videoCount: 0,
    chapterLabel: 'Capítulo 04 • União das Crews',
    storyParagraphs: [
      'A quarta edição celebrou o amadurecimento comunitário do ECOB em Ouro Branco - AL.',
    ],
    storyStatus: 'rascunho_base',
  },
  {
    year: 2018,
    ordinal: '2ª Edição',
    title: '2º Encontro Cultural de Ouro Branco',
    subtitle: 'Consolidação do Breaking 1vs1 e estreia das Batalhas Kids',
    description: 'Segunda edição consolidando o ECOB no Sertão Alagoano.',
    coverImage: mockCoverImage('2018'),
    highlights: ['Batalhas Kids'],
    photoCount: 5,
    videoCount: 2,
    chapterLabel: 'Capítulo 02 • Consolidação & Nova Geração',
    storyParagraphs: [
      'A segunda edição trouxe disputas marcantes de Breaking 1vs1 e Batalhas Kids.',
    ],
    storyStatus: 'rascunho_base',
  },
  {
    year: 2017,
    ordinal: '1ª Edição',
    title: '1º Encontro Cultural de Ouro Branco',
    subtitle: '2017: Ano chave para o início desta grande história',
    description: 'Primeira edição marcando o nascimento da cena de Breaking local.',
    coverImage: mockCoverImage('2017'),
    highlights: ['Estreia histórica do ECOB'],
    photoCount: 16,
    videoCount: 0,
    chapterLabel: 'Capítulo 01 • A Semente no Sertão',
    storyParagraphs: [
      'O nascimento organizado do Breaking e da cultura Hip Hop em Ouro Branco - AL.',
    ],
    storyStatus: 'rascunho_base',
  },
  {
    year: 2019,
    ordinal: '3ª Edição',
    title: '3º Encontro Cultural de Ouro Branco',
    subtitle: 'Nordeste ECOB: conexão interestadual',
    description: 'Terceira edição conectando Alagoas e Sergipe.',
    coverImage: mockCoverImage('2019'),
    highlights: ['Nordeste ECOB'],
    photoCount: 5,
    videoCount: 12,
    chapterLabel: 'Capítulo 03 • Nordeste ECOB',
    storyParagraphs: [
      'Conexão regional entre Ouro Branco-AL, Inhapi-AL e Aracaju-SE com 12 vídeos.',
    ],
    storyStatus: 'historia_completa',
  },
];

describe('SPEC 10 — T2: buildHistoryTimeline() (R2, I2, I6)', () => {
  it('retorna exatamente 5 capítulos ordenados cronologicamente [2017, 2018, 2019, 2020, Próxima Edição] em modo acervo_preparacao', () => {
    const timeline = buildHistoryTimeline(sampleEditionsUnordered, EVENT_STATUS);

    expect(timeline).toHaveLength(5);

    const sequence = timeline.map((chapter) =>
      chapter.kind === 'edition' ? chapter.year : chapter.title
    );
    expect(sequence).toEqual([2017, 2018, 2019, 2020, 'Próxima Edição']);

    expect(timeline.map((chapter) => chapter.id)).toEqual([
      'capitulo-2017',
      'capitulo-2018',
      'capitulo-2019',
      'capitulo-2020',
      'capitulo-proxima-edicao',
    ]);

    expect(timeline.map((chapter) => chapter.chapterNumber)).toEqual([
      '01',
      '02',
      '03',
      '04',
      '05',
    ]);

    const editions = timeline.filter((c) => c.kind === 'edition');
    expect(editions.map((e) => e.href)).toEqual([
      '/historia/2017',
      '/historia/2018',
      '/historia/2019',
      '/historia/2020',
    ]);
    expect(editions[2].storyStatus).toBe('historia_completa');

    const upcoming = timeline[4];
    expect(upcoming.kind).toBe('upcoming');
    if (upcoming.kind === 'upcoming') {
      expect(upcoming.state).toBe('acervo_preparacao');
      expect(upcoming.confirmedDateLabel).toBeUndefined();
      expect(upcoming.description).toMatch(/Ouro Branco/i);
      expect(upcoming.description).not.toMatch(/\b202[5-9]\b/);
      expect(upcoming.primaryCta.href).toBe('/programacao');
      expect(upcoming.secondaryCta.href).toBe('/sobre');
    }
  });

  it('usa fallback limpo de chapterLabel, storyParagraphs e storyStatus quando uma edição não define campos narrativos', () => {
    const bareEdition: TimelineEditionInput = {
      year: 2017,
      ordinal: '1ª Edição',
      title: '1º Encontro Cultural de Ouro Branco',
      subtitle: 'Início da história',
      description: 'Descrição base oficial da primeira edição em Ouro Branco.',
      coverImage: mockCoverImage('2017'),
      highlights: ['Estreia do ECOB'],
      photoCount: 16,
      videoCount: 0,
    };

    const timeline = buildHistoryTimeline([bareEdition]);
    const first = timeline[0];
    expect(first.kind).toBe('edition');
    if (first.kind === 'edition') {
      expect(first.chapterLabel).toContain('01');
      expect(first.storyParagraphs).toEqual([bareEdition.description]);
      expect(first.storyStatus).toBe('rascunho_base');
    }
  });

  it('adapta automaticamente o capítulo Próxima Edição quando EVENT_STATUS está em modo edicao_anunciada', () => {
    const announcedStatus: EventStatus = {
      state: 'edicao_anunciada',
      badgeLabel: '5ª Edição Confirmada • Ouro Branco - AL',
      headline: '5º Encontro Cultural de Ouro Branco',
      subheadline:
        'Breaking, Free Step e Cultura Hip Hop de volta à quadra em Ouro Branco.',
      locationName: 'Quadra Poliesportiva de Ouro Branco',
      cityState: 'Ouro Branco - AL',
      nextEditionNumber: 5,
      confirmedDateIso: '2026-11-15',
      registrationUrl: 'https://inscricoes.encontroculturalob.com.br',
      ctaPrimary: {
        label: 'Fazer inscrição oficial',
        href: 'https://inscricoes.encontroculturalob.com.br',
      },
    };

    const timeline = buildHistoryTimeline(sampleEditionsUnordered, announcedStatus);
    expect(timeline).toHaveLength(5);

    const upcoming = timeline[4];
    expect(upcoming.kind).toBe('upcoming');
    if (upcoming.kind === 'upcoming') {
      expect(upcoming.state).toBe('edicao_anunciada');
      expect(upcoming.nextEditionNumber).toBe(5);
      expect(upcoming.confirmedDateLabel).toMatch(/15 de novembro de 2026/i);
      expect(upcoming.badgeLabel).toMatch(/5ª Edição/i);
      expect(upcoming.description).toContain('15 de novembro de 2026');
      expect(upcoming.description).toContain('Quadra Poliesportiva de Ouro Branco');
      expect(upcoming.primaryCta.href).toBe(
        'https://inscricoes.encontroculturalob.com.br'
      );
      expect(upcoming.primaryCta.external).toBe(true);
      expect(upcoming.secondaryCta.href).toBe('/programacao');
    }
  });
});
