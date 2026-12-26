import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import SectionWrapper from '../SectionWrapper.astro';

describe('SPEC 02 — T4: SectionWrapper Superfícies 75/25, Bordas Zine & Grão', () => {
  it('renderiza <section> com id, conteúdo do slot preservado, superfície lambe (contraste >= 7:1) e zero CSS inline (R6, E3, I1)', async () => {
    const { container, getByText, cleanup } = await renderAstro(
      SectionWrapper,
      {
        props: { id: 'programacao', surface: 'lambe' },
        slots: { default: '<h2>Programação ECOB</h2>' },
      }
    );

    try {
      const section = container.querySelector('section#programacao');
      expect(section).not.toBeNull();
      const classes = section?.getAttribute('class') ?? '';
      expect(classes).toContain('bg-lambe');
      expect(classes).toContain('text-tinta');
      expect(classes).toContain('overflow-x-clip');
      expect(getByText('Programação ECOB')).toBeTruthy();
      expect(container.querySelectorAll('[style]').length).toBe(0);
    } finally {
      await cleanup();
    }
  });

  it('aplica corretamente as superfícies escuras quentes asfalto (padrão) e pedra com texto algodao (R6)', async () => {
    const cases = [
      { surface: undefined, expectedBg: 'bg-asfalto' },
      { surface: 'asfalto' as const, expectedBg: 'bg-asfalto' },
      { surface: 'pedra' as const, expectedBg: 'bg-pedra' },
    ];

    for (const { surface, expectedBg } of cases) {
      const { container, cleanup } = await renderAstro(SectionWrapper, {
        props: surface ? { surface } : {},
        slots: { default: '<p>Conteúdo da dobra</p>' },
      });

      try {
        const section = container.querySelector('section');
        const classes = section?.getAttribute('class') ?? '';
        expect(classes).toContain(expectedBg);
        expect(classes).toContain('text-algodao');
      } finally {
        await cleanup();
      }
    }
  });

  it('aplica bordas editoriais zine (border-grafite em escuro e border-tinta/20 em lambe) quando bordered={true} (R6)', async () => {
    const darkRender = await renderAstro(SectionWrapper, {
      props: { surface: 'pedra', bordered: true },
      slots: { default: '<p>Manifesto</p>' },
    });

    try {
      const section = darkRender.container.querySelector('section');
      expect(section?.getAttribute('class') ?? '').toContain('border-grafite');
    } finally {
      await darkRender.cleanup();
    }

    const lambeRender = await renderAstro(SectionWrapper, {
      props: { surface: 'lambe', bordered: true },
      slots: { default: '<p>Lambe</p>' },
    });

    try {
      const section = lambeRender.container.querySelector('section');
      expect(section?.getAttribute('class') ?? '').toContain('border-tinta/20');
    } finally {
      await lambeRender.cleanup();
    }
  });

  it('aplica overlay decorativo .bg-grain com aria-hidden="true" e pointer-events-none quando grain={true} (R6)', async () => {
    const { container, cleanup } = await renderAstro(SectionWrapper, {
      props: { surface: 'asfalto', grain: true },
      slots: { default: '<p>Textura de rua</p>' },
    });

    try {
      const grainEl = container.querySelector('.bg-grain');
      expect(grainEl).not.toBeNull();
      expect(grainEl?.getAttribute('aria-hidden')).toBe('true');
      expect(grainEl?.getAttribute('class') ?? '').toContain(
        'pointer-events-none'
      );
    } finally {
      await cleanup();
    }
  });

  it('SPEC 12 (R4): aplica scroll-mt-20 automaticamente quando id é passado sem scroll-mt-* customizado em class', async () => {
    const withId = await renderAstro(SectionWrapper, {
      props: { id: 'modalidades', surface: 'asfalto' },
      slots: { default: '<p>Modalidades</p>' },
    });

    try {
      const section = withId.container.querySelector('section#modalidades');
      expect(section?.getAttribute('class') ?? '').toMatch(/\bscroll-mt-20\b/);
    } finally {
      await withId.cleanup();
    }

    const withoutId = await renderAstro(SectionWrapper, {
      props: { surface: 'asfalto' },
      slots: { default: '<p>Sem âncora</p>' },
    });

    try {
      const section = withoutId.container.querySelector('section');
      expect(section?.getAttribute('class') ?? '').not.toMatch(/\bscroll-mt-/);
    } finally {
      await withoutId.cleanup();
    }

    const customScrollMt = await renderAstro(SectionWrapper, {
      props: { id: 'galeria-completa', surface: 'asfalto', class: 'scroll-mt-40' },
      slots: { default: '<p>Galeria</p>' },
    });

    try {
      const section = customScrollMt.container.querySelector(
        'section#galeria-completa'
      );
      const classes = section?.getAttribute('class') ?? '';
      expect(classes).toContain('scroll-mt-40');
      expect(classes).not.toContain('scroll-mt-20');
    } finally {
      await customScrollMt.cleanup();
    }
  });
});
