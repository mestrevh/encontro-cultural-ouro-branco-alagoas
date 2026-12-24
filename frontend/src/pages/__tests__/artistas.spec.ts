import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test, describe } from 'vitest';
import Artistas from '../artistas.astro';

describe('Página de Destaques do Acervo & Modalidades', () => {
  test('renderiza modalidades reais e nomes históricos verificados no acervo', async () => {
    const container = await AstroContainer.create();
    const result = await container.renderToString(Artistas);

    expect(result).toContain('Destaques do Acervo');
    expect(result).toContain('Breaking 1vs1');
    expect(result).toContain('Batalha Kids');
    expect(result).toContain('@mestrevh');
    expect(result).toContain('Destaque do Acervo');
    expect(result).toContain('<img');
    expect(result).toContain('<article');
    expect(result).toMatch(/text-xl.*md:text-2xl/);
  });
});
