import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const frontendRoot = path.resolve(__dirname, '../../..');
const globalCssPath = path.join(frontendRoot, 'src', 'styles', 'global.css');
const uiComponentsDir = path.join(frontendRoot, 'src', 'components', 'ui');

const EXPECTED_HSL_TOKENS: Record<string, string> = {
  '--color-asfalto': 'hsl(40 11% 5%)',
  '--color-pedra': 'hsl(36 11% 9%)',
  '--color-grafite': 'hsl(36 13% 15%)',
  '--color-algodao': 'hsl(42 41% 94%)',
  '--color-poeira': 'hsl(38 16% 69%)',
  '--color-ouro': 'hsl(42 91% 57%)',
  '--color-terracota': 'hsl(16 86% 58%)',
  '--color-mandacaru': 'hsl(83 78% 55%)',
  '--color-lambe': 'hsl(38 42% 91%)',
  '--color-tinta': 'hsl(40 10% 6%)',
  '--color-barro-escuro': 'hsl(14 80% 40%)',
};

const REQUIRED_FONTSOURCE_IMPORTS = [
  '@fontsource/big-shoulders-display/latin-800',
  '@fontsource/big-shoulders-display/latin-900',
  '@fontsource/plus-jakarta-sans/latin-400.css',
  '@fontsource/plus-jakarta-sans/latin-500.css',
  '@fontsource/plus-jakarta-sans/latin-700.css',
  '@fontsource/jetbrains-mono/latin-500.css',
  '@fontsource/jetbrains-mono/latin-700.css',
];

describe('SPEC 02 — T1: Design Tokens "Sertão Encontra a Rua", Fontes & Reduced Motion', () => {
  const css = fs.readFileSync(globalCssPath, 'utf-8');

  it('declara exatamente os 11 tokens de cor HSL oficiais no bloco @theme (R1)', () => {
    expect(css).toContain('@import "tailwindcss";');
    const themeMatch = css.match(/@theme\s*\{([\s\S]*?)\}/);
    expect(themeMatch).not.toBeNull();
    const themeBlock = themeMatch?.[1] ?? '';

    for (const [token, value] of Object.entries(EXPECTED_HSL_TOKENS)) {
      const pattern = new RegExp(
        `${token}\\s*:\\s*${value.replace(/[()]/g, '\\$&')}\\s*;`
      );
      expect(themeBlock, `Token ausente ou divergente: ${token}`).toMatch(
        pattern
      );
    }
  });

  it('remove integralmente a paleta azul SaaS legada (#3b82f6, #2563eb, #0f172a) e fontes antigas (I2)', () => {
    expect(css.toLowerCase()).not.toContain('#3b82f6');
    expect(css.toLowerCase()).not.toContain('#2563eb');
    expect(css.toLowerCase()).not.toContain('#0f172a');
    expect(css).not.toContain('Inter');
    expect(css).not.toContain('Outfit');
  });

  it('carrega as 3 famílias tipográficas self-hosted exclusivamente via subsets latin-*.css sem barris multi-script nem CDN externa (SPEC 02 R2, SPEC 12 R1/I2)', () => {
    for (const fontImport of REQUIRED_FONTSOURCE_IMPORTS) {
      expect(css, `Import de fonte ausente: ${fontImport}`).toContain(
        fontImport
      );
    }

    const fontsourceImportLines =
      css.match(/@import\s+["']@fontsource\/[^"']+["']\s*;/g) ?? [];
    expect(fontsourceImportLines).toHaveLength(REQUIRED_FONTSOURCE_IMPORTS.length);
    for (const importLine of fontsourceImportLines) {
      expect(importLine, `Import @fontsource não-latin detectado: ${importLine}`).toMatch(
        /\/latin-\d+(?:\.css)?["']\s*;$/
      );
    }

    expect(css).not.toMatch(/cyrillic|greek|vietnamese|latin-ext/i);
    expect(css).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com/i);

    const themeBlock = css.match(/@theme\s*\{([\s\S]*?)\}/)?.[1] ?? '';
    expect(themeBlock).toMatch(
      /--font-display\s*:[^;]*["']Big Shoulders Display["']/
    );
    expect(themeBlock).toMatch(
      /--font-sans\s*:[^;]*["']Plus Jakarta Sans["']/
    );
    expect(themeBlock).toMatch(/--font-mono\s*:[^;]*["']JetBrains Mono["']/);
  });

  it('define scroll-padding-top e scroll-padding-bottom mobile (5rem) com reset desktop em @layer base (SPEC 12 R4)', () => {
    expect(css).toMatch(/scroll-padding-top\s*:\s*5rem\s*;/);
    expect(css).toMatch(/scroll-padding-bottom\s*:\s*5rem\s*;/);
    expect(css).toMatch(
      /@media\s*\(\s*min-width\s*:\s*768px\s*\)\s*\{[\s\S]*html\s*\{[\s\S]*scroll-padding-bottom\s*:\s*0\s*;/
    );
  });

  it('define utilitário .bg-grain com SVG inline leve, opacity <= 0.05 e pointer-events: none (R6)', () => {
    const grainMatch = css.match(/\.bg-grain\s*\{([\s\S]*?)\}/);
    expect(grainMatch).not.toBeNull();
    const grainBody = grainMatch?.[1] ?? '';

    expect(grainBody).toContain('data:image/svg+xml');
    expect(grainBody).toMatch(/pointer-events\s*:\s*none\s*;/);

    const opacityMatch = grainBody.match(/opacity\s*:\s*([0-9.]+)\s*;/);
    expect(opacityMatch).not.toBeNull();
    const opacityValue = Number(opacityMatch?.[1]);
    expect(opacityValue).toBeGreaterThan(0);
    expect(opacityValue).toBeLessThanOrEqual(0.05);
  });

  it('respeita @media (prefers-reduced-motion: reduce), mantendo opacity: 1 e pausando o marquee (R3, I4)', () => {
    const reducedMotionIndex = css.indexOf(
      '@media (prefers-reduced-motion: reduce)'
    );
    expect(reducedMotionIndex).toBeGreaterThan(-1);

    const reducedMotionSection = css.slice(reducedMotionIndex);
    expect(reducedMotionSection).toMatch(/opacity\s*:\s*1\b/);
    expect(reducedMotionSection).toMatch(
      /animation-play-state\s*:\s*paused|animation\s*:\s*none/
    );
    expect(css).toContain('@keyframes ecob-ribbon-sweep');
    expect(css).toContain('--animate-ribbon-sweep');
    expect(reducedMotionSection).toContain('.ecob-ribbon-track');
  });

  it('garante zero cores hex hardcoded e zero atributos style inline nos componentes UI .astro (I1, I2)', () => {
    const uiFiles = fs
      .readdirSync(uiComponentsDir)
      .filter((file) => file.endsWith('.astro'));

    expect(uiFiles.length).toBeGreaterThanOrEqual(4);

    for (const file of uiFiles) {
      const content = fs.readFileSync(
        path.join(uiComponentsDir, file),
        'utf-8'
      );
      expect(content, `Cor hex hardcoded em ${file}`).not.toMatch(
        /#[0-9a-fA-F]{3,8}\b/
      );
      expect(content, `Atributo style inline em ${file}`).not.toMatch(
        /\bstyle\s*=/i
      );
    }
  });
});
