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

      // Filtros internos (Tudo / Fotos / Vídeos)
      const typeValues = Array.from(
        main.querySelectorAll<HTMLButtonElement>('[data-filter-group="type"]')
      ).map((btn) => btn.dataset.filterValue);
      expect(typeValues).toEqual(['all', 'image', 'video']);

      // Navegação entre edições (anterior 2018 e próxima 2020)
      const links = Array.from(within(main).getAllByRole('link')).map((a) =>
        a.getAttribute('href')
      );
      expect(links).toContain('/acervo/2018');
      expect(links).toContain('/acervo/2020');
      expect(links).toContain('/acervo');

      // Botão Compartilhar da edição com feedback acessível role="status"
      const shareButton = main.querySelector<HTMLButtonElement>('[data-share-trigger]');
      expect(shareButton).not.toBeNull();
      expect(shareButton?.textContent).toMatch(/Compartilhar/i);
      expect(main.querySelector('[data-share-status][role="status"]')).not.toBeNull();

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
      expect(canonical).toContain('/acervo/2019');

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

      // Próxima edição 2018 presente, sem link inválido para 2016
      const links = Array.from(within(main).getAllByRole('link')).map((a) =>
        a.getAttribute('href')
      );
      expect(links).toContain('/acervo/2018');
      expect(links).not.toContain('/acervo/2016');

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

  it('SPEC 08 & SPEC 10 — T5: renderiza /acervo/2020 com narrativa de capítulo, nota expansível, link Próxima Edição no rodapé, 19 fotos reais e zero bg-lambe', async () => {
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
        '/acervo#capitulo-proxima-edicao'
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
