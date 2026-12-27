import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  editionJsonSchema,
  galleryItemJsonSchema,
  modalityJsonSchema,
  sortEditionsDesc,
  filterGalleryItems,
} from '@/lib/media-catalog';

const frontendRoot = path.resolve(__dirname, '../../..');
const contentEditionsDir = path.join(frontendRoot, 'src', 'content', 'editions');
const contentGalleryFile = path.join(frontendRoot, 'src', 'content', 'gallery', 'gallery.json');
const contentModalitiesDir = path.join(frontendRoot, 'src', 'content', 'modalities');
const contentConfigPath = path.join(frontendRoot, 'src', 'content.config.ts');

describe('SPEC 04 — T3: Validação Zod de Content Collections & Verdade Cultural (R5, R6, I5)', () => {
  it('define src/content.config.ts usando Astro Content Layer API (astro/loaders + astro/zod) para editions, gallery e modalities', () => {
    expect(fs.existsSync(contentConfigPath)).toBe(true);
    const source = fs.readFileSync(contentConfigPath, 'utf-8');

    expect(source).toContain('defineCollection');
    expect(source).toContain('astro/loaders');
    expect(source).toContain('editions');
    expect(source).toContain('gallery');
    expect(source).toContain('modalities');
  });

  it('valida todas as 4 edições JSON contra editionJsonSchema e garante narrativas reais de Hip Hop / Breaking / Free Step', () => {
    const editionFiles = fs
      .readdirSync(contentEditionsDir)
      .filter((f) => f.endsWith('.json'));

    expect(editionFiles).toHaveLength(4);

    const parsedEditions = editionFiles.map((file) => {
      const raw = JSON.parse(
        fs.readFileSync(path.join(contentEditionsDir, file), 'utf-8')
      );
      const parsed = editionJsonSchema.parse(raw);
      return parsed;
    });

    const sorted = sortEditionsDesc(parsedEditions);
    expect(sorted.map((e) => e.year)).toEqual([2020, 2019, 2018, 2017]);

    const combinedText = parsedEditions
      .map((e) => `${e.title} ${e.subtitle} ${e.description} ${e.highlights.join(' ')}`)
      .join(' ');
    expect(combinedText).toMatch(/Breaking/i);
    expect(combinedText).toMatch(/Hip Hop/i);
    expect(combinedText).toMatch(/Ouro Branco/i);
    expect(combinedText).not.toMatch(/folcl[oó]ric/i);
  });

  it('valida todos os 72 itens de gallery.json contra galleryItemJsonSchema com alts descritivos e IDs únicos', () => {
    const rawItems = JSON.parse(fs.readFileSync(contentGalleryFile, 'utf-8')) as unknown[];
    expect(rawItems).toHaveLength(72);

    const ids = new Set<string>();
    const parsedItems = rawItems.map((raw) => {
      const item = galleryItemJsonSchema.parse(raw);
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);
      expect(item.alt.trim().length).toBeGreaterThanOrEqual(10);
      expect(item.alt).not.toMatch(/\bIMG[_-]\d+/i);
      expect(item.alt).not.toMatch(/^foto$/i);
      return item;
    });

    const videos2019 = filterGalleryItems(parsedItems, { year: 2019, type: 'video' });
    expect(videos2019).toHaveLength(12);

    const photos2017 = filterGalleryItems(parsedItems, { year: 2017, type: 'image' });
    expect(photos2017).toHaveLength(16);
  });

  it('valida todas as 9 modalidades/frentes com evidência real JSON contra modalityJsonSchema', () => {
    const modalityFiles = fs
      .readdirSync(contentModalitiesDir)
      .filter((f) => f.endsWith('.json'));

    expect(modalityFiles).toHaveLength(9);

    const parsedModalities = modalityFiles.map((file) => {
      const raw = JSON.parse(
        fs.readFileSync(path.join(contentModalitiesDir, file), 'utf-8')
      );
      return modalityJsonSchema.parse(raw);
    });

    const slugs = parsedModalities.map((m) => m.slug).sort();
    expect(slugs).toEqual([
      'all-style-dance',
      'batalha-kids',
      'breaking-1vs1',
      'breaking-2vs2',
      'conhecimento',
      'cyphers',
      'dj',
      'free-step',
      'rap-mcs',
    ]);
    expect(slugs).not.toContain('grafite');

    const battles = parsedModalities
      .filter((m) => m.category === 'battle')
      .sort((a, b) => a.order - b.order);
    const cultures = parsedModalities
      .filter((m) => m.category === 'culture')
      .sort((a, b) => a.order - b.order);
    const homeFeatured = parsedModalities
      .filter((m) => m.featuredInHome)
      .sort((a, b) => a.order - b.order);

    expect(battles.map((m) => m.slug)).toEqual([
      'breaking-1vs1',
      'cyphers',
      'free-step',
      'breaking-2vs2',
      'all-style-dance',
      'batalha-kids',
    ]);
    expect(cultures.map((m) => m.slug)).toEqual([
      'rap-mcs',
      'conhecimento',
      'dj',
    ]);
    expect(homeFeatured.map((m) => m.slug)).toEqual([
      'breaking-1vs1',
      'cyphers',
      'free-step',
      'breaking-2vs2',
      'rap-mcs',
      'conhecimento',
    ]);
  });

  it('rejeita vídeo sem posterImage, foto sem image, alt curto ou nome cru de arquivo, ano inválido e conteúdo fictício', () => {
    // Vídeo sem posterImage -> falha
    const videoWithoutPoster = galleryItemJsonSchema.safeParse({
      id: '2019-vid-test',
      year: 2019,
      type: 'video',
      title: 'Batalha de teste',
      alt: 'Registro em vídeo de batalha de breaking em Ouro Branco',
      videoSrc: '/media/2019/ig_Byp_W6EBn_O_video.mp4',
      source: 'instagram',
      tags: ['breaking'],
    });
    expect(videoWithoutPoster.success).toBe(false);

    // Foto com alt curto -> falha
    const photoShortAlt = galleryItemJsonSchema.safeParse({
      id: '2017-img-short',
      year: 2017,
      type: 'image',
      title: 'Foto curta',
      alt: 'Foto 2017',
      image: '../../assets/media/2017/ig_BswiTSbBgsZ.jpg',
      source: 'local',
      tags: ['comunidade'],
    });
    expect(photoShortAlt.success).toBe(false);

    // Foto com alt contendo nome cru IMG_2017... -> falha
    const photoRawFilenameAlt = galleryItemJsonSchema.safeParse({
      id: '2017-img-raw',
      year: 2017,
      type: 'image',
      title: 'Foto crua',
      alt: 'Encontro Cultural 2017 - Foto IMG_20170817_160034540',
      image: '../../assets/media/2017/local_IMG_20170817_160034540.jpg',
      source: 'local',
      tags: ['comunidade'],
    });
    expect(photoRawFilenameAlt.success).toBe(false);

    // Foto sem campo image -> falha
    const photoWithoutImage = galleryItemJsonSchema.safeParse({
      id: '2017-img-missing',
      year: 2017,
      type: 'image',
      title: 'Sem imagem',
      alt: 'Participantes do Encontro Cultural de Ouro Branco reunidos na quadra',
      source: 'local',
      tags: ['comunidade'],
    });
    expect(photoWithoutImage.success).toBe(false);

    // Edição com ano inválido -> falha
    const invalidYearEdition = editionJsonSchema.safeParse({
      year: 2025,
      ordinal: '5ª Edição',
      title: 'Encontro Cultural 2025',
      subtitle: 'Ano fora do acervo',
      description: 'Descrição teste fora dos anos válidos do acervo histórico.',
      coverImage: '../../assets/media/2019/ig_BxTB3wRB0NF.jpg',
      highlights: ['Teste'],
      photoCount: 1,
      videoCount: 0,
    });
    expect(invalidYearEdition.success).toBe(false);

    // Conteúdo com URL proibida ou texto fictício -> falha
    const forbiddenUrl = galleryItemJsonSchema.safeParse({
      id: '2019-bad-url',
      year: 2019,
      type: 'image',
      title: 'Foto externa',
      alt: 'Registro externo proibido que não pertence ao acervo oficial',
      image: '../../assets/media/2019/ig_BxTB3wRB0NF.jpg',
      instagramUrl: 'https://images.' + ['un', 'splash.com'].join('') + '/photo-123',
      source: 'instagram',
      tags: ['breaking'],
    });
    expect(forbiddenUrl.success).toBe(false);
  });

  it('SPEC 10 — T1: valida campos narrativos expansíveis nas 4 edições e mantém compatibilidade retroativa (R1, I1)', () => {
    const editionFiles = fs
      .readdirSync(contentEditionsDir)
      .filter((f) => f.endsWith('.json'))
      .sort();

    // I1: estritamente 4 arquivos JSON históricos (zero JSON fictício para Próxima Edição)
    expect(editionFiles).toEqual(['2017.json', '2018.json', '2019.json', '2020.json']);

    for (const file of editionFiles) {
      const raw = JSON.parse(
        fs.readFileSync(path.join(contentEditionsDir, file), 'utf-8')
      );
      const parsed = editionJsonSchema.parse(raw);

      expect(parsed.chapterLabel, `${file} deve definir chapterLabel`).toBeTruthy();
      expect(
        parsed.storyParagraphs?.length,
        `${file} deve definir ao menos 1 parágrafo narrativo`
      ).toBeGreaterThanOrEqual(1);
      expect(parsed.storyStatus).toBe('historia_completa');
    }

    // Compatibilidade retroativa: JSON legado sem campos narrativos continua válido
    const legacyEdition = editionJsonSchema.safeParse({
      year: 2017,
      ordinal: '1ª Edição',
      title: '1º Encontro Cultural de Ouro Branco',
      subtitle: 'Ano chave para o início desta grande história',
      description:
        'A primeira edição marcou o nascimento da cena organizada de Breaking em Ouro Branco.',
      coverImage: '../../assets/media/2017/evento.jpg',
      highlights: ['Estreia histórica do ECOB'],
      photoCount: 16,
      videoCount: 0,
    });
    expect(legacyEdition.success).toBe(true);
    if (legacyEdition.success) {
      expect(legacyEdition.data.storyStatus).toBe('rascunho_base');
    }

    // Aceita história completa com múltiplos parágrafos
    const completeStoryEdition = editionJsonSchema.safeParse({
      year: 2019,
      ordinal: '3ª Edição',
      title: '3º Encontro Cultural de Ouro Branco',
      subtitle: 'Nordeste ECOB: conexão regional do Breaking',
      description:
        'A terceira edição conectou B-Boys e crews de Alagoas e Sergipe em Ouro Branco.',
      coverImage: '../../assets/media/2019/principal.jpg',
      highlights: ['Conexão interestadual'],
      photoCount: 5,
      videoCount: 12,
      chapterLabel: 'Capítulo 03 • Nordeste ECOB',
      storyStatus: 'historia_completa',
      storyParagraphs: [
        'Relato completo do primeiro momento da terceira edição em Ouro Branco.',
        'Segundo parágrafo expandido pela organização documentando as batalhas 2vs2.',
      ],
    });
    expect(completeStoryEdition.success).toBe(true);

    // Rejeita texto proibido dentro de storyParagraphs
    const forbiddenStory = editionJsonSchema.safeParse({
      year: 2017,
      ordinal: '1ª Edição',
      title: '1º Encontro Cultural de Ouro Branco',
      subtitle: 'Ano chave para o início desta grande história',
      description:
        'A primeira edição marcou o nascimento da cena organizada de Breaking em Ouro Branco.',
      coverImage: '../../assets/media/2017/evento.jpg',
      highlights: ['Estreia histórica'],
      photoCount: 16,
      videoCount: 0,
      storyParagraphs: [
        'Apresentação fictícia do ' + ['Trio ', 'Nordestino'].join('') + ' no palco principal.',
      ],
    });
    expect(forbiddenStory.success).toBe(false);

    // Rejeita storyParagraphs vazio ou storyStatus inválido
    const emptyStory = editionJsonSchema.safeParse({
      year: 2018,
      ordinal: '2ª Edição',
      title: '2º Encontro Cultural de Ouro Branco',
      subtitle: 'Consolidação do Breaking 1vs1 e Batalhas Kids',
      description:
        'A segunda edição consolidou o ECOB no calendário da cultura Hip Hop do Sertão Alagoano.',
      coverImage: '../../assets/media/2018/freestep1.jpg',
      highlights: ['Batalhas Kids'],
      photoCount: 5,
      videoCount: 2,
      storyParagraphs: [],
    });
    expect(emptyStory.success).toBe(false);

    const invalidStatus = editionJsonSchema.safeParse({
      year: 2018,
      ordinal: '2ª Edição',
      title: '2º Encontro Cultural de Ouro Branco',
      subtitle: 'Consolidação do Breaking 1vs1 e Batalhas Kids',
      description:
        'A segunda edição consolidou o ECOB no calendário da cultura Hip Hop do Sertão Alagoano.',
      coverImage: '../../assets/media/2018/freestep1.jpg',
      highlights: ['Batalhas Kids'],
      photoCount: 5,
      videoCount: 2,
      storyStatus: 'publicado_invalido',
    });
    expect(invalidStatus.success).toBe(false);
  });
});
