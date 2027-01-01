import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  SUPPORTERS_PIX,
  normalizeSupporterItem,
} from '@/data/sponsors';

const repoRoot = path.resolve(__dirname, '../../../..');
const rootReadmePath = path.join(repoRoot, 'README.md');

describe('SPEC 30 — T1 & T3: SUPPORTERS_PIX simplificado (link ou nome) e README.md objetivo', () => {
  it('normaliza URL do Instagram extraindo o @ automático e preserva link clicável', () => {
    expect(normalizeSupporterItem('https://www.instagram.com/mestrevh/')).toEqual({
      id: 'mestrevh',
      handle: '@mestrevh',
      href: 'https://www.instagram.com/mestrevh/',
    });

    expect(
      normalizeSupporterItem('https://instagram.com/bboy_ciel?igsh=xyz123')
    ).toEqual({
      id: 'bboy-ciel',
      handle: '@bboy_ciel',
      href: 'https://instagram.com/bboy_ciel?igsh=xyz123',
    });
  });

  it('mantém texto simples sem link quando a entrada não for URL', () => {
    expect(normalizeSupporterItem('Maria Silva')).toEqual({
      id: 'maria-silva',
      handle: 'Maria Silva',
    });

    expect(normalizeSupporterItem('@joao_break')).toEqual({
      id: 'joao-break',
      handle: '@joao_break',
    });
  });

  it('mantém compatibilidade com objeto SupporterItem e valida SUPPORTERS_PIX oficial', () => {
    expect(
      normalizeSupporterItem({
        id: 'custom',
        handle: '@custom',
        href: 'https://www.instagram.com/custom/',
      })
    ).toEqual({
      id: 'custom',
      handle: '@custom',
      href: 'https://www.instagram.com/custom/',
    });

    const normalized = SUPPORTERS_PIX.map(normalizeSupporterItem);
    expect(normalized.length).toBeGreaterThanOrEqual(1);
    expect(normalized.some((item) => item.handle === '@mestrevh')).toBe(true);
    for (const item of normalized) {
      expect(item.id.length).toBeGreaterThan(0);
      expect(item.handle.length).toBeGreaterThan(0);
    }
  });

  it('valida README.md raiz objetivo, sem emotes, com o desafio e modelos/métricas reais', () => {
    const readme = fs.readFileSync(rootReadmePath, 'utf-8');
    expect(readme).toContain(
      'Desafio: o desenvolvedor não mexer em nenhuma linha de código, apenas com prompts.'
    );
    expect(readme).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(readme).toContain('Gemini 3.1 Pro');
    expect(readme).toContain('Gemini Hydrogen');
    expect(readme).toContain('Antigravity CLI');
    expect(readme).toMatch(/M[ée]tricas/i);
  });
});
