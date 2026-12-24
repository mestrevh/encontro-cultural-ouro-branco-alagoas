import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import SeoHead from '../SeoHead.astro';

const seoHeadSourcePath = path.resolve(__dirname, '../SeoHead.astro');

describe('SPEC 03 — T2: SeoHead (R2, E4, I4)', () => {
  it('emite title, description, canonical absoluta, OpenGraph, Twitter Card e JSON-LD válido com Ouro Branco/AL/BR (R2, E4, I4)', async () => {
    const { container, cleanup } = await renderAstro(SeoHead, {
      props: {
        title: 'Arquivo Vivo | ECOB Ouro Branco - AL',
        description:
          'Fotos e vídeos reais das edições de Breaking, Free Step e Cultura Hip Hop em Ouro Branco - AL.',
        canonicalPath: '/acervo/2019',
        ogImage: '/media/2019/ig_ByfY-owB9oY.jpg',
      },
      request: new Request('https://encontroculturalob.com.br/acervo/2019'),
    });

    try {
      const titleEl = container.querySelector('title');
      expect(titleEl?.textContent).toBe('Arquivo Vivo | ECOB Ouro Branco - AL');

      const descEl = container.querySelector('meta[name="description"]');
      expect(descEl?.getAttribute('content')).toContain('Ouro Branco - AL');

      const canonicalEl = container.querySelector('link[rel="canonical"]');
      expect(canonicalEl?.getAttribute('href')).toBe(
        'https://encontroculturalob.com.br/acervo/2019'
      );

      // OpenGraph obrigatório
      expect(
        container.querySelector('meta[property="og:title"]')?.getAttribute('content')
      ).toBe('Arquivo Vivo | ECOB Ouro Branco - AL');
      expect(
        container
          .querySelector('meta[property="og:description"]')
          ?.getAttribute('content')
      ).toContain('Breaking, Free Step');
      expect(
        container.querySelector('meta[property="og:type"]')?.getAttribute('content')
      ).toBe('website');
      expect(
        container.querySelector('meta[property="og:url"]')?.getAttribute('content')
      ).toBe('https://encontroculturalob.com.br/acervo/2019');
      expect(
        container.querySelector('meta[property="og:image"]')?.getAttribute('content')
      ).toBe('https://encontroculturalob.com.br/media/2019/ig_ByfY-owB9oY.jpg');
      expect(
        container.querySelector('meta[property="og:locale"]')?.getAttribute('content')
      ).toBe('pt_BR');

      // Twitter Card obrigatório
      expect(
        container.querySelector('meta[name="twitter:card"]')?.getAttribute('content')
      ).toBe('summary_large_image');
      expect(
        container.querySelector('meta[name="twitter:title"]')?.getAttribute('content')
      ).toBe('Arquivo Vivo | ECOB Ouro Branco - AL');
      expect(
        container
          .querySelector('meta[name="twitter:description"]')
          ?.getAttribute('content')
      ).toContain('Ouro Branco - AL');
      expect(
        container.querySelector('meta[name="twitter:image"]')?.getAttribute('content')
      ).toBe('https://encontroculturalob.com.br/media/2019/ig_ByfY-owB9oY.jpg');

      // Sem noindex quando não solicitado
      expect(container.querySelector('meta[name="robots"]')).toBeNull();

      // JSON-LD válido e sem datas fictícias
      const jsonLdScript = container.querySelector(
        'script[type="application/ld+json"]'
      );
      expect(jsonLdScript).not.toBeNull();

      const parsed = JSON.parse(jsonLdScript?.textContent ?? '{}');
      expect(parsed['@context']).toBe('https://schema.org');
      expect(parsed['@type']).toBe('Organization');
      expect(parsed.url).toMatch(/^https:\/\/encontroculturalob\.com\.br\/?$/);
      expect(parsed.location?.address?.addressLocality).toBe('Ouro Branco');
      expect(parsed.location?.address?.addressRegion).toBe('AL');
      expect(parsed.location?.address?.addressCountry).toBe('BR');
      expect(parsed.areaServed?.name).toBe('Sertão de Alagoas');

      // Verdade cultural: não pode inventar startDate/endDate quando não anunciados
      expect(parsed.startDate).toBeUndefined();
      expect(parsed.endDate).toBeUndefined();
    } finally {
      await cleanup();
    }
  });

  it('emite Schema.org limpo para WebPage/CollectionPage/AboutPage (contentLocation + publisher.location, sem vazar areaServed nem location no nó WebPage) e noindex quando solicitado (SPEC 12 R2)', async () => {
    const { container, cleanup } = await renderAstro(SeoHead, {
      props: {
        title: 'Página não encontrada | ECOB',
        noindex: true,
        jsonLd: {
          '@type': 'WebPage',
          name: 'Página não encontrada',
        },
      },
      request: new Request('https://encontroculturalob.com.br/404'),
    });

    try {
      const robots = container.querySelector('meta[name="robots"]');
      expect(robots?.getAttribute('content')).toContain('noindex');

      const canonical = container.querySelector('link[rel="canonical"]');
      expect(canonical?.getAttribute('href')).toBe(
        'https://encontroculturalob.com.br/404'
      );

      const ogImage = container
        .querySelector('meta[property="og:image"]')
        ?.getAttribute('content');
      expect(ogImage).toMatch(/^https:\/\/encontroculturalob\.com\.br\//);

      const jsonLdScript = container.querySelector(
        'script[type="application/ld+json"]'
      );
      const parsed = JSON.parse(jsonLdScript?.textContent ?? '{}');
      expect(parsed['@context']).toBe('https://schema.org');
      expect(parsed['@type']).toBe('WebPage');
      expect(parsed.url).toBe('https://encontroculturalob.com.br/404');
      expect(parsed.contentLocation?.address?.addressLocality).toBe('Ouro Branco');
      expect(parsed.contentLocation?.address?.addressRegion).toBe('AL');
      expect(parsed.contentLocation?.address?.addressCountry).toBe('BR');
      expect(parsed.publisher?.['@type']).toBe('Organization');
      expect(parsed.publisher?.location?.address?.addressLocality).toBe('Ouro Branco');
      expect(parsed.publisher?.areaServed?.name).toBe('Sertão de Alagoas');

      // SPEC 12 R2: NÃO pode vazar areaServed nem location diretamente no nó WebPage
      expect(parsed.areaServed).toBeUndefined();
      expect(parsed.location).toBeUndefined();

      const source = fs.readFileSync(seoHeadSourcePath, 'utf-8');
      expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    } finally {
      await cleanup();
    }
  });

  it('preserva location e organizer quando jsonLd declara @type Event (SPEC 12 R2)', async () => {
    const { container, cleanup } = await renderAstro(SeoHead, {
      props: {
        title: 'Programação | ECOB',
        canonicalPath: '/programacao',
        jsonLd: {
          '@type': 'Event',
          name: '5º Encontro Cultural de Ouro Branco',
          startDate: '2027-01-17',
          isAccessibleForFree: true,
        },
      },
      request: new Request('https://encontroculturalob.com.br/programacao'),
    });

    try {
      const jsonLdScript = container.querySelector(
        'script[type="application/ld+json"]'
      );
      const parsed = JSON.parse(jsonLdScript?.textContent ?? '{}');
      expect(parsed['@context']).toBe('https://schema.org');
      expect(parsed['@type']).toBe('Event');
      expect(parsed.startDate).toBe('2027-01-17');
      expect(parsed.isAccessibleForFree).toBe(true);
      expect(parsed.location?.address?.addressLocality).toBe('Ouro Branco');
      expect(parsed.organizer?.['@type']).toBe('Organization');
      expect(parsed.areaServed).toBeUndefined();
    } finally {
      await cleanup();
    }
  });
});
