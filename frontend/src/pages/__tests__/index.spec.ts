import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test, describe } from 'vitest';
import Index from '../index.astro';

describe('Landing Page (Hero com Dados Reais)', () => {
  test('renders Hero Section and Real Call to Actions', async () => {
    const container = await AstroContainer.create();
    const result = await container.renderToString(Index);

    expect(result).toContain('Encontro Cultural');
    expect(result).toContain('Ouro Branco');
    expect(result).toContain('Acervo Vivo 2017–2020');
    expect(result).toContain('Explorar Arquivo Vivo');
    expect(result).toContain('Ver Programação');
    expect(result).not.toContain('Garantir Ingresso');

    expect(result).toMatch(/text-4xl.*md:text-6xl/);
    expect(result).toContain('gap-6');
  });
});
