import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test, describe } from 'vitest';
import Programacao from '../programacao.astro';

describe('Página de Programação', () => {
  test('renderiza o status honesto e a grade de referência real do ECOB', async () => {
    const container = await AstroContainer.create();
    const result = await container.renderToString(Programacao);

    expect(result).toContain('Programação do Evento');
    expect(result).toContain('Próxima Edição em Preparação');
    expect(result).toContain('Batalha Kids');
    expect(result).toContain('14:00');
    expect(result).toContain('Ouro Branco — Sertão Alagoano');
    expect(result).toMatch(/flex-col.*md:flex-row/);
  });
});
