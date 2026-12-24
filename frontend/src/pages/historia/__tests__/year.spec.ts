import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import { hasForbiddenContent } from '@/lib/media-catalog';
import YearPage, { getStaticPaths } from '../[year].astro';

describe('SPEC 06 — T5: Rotas dinâmicas estáticas /acervo/[year] (R2, R4, R7, I1, I3)', () => {
  it('getStaticPaths() retorna exatamente as 4 edições históricas [2017, 2018, 2019, 2020] (R2, I3)', async () => {
    const paths = await getStaticPaths();
    const years = paths.map((entry) => Number(entry.params.year));

    expect(paths).toHaveLength(4);
    expect(years).toEqual([2017, 2018, 2019, 2020]);
  });

  it('renderiza /acervo/2019 com 17 registros reais (5 fotos + 12 vídeos), narrativa, SEO com og:image da edição, navegação 2018/2020, botão Compartilhar e ZERO <video> (R2, R7, I1)', async () => {
    const paths = await getStaticPaths();
    const path2019 = paths.find((entry) => String(entry.params.year) === '2019');
    expect(path2019).toBeDefined();

    const { getAllByRole, getByRole, document, html, cleanup } = await renderAstro(
      YearPage,
      {
        params: path2019!.params,
        props: path2019!.props,
        request: new Request('https://encontroculturalob.com.br/acervo/2019'),
      }
    );

    try {
      const main = getByRole('main');

      // Único <h1> com título da 3ª Edição (2019)
      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent).toMatch(/3º Encontro Cultural de Ouro Branco/i);

      // Narrativa autêntica e contagens reais
      expect(main.textContent).toMatch(/Nordeste ECOB/i);
      expect(main.textContent).toMatch(/5 fotos/i);
      expect(main.textContent).toMatch(/12 vídeos/i);

      // Exatamente 17 itens: 5 fotos + 12 vídeos
      const items = Array.from(main.querySelectorAll<HTMLElement>('[data-archive-item]'));
      expect(items).toHaveLength(17);
      expect(items.filter((el) => el.dataset.type === 'image')).toHaveLength(5);
      expect(items.filter((el) => el.dataset.type === 'video')).toHaveLength(12);

      // Filtros internos inteligentes em 2019 (tem fotos e vídeos): Tudo / Fotos / Vídeos, sem filtro de tema
      const typeValues = Array.from(
        main.querySelectorAll<HTMLButtonElement>('[data-filter-group="type"]')
      ).map((btn) => btn.dataset.filterValue);
      expect(typeValues).toEqual(['all', 'image', 'video']);
      expect(main.querySelectorAll('[data-filter-group="tag"]')).toHaveLength(0);

      // SPEC 12 (R4, R5): Heading sr-only na seção da galeria e sem aria-label redundante na seção da navegação inferior
      const galleryHeading = main.querySelector<HTMLElement>('#edition-gallery-heading');
      expect(galleryHeading).not.toBeNull();
      expect(galleryHeading?.textContent?.trim()).toBe('Registros históricos da edição 2019');
      expect(
        main.querySelector('section[aria-labelledby="edition-gallery-heading"]')
      ).not.toBeNull();

      const bottomNav = within(main).getByRole('navigation', {
        name: /Navega[cç][aã]o entre edi[cç][oõ]es/i,
      });
      const bottomSection = bottomNav.closest('section');
      expect(bottomSection?.hasAttribute('aria-label')).toBe(false);
      expect(bottomSection?.className).toContain('pb-12');
      expect(bottomSection?.className).toContain('sm:pb-16');

      // Navegação entre edições (anterior 2018 e próxima 2020)
      const links = Array.from(within(main).getAllByRole('link')).map((a) =>
        a.getAttribute('href')
      );
      expect(links).toContain('/historia/2018');
      expect(links).toContain('/historia/2020');
      expect(links).toContain('/sobre');

      // Botão Compartilhar da edição com feedback acessível role="status" sempre montado (sem hidden)
      const shareButton = main.querySelector<HTMLButtonElement>('[data-share-trigger]');
      expect(shareButton).not.toBeNull();
      expect(shareButton?.textContent).toMatch(/Compartilhar/i);
      const shareStatus = main.querySelector<HTMLElement>('[data-share-status][role="status"]');
      expect(shareStatus).not.toBeNull();
      expect(shareStatus?.hasAttribute('hidden')).toBe(false);
      expect(shareStatus?.className).not.toMatch(/(^|\s)hidden(\s|$)/);

      // SEO específico da edição (title, description, canonical, og:image otimizado da coverImage)
      expect(document.title).toContain('2019');
      const ogImage = document
        .querySelector('meta[property="og:image"]')
        ?.getAttribute('content');
      expect(ogImage).toBeTruthy();
      expect(ogImage).not.toContain('favicon.svg');

      const canonical = document
        .querySelector('link[rel="canonical"]')
        ?.getAttribute('href');
      expect(canonical).toContain('/historia/2019');

      // I1: ZERO <video> no HTML inicial e ZERO bg-lambe (SPEC 08 — 100% Dark Street)
      expect(document.querySelectorAll('video')).toHaveLength(0);
      expect(html.toLowerCase()).not.toContain('<video');
      expect(html).not.toContain('bg-lambe');
      expect(document.querySelectorAll('[style]')).toHaveLength(0);
      expect(hasForbiddenContent(html)).toBe(false);
    } finally {
      await cleanup();
    }
  });

  it('renderiza /acervo/2017 com 16 fotos reais (0 vídeos), narrativa histórica da 1ª edição e link para 2018 (R2, I1)', async () => {
    const paths = await getStaticPaths();
    const path2017 = paths.find((entry) => String(entry.params.year) === '2017');
    expect(path2017).toBeDefined();

    const { getAllByRole, getByRole, document, html, cleanup } = await renderAstro(
      YearPage,
      {
        params: path2017!.params,
        props: path2017!.props,
        request: new Request('https://encontroculturalob.com.br/acervo/2017'),
      }
    );

    try {
      const main = getByRole('main');

      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent).toMatch(/1º Encontro Cultural de Ouro Branco/i);

      const items = Array.from(main.querySelectorAll<HTMLElement>('[data-archive-item]'));
      expect(items).toHaveLength(16);
      expect(items.filter((el) => el.dataset.type === 'image')).toHaveLength(16);
      expect(items.filter((el) => el.dataset.type === 'video')).toHaveLength(0);

      // SPEC 12 (R4): 2017 tem 0 vídeos -> oculta filtro de tipo ("Vídeos" vazio) e exibe filtro por tema/modalidade
      expect(main.querySelectorAll('[data-filter-group="type"]')).toHaveLength(0);
      const tagValues = Array.from(
        main.querySelectorAll<HTMLButtonElement>('[data-filter-group="tag"]')
      ).map((btn) => btn.dataset.filterValue);
      expect(tagValues).toContain('breaking');
      expect(tagValues).toContain('free-step');
      expect(main.querySelector('#edition-gallery-heading')).not.toBeNull();

      // Próxima edição 2018 presente, sem link inválido para 2016
      const links = Array.from(within(main).getAllByRole('link')).map((a) =>
        a.getAttribute('href')
      );
      expect(links).toContain('/historia/2018');
      expect(links).not.toContain('/historia/2016');

      // SEO específico de 2017
      expect(document.title).toContain('2017');
      const ogImage = document
        .querySelector('meta[property="og:image"]')
        ?.getAttribute('content');
      expect(ogImage).toBeTruthy();
      expect(ogImage).not.toContain('favicon.svg');

      // Zero <video> no HTML inicial e ZERO bg-lambe
      expect(document.querySelectorAll('video')).toHaveLength(0);
      expect(html.toLowerCase()).not.toContain('<video');
      expect(html).not.toContain('bg-lambe');
    } finally {
      await cleanup();
    }
  });

  it('SPEC 12: renderiza /acervo/2018 com 7 registros reais (5 fotos + 2 vídeos), filtro inteligente de tipo ativo e navegação 2017/2019', async () => {
    const paths = await getStaticPaths();
    const path2018 = paths.find((entry) => String(entry.params.year) === '2018');
    expect(path2018).toBeDefined();

    const { getAllByRole, getByRole, document, html, cleanup } = await renderAstro(
      YearPage,
      {
        params: path2018!.params,
        props: path2018!.props,
        request: new Request('https://encontroculturalob.com.br/acervo/2018'),
      }
    );

    try {
      const main = getByRole('main');

      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent).toMatch(/2º Encontro Cultural de Ouro Branco/i);

      const items = Array.from(main.querySelectorAll<HTMLElement>('[data-archive-item]'));
      expect(items).toHaveLength(7);
      expect(items.filter((el) => el.dataset.type === 'image')).toHaveLength(5);
      expect(items.filter((el) => el.dataset.type === 'video')).toHaveLength(2);

      // 2018 tem fotos e vídeos -> exibe filtro de tipo e oculta filtro de tema
      const typeValues = Array.from(
        main.querySelectorAll<HTMLButtonElement>('[data-filter-group="type"]')
      ).map((btn) => btn.dataset.filterValue);
      expect(typeValues).toEqual(['all', 'image', 'video']);
      expect(main.querySelectorAll('[data-filter-group="tag"]')).toHaveLength(0);

      const links = Array.from(within(main).getAllByRole('link')).map((a) =>
        a.getAttribute('href')
      );
      expect(links).toContain('/historia/2017');
      expect(links).toContain('/historia/2019');
      expect(links).toContain('/sobre');

      expect(main.querySelector('#edition-gallery-heading')?.textContent?.trim()).toBe(
        'Registros históricos da edição 2018'
      );
      expect(document.querySelectorAll('video')).toHaveLength(0);
      expect(html.toLowerCase()).not.toContain('<video');
      expect(html).not.toContain('bg-lambe');
    } finally {
      await cleanup();
    }
  });

  it('SPEC 08, SPEC 10 & SPEC 12 — T5: renderiza /acervo/2020 com narrativa de capítulo, filtros inteligentes (tema em vez de tipo), nota expansível, link Próxima Edição no rodapé, 19 fotos reais e zero bg-lambe', async () => {
    const paths = await getStaticPaths();
    const path2020 = paths.find((entry) => String(entry.params.year) === '2020');
    expect(path2020).toBeDefined();

    const { getByRole, html, cleanup } = await renderAstro(YearPage, {
      params: path2020!.params,
      props: path2020!.props,
      request: new Request('https://encontroculturalob.com.br/acervo/2020'),
    });

    try {
      const main = getByRole('main');
      const items = Array.from(main.querySelectorAll<HTMLElement>('[data-archive-item]'));
      expect(items).toHaveLength(19);
      expect(html).not.toContain('bg-lambe');
      expect(html).not.toContain('from-asfalto/95');

      // SPEC 12 (R4): 2020 tem 0 vídeos -> oculta filtro de tipo e exibe filtro por tema/modalidade
      expect(main.querySelectorAll('[data-filter-group="type"]')).toHaveLength(0);
      const tagValues = Array.from(
        main.querySelectorAll<HTMLButtonElement>('[data-filter-group="tag"]')
      ).map((btn) => btn.dataset.filterValue);
      expect(tagValues).toContain('breaking');
      expect(tagValues).toContain('free-step');
      expect(main.querySelector('#edition-gallery-heading')).not.toBeNull();

      // SPEC 10 (R5): exibe chapterLabel, storyParagraphs e nota editorial de narrativa expansível
      expect(main.textContent).toContain('Capítulo 04 • União das Crews');
      const storyNote = main.querySelector('[data-story-status="rascunho_base"]');
      expect(storyNote).not.toBeNull();
      expect(storyNote?.textContent).toMatch(/História em construção/i);

      // SPEC 10 (R5): rodapé do ano mais recente (2020) conecta para Próxima Edição
      const bottomNav = within(main).getByRole('navigation', {
        name: /Navega[cç][aã]o entre edi[cç][oõ]es/i,
      });
      const upcomingLink = within(bottomNav).getByRole('link', {
        name: /Pr[oó]xima Edi[cç][aã]o/i,
      });
      expect(upcomingLink.getAttribute('href')).toBe(
        '/historia/proxima-edicao'
      );
      expect(bottomNav.textContent).not.toContain('Edição mais recente do acervo');
    } finally {
      await cleanup();
    }
  });

  it('SPEC 10 — T5 (E2): oculta nota editorial quando storyStatus é historia_completa e renderiza todos os parágrafos expandidos', async () => {
    const paths = await getStaticPaths();
    const path2017 = paths.find((entry) => String(entry.params.year) === '2017');
    expect(path2017).toBeDefined();

    const expandedProps = {
      ...path2017!.props,
      edition: {
        ...path2017!.props.edition,
        chapterLabel: 'Capítulo 01 • A Semente no Sertão',
        storyStatus: 'historia_completa' as const,
        storyParagraphs: [
          'Primeiro parágrafo definitivo da memória de 2017 em Ouro Branco - AL.',
          'Segundo parágrafo definitivo registrando os bastidores coletivos da quadra.',
        ],
      },
    };

    const { getByRole, cleanup } = await renderAstro(YearPage, {
      params: path2017!.params,
      props: expandedProps,
      request: new Request('https://encontroculturalob.com.br/acervo/2017'),
    });

    try {
      const main = getByRole('main');
      expect(main.textContent).toContain('Capítulo 01 • A Semente no Sertão');
      expect(main.textContent).toContain(
        'Primeiro parágrafo definitivo da memória de 2017 em Ouro Branco - AL.'
      );
      expect(main.textContent).toContain(
        'Segundo parágrafo definitivo registrando os bastidores coletivos da quadra.'
      );
      expect(main.querySelector('[data-story-status="rascunho_base"]')).toBeNull();
    } finally {
      await cleanup();
    }
  });
});
