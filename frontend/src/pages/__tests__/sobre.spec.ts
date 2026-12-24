import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test, describe } from 'vitest';
import Sobre from '../sobre.astro';

describe('Página Sobre', () => {
  test('renderiza história verdadeira do ECOB e as 4 edições documentadas (2017–2020)', async () => {
    const container = await AstroContainer.create();
    const result = await container.renderToString(Sobre);

    expect(result).toContain('Sobre o Evento');
    expect(result).toContain('Ouro Branco - Alagoas');
    expect(result).toContain('Breaking');
    expect(result).toContain('Free Step');
    expect(result).toContain('Acervo Vivo 2017–2020');
    expect(result).toMatch(/p-6.*md:p-12/);
    expect(result).toMatch(/text-base.*md:text-2xl|text-lg.*md:text-2xl/);
  });
});
