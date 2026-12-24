import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import { hasForbiddenContent } from '@/lib/media-catalog';
import BatalhasPage from '../batalhas.astro';

const batalhasPagePath = path.resolve(__dirname, '../batalhas.astro');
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

describe('SPEC 07 & SPEC 08 — /batalhas 100% Dark Street, Código da Roda e Redirect 301 de /artistas', () => {
  it('renderiza exatamente 1 <h1>, as 5 modalidades com seus respectivos ids e fotos HD, bloco Código da Roda em Dark Street (ZERO bg-lambe) e CTA para /acervo?tipo=video', async () => {
    const { getAllByRole, getByRole, document, html, cleanup } =
      await renderAstro(BatalhasPage);

    try {
      // BaseLayout ativo (pt-BR + título SEO único + main landmark)
      expect(document.documentElement.lang).toBe('pt-BR');
      expect(document.title).toMatch(/Batalhas|Modalidades/i);
      const main = getByRole('main');
      expect(main.id).toBe('conteudo-principal');

      // I4: Exatamente um <h1>
      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent).toMatch(/Modalidades|Batalhas/i);

      // Navegação rápida mobile-first com âncoras para as 5 modalidades
      const quickNav = main.querySelector('nav');
      expect(quickNav).not.toBeNull();
      for (const slug of EXPECTED_MODALITY_SLUGS) {
        const anchorLink = quickNav?.querySelector(`a[href="#${slug}"]`);
        expect(anchorLink, `Âncora rápida ausente para #${slug}`).not.toBeNull();
        expect(anchorLink?.className).toContain('min-h-12');
      }

      // R1: As 5 modalidades detalhadas com seus respectivos ids, foto real HD, regras e critérios
      for (const slug of EXPECTED_MODALITY_SLUGS) {
        const card = main.querySelector(`#${slug}`);
        expect(card, `Bloco da modalidade #${slug} não encontrado`).not.toBeNull();
        const img = card?.querySelector('img');
        expect(img, `Imagem ausente em #${slug}`).not.toBeNull();
        expect(img?.getAttribute('loading')).toBe('lazy');
        expect(img?.getAttribute('decoding')).toBe('async');
        expect(img?.className).toContain('object-cover');
        expect(img?.className).toMatch(/\bobject-(center|top)\b/);
        expect(card?.textContent).toMatch(/Regras/i);
        expect(card?.textContent).toMatch(/Crit[eé]rios/i);
      }

      // SPEC 08 (R6c / I7): Código da Roda em 100% Dark Street — ZERO bg-lambe em toda a página
      const codeSection = main.querySelector('section#codigo-da-roda');
      expect(codeSection).not.toBeNull();
      expect(codeSection?.className).not.toContain('bg-lambe');
      expect(html).not.toContain('bg-lambe');
      expect(codeSection?.textContent).toMatch(/C[oó]digo da Roda/i);
      expect(codeSection?.textContent).toMatch(/cypher/i);
      expect(codeSection?.textContent).toMatch(/crian[cç]as|fam[ií]lias|iniciantes/i);
      expect(codeSection?.textContent).toMatch(/DJ|MC/i);
      expect(codeSection?.textContent).toMatch(/comunidade/i);

      // R1 & E1: CTA direto para assistir às batalhas reais em /acervo?tipo=video
      const videoArchiveLinks = within(main)
        .getAllByRole('link')
        .filter((link) => link.getAttribute('href') === '/acervo?tipo=video');
      expect(videoArchiveLinks.length).toBeGreaterThanOrEqual(1);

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

  it('T2: valida remoção definitiva de src/pages/artistas.astro e presença de /artistas /batalhas 301 em public/_redirects (R2, E3)', () => {
    expect(fs.existsSync(legacyArtistasPath)).toBe(false);
    expect(fs.existsSync(legacyArtistasSpecPath)).toBe(false);
    expect(fs.existsSync(publicRedirectsPath)).toBe(true);

    const redirectsContent = fs.readFileSync(publicRedirectsPath, 'utf-8');
    expect(redirectsContent).toMatch(/^\/artistas\s+\/batalhas\s+301\s*$/m);
  });

  it('garante zero cores hex hardcoded e zero style inline no fonte de batalhas.astro', () => {
    const source = fs.readFileSync(batalhasPagePath, 'utf-8');
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\bstyle\s*=/i);
  });
});
