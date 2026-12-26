import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import { FAQ_ITEMS } from '@/data/faq';
import FaqAccordion from '../FaqAccordion.astro';

const faqAccordionPath = path.resolve(__dirname, '../FaqAccordion.astro');

describe('SPEC 07 — T3: FaqAccordion.astro HTML nativo sem JS (R5, E2, I2)', () => {
  it('renderiza cada pergunta com <details> e <summary> nativos, indicador rotativo group-open:rotate-45 e alvo tátil >= 48px (R5, I2)', async () => {
    const { container, document, cleanup } = await renderAstro(FaqAccordion, {
      props: { items: FAQ_ITEMS },
    });

    try {
      const detailsElements = Array.from(container.querySelectorAll('details'));
      expect(detailsElements).toHaveLength(FAQ_ITEMS.length);

      for (const [index, details] of detailsElements.entries()) {
        const expectedItem = FAQ_ITEMS[index];
        expect(details.id).toBe(expectedItem.id);
        expect(details.className).toContain('group');

        const summary = details.querySelector('summary');
        expect(summary).not.toBeNull();
        expect(summary?.textContent).toContain(expectedItem.question);
        expect(summary?.className).toContain('min-h-12');

        // Indicador rotativo CSS puro respeitando prefers-reduced-motion
        const indicator = summary?.querySelector('[data-faq-indicator]');
        expect(indicator).not.toBeNull();
        expect(indicator?.getAttribute('aria-hidden')).toBe('true');
        expect(indicator?.className).toContain('group-open:rotate-45');
        expect(indicator?.className).toContain('motion-reduce:transition-none');

        // Resposta presente dentro do <details>
        expect(details.textContent).toContain(expectedItem.answer);
      }

      // I2: Zero JavaScript obrigatório e zero CSS inline
      expect(document.querySelectorAll('script')).toHaveLength(0);
      expect(container.querySelectorAll('[style]')).toHaveLength(0);
    } finally {
      await cleanup();
    }
  });

  it('garante zero <script>, zero style inline e zero cores hex hardcoded no fonte de FaqAccordion.astro (I2)', () => {
    const source = fs.readFileSync(faqAccordionPath, 'utf-8');
    expect(source).not.toMatch(/<script\b/i);
    expect(source).not.toMatch(/\bstyle\s*=/i);
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });
});
