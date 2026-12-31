import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  EDITION_PALETTES,
  EDITION_PALETTE_LIST,
  HISTORICAL_EDITION_THEME_KEYS,
  PRINCIPAL_EDITION_THEME,
  editionPaletteSchema,
  getEditionPalette,
} from '@/data/edition-palettes';

const frontendRoot = path.resolve(__dirname, '../../..');
const globalCssPath = path.join(frontendRoot, 'src', 'styles', 'global.css');
const editionsDir = path.join(frontendRoot, 'src', 'content', 'editions');
const palettesSourcePath = path.join(
  frontendRoot,
  'src',
  'data',
  'edition-palettes.ts'
);

const TOKEN_CSS_VAR_MAP = {
  asfalto: '--color-asfalto',
  pedra: '--color-pedra',
  grafite: '--color-grafite',
  algodao: '--color-algodao',
  poeira: '--color-poeira',
  ouro: '--color-ouro',
  terracota: '--color-terracota',
  mandacaru: '--color-mandacaru',
  tinta: '--color-tinta',
  barroEscuro: '--color-barro-escuro',
} as const;

describe('SPEC 23 — Paletas de Cores Armazenadas por Edição Histórica', () => {
  it('mantém a 5ª Edição como paleta principal única e valida todas as 5 paletas com cores distintas', () => {
    expect(PRINCIPAL_EDITION_THEME).toBe('5a-edicao');
    expect(EDITION_PALETTE_LIST).toHaveLength(5);

    const principalOnes = EDITION_PALETTE_LIST.filter((p) => p.isPrincipal);
    expect(principalOnes).toHaveLength(1);
    expect(principalOnes[0].themeKey).toBe('5a-edicao');

    for (const palette of EDITION_PALETTE_LIST) {
      expect(() => editionPaletteSchema.parse(palette)).not.toThrow();
    }

    const accentColors = EDITION_PALETTE_LIST.map((p) => p.tokens.ouro);
    expect(new Set(accentColors).size).toBe(5);

    for (const yearKey of HISTORICAL_EDITION_THEME_KEYS) {
      const palette = getEditionPalette(yearKey);
      expect(palette.isPrincipal).toBe(false);
      expect(palette.tokens.ouro).not.toBe(
        EDITION_PALETTES['5a-edicao'].tokens.ouro
      );
    }
  });

  it('sincroniza @theme (5ª Edição) e blocos html[data-edition-theme="<ano>"] em global.css com EDITION_PALETTES', () => {
    const css = fs.readFileSync(globalCssPath, 'utf-8');

    const themeBlock = css.match(/@theme\s*\{([\s\S]*?)\}/)?.[1] ?? '';
    for (const [tokenKey, cssVar] of Object.entries(TOKEN_CSS_VAR_MAP)) {
      const expectedValue =
        EDITION_PALETTES['5a-edicao'].tokens[
          tokenKey as keyof typeof TOKEN_CSS_VAR_MAP
        ];
      const pattern = new RegExp(
        `${cssVar}\\s*:\\s*${expectedValue.replace(/[()]/g, '\\$&')}\\s*;`
      );
      expect(themeBlock, `Token principal divergente: ${cssVar}`).toMatch(
        pattern
      );
    }

    for (const yearKey of HISTORICAL_EDITION_THEME_KEYS) {
      const blockMatch = css.match(
        new RegExp(
          `html\\[data-edition-theme=["']${yearKey}["']\\]\\s*\\{([\\s\\S]*?)\\}`
        )
      );
      expect(
        blockMatch,
        `Bloco CSS ausente para data-edition-theme="${yearKey}"`
      ).not.toBeNull();
      const blockBody = blockMatch?.[1] ?? '';

      for (const [tokenKey, cssVar] of Object.entries(TOKEN_CSS_VAR_MAP)) {
        const expectedValue =
          EDITION_PALETTES[yearKey].tokens[
            tokenKey as keyof typeof TOKEN_CSS_VAR_MAP
          ];
        const pattern = new RegExp(
          `${cssVar}\\s*:\\s*${expectedValue.replace(/[()]/g, '\\$&')}\\s*;`
        );
        expect(
          blockBody,
          `Variável ${cssVar} em [data-edition-theme="${yearKey}"] divergente`
        ).toMatch(pattern);
      }
    }
  });

  it('armazena themeKey e paletteName em cada JSON de edição histórica (2017–2020)', () => {
    for (const yearKey of HISTORICAL_EDITION_THEME_KEYS) {
      const jsonPath = path.join(editionsDir, `${yearKey}.json`);
      const parsed = JSON.parse(fs.readFileSync(jsonPath, 'utf-8')) as {
        themeKey?: string;
        paletteName?: string;
      };
      expect(parsed.themeKey).toBe(yearKey);
      expect(parsed.paletteName).toBe(EDITION_PALETTES[yearKey].name);
    }
  });

  it('garante zero #hex e zero ECOB no arquivo edition-palettes.ts', () => {
    const source = fs.readFileSync(palettesSourcePath, 'utf-8');
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\bECOB\b/);
  });
});