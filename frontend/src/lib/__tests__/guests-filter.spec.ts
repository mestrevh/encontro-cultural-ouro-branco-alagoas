// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  destroyGuestsFilter,
  initGuestsFilter,
  matchesGuestFilter,
  registerGuestsFilterLifecycle,
  type GuestsFilterState,
} from '../guests-filter';

interface GuestFixture {
  id: string;
  name: string;
  role: string;
  years: number[];
}

const FIXTURE_GUESTS: GuestFixture[] = [
  { id: 'caranguejo', name: 'B-Boy Caranguejo', role: 'destaque-acervo', years: [2019] },
  { id: 'joaoelmir', name: 'João Elmir', role: 'destaque-acervo', years: [2018] },
  { id: 'den-tricks', name: 'B-Boy Den Tricks', role: 'destaque-acervo', years: [2018] },
  { id: 'clif', name: 'B-Boy Clif', role: 'destaque-acervo', years: [2019] },
  { id: 'dj-exemplo', name: 'DJ Convidado', role: 'dj', years: [2019] },
];

function mountGuestsFixture(guests: GuestFixture[] = FIXTURE_GUESTS) {
  const itemsHtml = guests
    .map(
      (guest) => `
        <article
          data-guest-item=""
          data-guest-id="${guest.id}"
          data-guest-role="${guest.role}"
          data-guest-years="${guest.years.join(',')}"
        >
          <h3>${guest.name}</h3>
        </article>
      `
    )
    .join('');

  document.body.innerHTML = `
    <div data-guests-root="">
      <div role="group" aria-label="Filtrar por papel">
        <button type="button" data-guests-filter-group="role" data-guests-filter-value="all" aria-pressed="true">Todos</button>
        <button type="button" data-guests-filter-group="role" data-guests-filter-value="destaque-acervo" aria-pressed="false">Destaques do Acervo</button>
        <button type="button" data-guests-filter-group="role" data-guests-filter-value="dj" aria-pressed="false">DJs</button>
      </div>
      <div role="group" aria-label="Filtrar por edição">
        <button type="button" data-guests-filter-group="year" data-guests-filter-value="all" aria-pressed="true">Todas</button>
        <button type="button" data-guests-filter-group="year" data-guests-filter-value="2019" aria-pressed="false">EC 2019</button>
        <button type="button" data-guests-filter-group="year" data-guests-filter-value="2018" aria-pressed="false">EC 2018</button>
      </div>
      <p data-guests-count="" role="status" aria-live="polite" aria-atomic="true">
        Exibindo ${guests.length} de ${guests.length} participações
      </p>
      <div data-guests-grid="">
        ${itemsHtml}
      </div>
      <div data-guests-empty="" hidden class="hidden">
        <p>Nenhuma participação encontrada para esta combinação.</p>
        <button type="button" data-guests-reset="">Mostrar todos</button>
      </div>
    </div>
  `;

  return {
    counter: document.querySelector<HTMLElement>('[data-guests-count]')!,
    grid: document.querySelector<HTMLElement>('[data-guests-grid]')!,
    emptyState: document.querySelector<HTMLElement>('[data-guests-empty]')!,
    resetButton: document.querySelector<HTMLButtonElement>('[data-guests-reset]')!,
    getVisibleItems: () =>
      Array.from(document.querySelectorAll<HTMLElement>('[data-guest-item]')).filter(
        (el) => !el.hidden && !el.classList.contains('hidden')
      ),
    getChip: (group: 'role' | 'year', value: string) =>
      document.querySelector<HTMLButtonElement>(
        `[data-guests-filter-group="${group}"][data-guests-filter-value="${value}"]`
      )!,
  };
}

describe('SPEC 07 — guests-filter.ts: filtro leve de destaques & participações (R3)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    destroyGuestsFilter(document);
    document.body.innerHTML = '';
  });

  it('avalia corretamente a correspondência pura de papel e edição em matchesGuestFilter', () => {
    const allState: GuestsFilterState = { role: 'all', year: 'all' };
    expect(matchesGuestFilter({ role: 'destaque-acervo', years: ['2019'] }, allState)).toBe(true);

    const roleYearState: GuestsFilterState = { role: 'destaque-acervo', year: '2018' };
    expect(matchesGuestFilter({ role: 'destaque-acervo', years: ['2018'] }, roleYearState)).toBe(true);
    expect(matchesGuestFilter({ role: 'destaque-acervo', years: ['2019'] }, roleYearState)).toBe(false);
    expect(matchesGuestFilter({ role: 'dj', years: ['2018'] }, roleYearState)).toBe(false);
  });

  it('filtra por edição e papel, atualiza aria-pressed e contador aria-live, e trata estado vazio com reset', () => {
    const { counter, grid, emptyState, resetButton, getVisibleItems, getChip } =
      mountGuestsFixture();

    initGuestsFilter(document);

    expect(getVisibleItems()).toHaveLength(5);
    expect(counter.textContent?.trim()).toBe('Exibindo 5 de 5 participações');

    // Filtrar por EC 2018
    getChip('year', '2018').click();
    expect(getVisibleItems()).toHaveLength(2);
    expect(getChip('year', '2018').getAttribute('aria-pressed')).toBe('true');
    expect(getChip('year', 'all').getAttribute('aria-pressed')).toBe('false');
    expect(counter.textContent?.trim()).toBe('Exibindo 2 de 5 participações');

    // Combinar EC 2018 + papel DJ -> 0 resultados (estado vazio)
    getChip('role', 'dj').click();
    expect(getVisibleItems()).toHaveLength(0);
    expect(counter.textContent?.trim()).toBe('Exibindo 0 de 5 participações');
    expect(emptyState.hidden).toBe(false);
    expect(emptyState.classList.contains('hidden')).toBe(false);
    expect(grid.hidden).toBe(true);

    // Clicar em Mostrar todos restaura estado completo
    resetButton.click();
    expect(getVisibleItems()).toHaveLength(5);
    expect(counter.textContent?.trim()).toBe('Exibindo 5 de 5 participações');
    expect(emptyState.hidden).toBe(true);
    expect(grid.hidden).toBe(false);
    expect(getChip('role', 'all').getAttribute('aria-pressed')).toBe('true');
    expect(getChip('year', 'all').getAttribute('aria-pressed')).toBe('true');
  });

  it('integra de forma idempotente com astro:page-load e remove listeners em astro:before-swap', () => {
    registerGuestsFilterLifecycle(document);
    registerGuestsFilterLifecycle(document);

    const { getVisibleItems, getChip } = mountGuestsFixture();

    document.dispatchEvent(new Event('astro:page-load'));
    document.dispatchEvent(new Event('astro:page-load'));

    getChip('year', '2019').click();
    expect(getVisibleItems()).toHaveLength(3);

    // Após before-swap os listeners devem estar desmontados
    document.dispatchEvent(new Event('astro:before-swap'));
    getChip('year', '2018').click();
    expect(getVisibleItems()).toHaveLength(3);
  });
});
