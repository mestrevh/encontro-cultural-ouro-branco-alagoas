import type { ImageMetadata } from 'astro';
import { describe, expect, it } from 'vitest';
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
    photoCount: 30,
    videoCount: 0,
    chapterLabel: 'Capítulo 04 • União das Crews',
    storyParagraphs: [
      'A quarta edição celebrou o amadurecimento comunitário do ECOB em Ouro Branco - AL.',
    ],
    storyStatus: 'historia_completa',
  },
  {
    year: 2018,
    ordinal: '2ª Edição',
    title: '2º Encontro Cultural de Ouro Branco',
    subtitle: 'Consolidação do Breaking 1vs1 e estreia das Batalhas Kids',
    description: 'Segunda edição consolidando o ECOB no Sertão Alagoano.',
    coverImage: mockCoverImage('2018'),
    highlights: ['Batalhas Kids'],
    photoCount: 6,
    videoCount: 2,
    chapterLabel: 'Capítulo 02 • Consolidação & Nova Geração',
    storyParagraphs: [
      'A segunda edição trouxe disputas marcantes de Breaking 1vs1 e Batalhas Kids.',
    ],
    storyStatus: 'historia_completa',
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
    storyStatus: 'historia_completa',
  },
  {
    year: 2019,
    ordinal: '3ª Edição',
    title: '3º Encontro Cultural de Ouro Branco',
    subtitle: 'Nordeste ECOB: conexão interestadual',
    description: 'Terceira edição conectando Alagoas e Sergipe.',
    coverImage: mockCoverImage('2019'),
    highlights: ['Nordeste ECOB'],
    photoCount: 6,
    videoCount: 12,
    chapterLabel: 'Capítulo 03 • Nordeste ECOB',
    storyParagraphs: [
      'Conexão regional entre Ouro Branco-AL, Inhapi-AL e Aracaju-SE com 12 vídeos.',
    ],
    storyStatus: 'historia_completa',
  },
];

describe('SPEC 10 & SPEC 20 — T4: buildHistoryTimeline() (R5)', () => {
  it('retorna estritamente os 4 capítulos históricos [2017, 2018, 2019, 2020] em ordem cronológica sem Próxima Edição', () => {
    const timeline = buildHistoryTimeline(sampleEditionsUnordered);

    expect(timeline).toHaveLength(4);
    expect(timeline.map((chapter) => chapter.year)).toEqual([
      2017, 2018, 2019, 2020,
    ]);
    expect(timeline.map((chapter) => chapter.id)).toEqual([
      'capitulo-2017',
      'capitulo-2018',
      'capitulo-2019',
      'capitulo-2020',
    ]);
    expect(timeline.map((chapter) => chapter.chapterNumber)).toEqual([
      '01',
      '02',
      '03',
      '04',
    ]);
    expect(timeline.map((chapter) => chapter.href)).toEqual([
      '/historia/2017',
      '/historia/2018',
      '/historia/2019',
      '/historia/2020',
    ]);
    expect(timeline.every((chapter) => chapter.kind === 'edition')).toBe(true);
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
    expect(timeline).toHaveLength(1);
    const first = timeline[0];
    expect(first.chapterLabel).toContain('01');
    expect(first.storyParagraphs).toEqual([bareEdition.description]);
    expect(first.storyStatus).toBe('rascunho_base');
  });
});
