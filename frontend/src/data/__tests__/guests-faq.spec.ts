import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { GUESTS, guestSchema } from '@/data/guests';
import { FAQ_ITEMS, faqItemSchema } from '@/data/faq';
import { modalityJsonSchema } from '@/lib/media-catalog';

const contentModalitiesDir = path.resolve(__dirname, '../../content/modalities');

describe('SPEC 04 — T5: Modalidades Reais, Destaques do Acervo e FAQs (R8)', () => {
  it('contém exatamente as 9 frentes/modalidades reais do ECOB com evidência histórica (SPEC 19)', () => {
    const files = fs
      .readdirSync(contentModalitiesDir)
      .filter((f) => f.endsWith('.json'));

    const modalities = files.map((file) =>
      modalityJsonSchema.parse(
        JSON.parse(fs.readFileSync(path.join(contentModalitiesDir, file), 'utf-8'))
      )
    );

    const names = modalities.map((m) => m.name).sort();
    expect(names).toEqual([
      'All Style Dance',
      'Batalha Kids',
      'Breaking 1vs1',
      'Breaking 2vs2',
      'Conhecimento',
      'Cyphers',
      'DJ',
      'Free Step',
      'Rap & Batalhas de Rima',
    ]);

    for (const modality of modalities) {
      expect(modality.rules.length).toBeGreaterThanOrEqual(3);
      expect(modality.judgingCriteria.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('lista exclusivamente nomes e handles verificados no acervo, todos rotulados como destaque-acervo', () => {
    expect(GUESTS.length).toBeGreaterThanOrEqual(13);

    const ids = new Set<string>();
    for (const guest of GUESTS) {
      const parsed = guestSchema.parse(guest);
      expect(ids.has(parsed.id)).toBe(false);
      ids.add(parsed.id);

      // Todos os registros históricos devem estar honestamente marcados como destaque-acervo
      expect(parsed.role).toBe('destaque-acervo');
      expect(parsed.editionYears.length).toBeGreaterThan(0);
      for (const year of parsed.editionYears) {
        expect([2017, 2018, 2019, 2020]).toContain(year);
      }
    }

    const serialized = JSON.stringify(GUESTS);
    const verifiedArchiveNames = [
      '@mestrevh',
      '@joaoelmir',
      '@bboybeat_eletro_break_crew',
      '@bboyjuniorgs_official',
      '@clifmoura',
      '@luis_break_foster',
      '@ailon_silva',
      '@bboy_ciel',
      '@bboyjefferson12',
      'Den Tricks',
      'Joedson',
      'JRproductions',
      'Jhonw Oficial',
    ];

    for (const verifiedName of verifiedArchiveNames) {
      expect(serialized).toContain(verifiedName);
    }
  });

  it('fornece FAQs essenciais cobrindo evento, batalhas, acesso a Ouro Branco - AL e acervo', () => {
    expect(FAQ_ITEMS.length).toBeGreaterThanOrEqual(6);

    const categories = new Set<string>();
    const ids = new Set<string>();

    for (const faq of FAQ_ITEMS) {
      const parsed = faqItemSchema.parse(faq);
      expect(ids.has(parsed.id)).toBe(false);
      ids.add(parsed.id);
      categories.add(parsed.category);
    }

    expect(categories).toEqual(new Set(['evento', 'batalhas', 'acesso', 'acervo']));

    const allFaqText = FAQ_ITEMS.map((f) => `${f.question} ${f.answer}`).join(' ');
    expect(allFaqText).toMatch(/gratuit/i);
    expect(allFaqText).toMatch(/Kids|crian[çc]as/i);
    expect(allFaqText).toMatch(/Nordeste/i);
    expect(allFaqText).toMatch(/Ouro Branco/i);
    expect(allFaqText).toMatch(/acervo/i);
  });
});
