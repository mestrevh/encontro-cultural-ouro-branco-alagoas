import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import { hasForbiddenContent } from '@/lib/media-catalog';
import ModalidadesPage from '../modalidades.astro';
import PracticalInfoSection from '@/sections/PracticalInfoSection.astro';
import SobrePage from '../sobre.astro';

const modalidadesPagePath = path.resolve(__dirname, '../modalidades.astro');
const legacyBatalhasPath = path.resolve(__dirname, '../batalhas.astro');
const legacyBatalhasSpecPath = path.resolve(__dirname, './batalhas.spec.ts');
const legacyArtistasPath = path.resolve(__dirname, '../artistas.astro');
const legacyArtistasSpecPath = path.resolve(__dirname, './artistas.spec.ts');
const publicRedirectsPath = path.resolve(__dirname, '../../../public/_redirects');

const EXPECTED_MODALITY_SLUGS = [
  'breaking-1vs1',
  'breaking-2vs2',
  'batalha-kids',
  'free-step',
  'cyphers',
] as const;

describe('SPEC 07, SPEC 08 & SPEC 11 — /modalidades 100% Dark Street, Código da Roda e Redirects 301', () => {
  it('renderiza /modalidades com exatamente 1 <h1> "Modalidades do ECOB", canonical /modalidades, 5 modalidades reais (preservando "Batalha Kids"), Código da Roda em Dark Street e CTA "Assistir vídeos das batalhas" (R3, R5, E4, I4, I5)', async () => {
    const { getAllByRole, getByRole, document, html, cleanup } =
      await renderAstro(ModalidadesPage, {
        request: new Request('https://encontroculturalob.com.br/modalidades'),
      });

    try {
      // BaseLayout ativo (pt-BR + título SEO canônico + canonicalPath + main landmark)
      expect(document.documentElement.lang).toBe('pt-BR');
      expect(document.title).toMatch(
        /^Modalidades \| ECOB — Encontro Cultural de Ouro Branco/i
      );
      const canonicalLink = document.querySelector('link[rel="canonical"]');
      expect(canonicalLink?.getAttribute('href')).toMatch(/\/modalidades$/);

      const main = getByRole('main');
      expect(main.id).toBe('conteudo-principal');

      // I4 & R3: Exatamente um <h1> com ID semântico modalidades-hero-heading
      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].id).toBe('modalidades-hero-heading');
      expect(h1s[0].textContent?.replace(/\s+/g, ' ').trim()).toBe(
        'Modalidades do ECOB'
      );

      // Navegação rápida mobile-first com âncoras para as 5 modalidades e Código da Roda (alvos >= 48px)
      const quickNav = main.querySelector('nav');
      expect(quickNav).not.toBeNull();
      for (const slug of EXPECTED_MODALITY_SLUGS) {
        const anchorLink = quickNav?.querySelector(`a[href="#${slug}"]`);
        expect(anchorLink, `Âncora rápida ausente para #${slug}`).not.toBeNull();
        expect(anchorLink?.className).toContain('min-h-12');
      }
      const codeAnchor = quickNav?.querySelector('a[href="#codigo-da-roda"]');
      expect(codeAnchor).not.toBeNull();
      expect(codeAnchor?.className).toContain('min-h-12');

      // R3, R5 & I4 + SPEC 12 (R1, R4): 5 modalidades com LCP eager/high na 1ª, lazy nas demais, e links filtrados com #galeria-completa
      const expectedArchiveTags: Record<string, string> = {
        'breaking-1vs1': '1vs1',
        'breaking-2vs2': '2vs2',
        'batalha-kids': 'kids',
        'free-step': 'free-step',
        cyphers: 'cypher',
      };

      EXPECTED_MODALITY_SLUGS.forEach((slug, index) => {
        const card = main.querySelector(`#${slug}`);
        expect(card, `Bloco da modalidade #${slug} não encontrado`).not.toBeNull();
        const img = card?.querySelector('img');
        expect(img, `Imagem ausente em #${slug}`).not.toBeNull();
        if (index === 0) {
          expect(img?.getAttribute('loading')).toBe('eager');
          expect(img?.getAttribute('fetchpriority')).toBe('high');
        } else {
          expect(img?.getAttribute('loading')).toBe('lazy');
          expect(img?.getAttribute('fetchpriority')).toBeNull();
        }
        expect(img?.getAttribute('decoding')).toBe('async');
        expect(img?.className).toContain('object-cover');
        expect(img?.className).toMatch(/\bobject-(center|top)\b/);
        expect(card?.textContent).toMatch(/Regras/i);
        expect(card?.textContent).toMatch(/Crit[eé]rios/i);

        const archiveLink = card?.querySelector<HTMLAnchorElement>(
          'a[href^="/acervo"]'
        );
        expect(archiveLink?.getAttribute('href')).toBe(
          `/acervo?tema=${expectedArchiveTags[slug]}#galeria-completa`
        );
      });

      const kidsBlock = main.querySelector('#batalha-kids');
      expect(kidsBlock?.textContent).toContain('Batalha Kids');

      // SPEC 08 (R6c / I7) & SPEC 11 (I5): Código da Roda em 100% Dark Street — ZERO bg-lambe em toda a página
      const codeSection = main.querySelector('section#codigo-da-roda');
      expect(codeSection).not.toBeNull();
      expect(codeSection?.className).not.toContain('bg-lambe');
      expect(html).not.toContain('bg-lambe');
      expect(codeSection?.textContent).toMatch(/C[oó]digo da Roda/i);
      expect(codeSection?.textContent).toMatch(/cypher/i);
      expect(codeSection?.textContent).toMatch(/crian[cç]as|fam[ií]lias|iniciantes/i);
      expect(codeSection?.textContent).toMatch(/DJ|MC/i);
      expect(codeSection?.textContent).toMatch(/comunidade/i);

      // R3 & R5: ID semântico modalidades-cta-heading e preservação do CTA "Assistir vídeos das batalhas"
      const ctaHeading = main.querySelector('#modalidades-cta-heading');
      expect(ctaHeading).not.toBeNull();

      const videoArchiveLink = within(main).getByRole('link', {
        name: /assistir v[ií]deos das batalhas/i,
      });
      expect(videoArchiveLink.getAttribute('href')).toBe(
        '/acervo?tipo=video#galeria-completa'
      );

      // I2: Zero links internos apontando para /batalhas
      const allLinks = Array.from(document.querySelectorAll('a'));
      for (const link of allLinks) {
        expect(link.getAttribute('href') ?? '').not.toMatch(
          /^\/batalhas(?:#|\/|$)/
        );
      }

      // I1 & Mobile-first: zero venda de ingressos, zero button dentro de a, zero style inline, zero conteúdo proibido
      expect(html).not.toMatch(/Comprar Ingressos|Garantir Ingresso/i);
      expect(document.querySelectorAll('a button')).toHaveLength(0);
      expect(document.querySelectorAll('[style]')).toHaveLength(0);
      expect(document.body.className).toContain('overflow-x-clip');
      expect(hasForbiddenContent(html)).toBe(false);
    } finally {
      await cleanup();
    }
  });

  it('T3: valida remoção definitiva de src/pages/batalhas.astro e src/pages/artistas.astro e presença de redirects diretos 301 em public/_redirects (R3, E3, I1, I3)', () => {
    expect(fs.existsSync(modalidadesPagePath)).toBe(true);
    expect(fs.existsSync(legacyBatalhasPath)).toBe(false);
    expect(fs.existsSync(legacyBatalhasSpecPath)).toBe(false);
    expect(fs.existsSync(legacyArtistasPath)).toBe(false);
    expect(fs.existsSync(legacyArtistasSpecPath)).toBe(false);
    expect(fs.existsSync(publicRedirectsPath)).toBe(true);

    const redirectsLines = fs
      .readFileSync(publicRedirectsPath, 'utf-8')
      .trim()
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    expect(redirectsLines).toEqual([
      '/artistas /modalidades 301',
      '/batalhas /modalidades 301',
    ]);
  });

  it('T2 (R4, I2): valida links internos consistentes para /modalidades em PracticalInfoSection e /sobre', async () => {
    const practical = await renderAstro(PracticalInfoSection);
    try {
      const codeLink = practical.getByRole('link', {
        name: /c[oó]digo da roda/i,
      });
      expect(codeLink.getAttribute('href')).toBe('/modalidades#codigo-da-roda');

      // SPEC 12 (R5): link externo target="_blank" avisa leitores de tela via sr-only
      const externalLinks = Array.from(
        practical.container.querySelectorAll<HTMLAnchorElement>(
          'a[target="_blank"]'
        )
      );
      expect(externalLinks.length).toBeGreaterThanOrEqual(1);
      for (const extLink of externalLinks) {
        const srHint = extLink.querySelector('.sr-only');
        expect(srHint?.textContent).toMatch(/abre em nova aba/i);
      }

      for (const link of Array.from(practical.container.querySelectorAll('a'))) {
        expect(link.getAttribute('href') ?? '').not.toMatch(
          /^\/batalhas(?:#|\/|$)/
        );
      }
    } finally {
      await practical.cleanup();
    }

    const sobre = await renderAstro(SobrePage);
    try {
      const main = sobre.getByRole('main');
      const modalitiesCta = within(main).getByRole('link', {
        name: /ver modalidades/i,
      });
      expect(modalitiesCta.getAttribute('href')).toBe('/modalidades');

      for (const link of Array.from(sobre.document.querySelectorAll('a'))) {
        expect(link.getAttribute('href') ?? '').not.toMatch(
          /^\/batalhas(?:#|\/|$)/
        );
      }
    } finally {
      await sobre.cleanup();
    }
  });

  it('garante zero cores hex hardcoded, zero style inline e zero href="/batalhas" no fonte de modalidades.astro (I2, I5)', () => {
    const source = fs.readFileSync(modalidadesPagePath, 'utf-8');
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\bstyle\s*=/i);
    expect(source).not.toMatch(/href=["'`]\/batalhas/i);
    expect(source).not.toContain('bg-lambe');
  });
});
