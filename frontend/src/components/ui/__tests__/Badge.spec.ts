import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import Badge from '../Badge.astro';

describe('SPEC 02 — T3: Badge Editorial & Indicador Pulsante Acessível', () => {
  it('renderiza conteúdo do slot com tipografia mono e zero CSS inline (R8, I1)', async () => {
    const { getByText, container, cleanup } = await renderAstro(Badge, {
      slots: { default: 'Acervo Vivo 2017–2020' },
    });

    try {
      const badge = getByText('Acervo Vivo 2017–2020');
      const classes = badge.getAttribute('class') ?? '';
      expect(classes).toContain('font-mono');
      expect(container.querySelectorAll('[style]').length).toBe(0);
    } finally {
      await cleanup();
    }
  });

  it('suporta todos os tons oficiais (ouro, terracota, mandacaru, neutro, lambe) usando tokens semânticos (I2, I3)', async () => {
    const cases = [
      { tone: 'ouro' as const, expected: 'text-ouro' },
      { tone: 'terracota' as const, expected: 'text-terracota' },
      { tone: 'mandacaru' as const, expected: 'text-mandacaru' },
      { tone: 'neutro' as const, expected: 'text-poeira' },
      { tone: 'lambe' as const, expected: 'bg-lambe' },
    ];

    for (const { tone, expected } of cases) {
      const { getByText, cleanup } = await renderAstro(Badge, {
        props: { tone },
        slots: { default: `Selo ${tone}` },
      });

      try {
        const badge = getByText(`Selo ${tone}`);
        const classes = badge.getAttribute('class') ?? '';
        expect(classes).toContain(expected);
      } finally {
        await cleanup();
      }
    }
  });

  it('marca o ponto pulsante como decorativo (aria-hidden="true") com respeito a prefers-reduced-motion quando tone="mandacaru" ou pulse={true} (R8)', async () => {
    const scenarios = [
      { props: { tone: 'mandacaru' as const }, label: 'Inscrições Abertas' },
      {
        props: { tone: 'ouro' as const, pulse: true },
        label: 'Próxima Edição',
      },
    ];

    for (const { props, label } of scenarios) {
      const { getByText, cleanup } = await renderAstro(Badge, {
        props,
        slots: { default: label },
      });

      try {
        const badge = getByText(label);
        const pulseWrapper = badge.querySelector('[aria-hidden="true"]');
        expect(pulseWrapper).not.toBeNull();
        expect(pulseWrapper?.innerHTML).toContain('motion-reduce:animate-none');
      } finally {
        await cleanup();
      }
    }
  });

  it('não renderiza ponto pulsante quando pulse não está ativo em tons neutros/ouro ou quando pulse={false}', async () => {
    const defaultOuro = await renderAstro(Badge, {
      props: { tone: 'ouro' },
      slots: { default: 'Ouro Branco - AL' },
    });

    try {
      const badge = defaultOuro.getByText('Ouro Branco - AL');
      expect(badge.querySelector('[aria-hidden="true"]')).toBeNull();
    } finally {
      await defaultOuro.cleanup();
    }

    const staticMandacaru = await renderAstro(Badge, {
      props: { tone: 'mandacaru', pulse: false },
      slots: { default: 'Confirmado' },
    });

    try {
      const badge = staticMandacaru.getByText('Confirmado');
      expect(badge.querySelector('[aria-hidden="true"]')).toBeNull();
    } finally {
      await staticMandacaru.cleanup();
    }
  });
});
