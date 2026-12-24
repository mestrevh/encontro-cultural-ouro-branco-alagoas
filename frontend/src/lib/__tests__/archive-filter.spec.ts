// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  destroyArchiveFilter,
  initArchiveFilter,
  matchesArchiveFilter,
  parseArchiveFilterSearch,
  registerArchiveFilterLifecycle,
  serializeArchiveFilterSearch,
  type ArchiveFilterState,
} from '../archive-filter';

const archiveFilterSourcePath = path.resolve(__dirname, '../archive-filter.ts');

interface FixtureItem {
  id: string;
  year: number;
  type: 'image' | 'video';
  tags: string[];
}

function buildRepresentativeItems(): FixtureItem[] {
  const items: FixtureItem[] = [];

  // 19 fotos de 2020 (0 vídeos)
  for (let i = 1; i <= 19; i += 1) {
    items.push({
      id: `2020-foto-${i}`,
      year: 2020,
      type: 'image',
      tags:
        i <= 5
          ? ['breaking', '2vs2']
          : i <= 8
            ? ['free-step']
            : ['comunidade'],
    });
  }

  // 5 fotos de 2019 + 12 vídeos de 2019 (total 17)
  for (let i = 1; i <= 5; i += 1) {
    items.push({
      id: `2019-foto-${i}`,
      year: 2019,
      type: 'image',
      tags: ['breaking', 'identidade'],
    });
  }
  for (let i = 1; i <= 12; i += 1) {
    items.push({
      id: `2019-vid-${i}`,
      year: 2019,
      type: 'video',
      tags: i <= 3 ? ['breaking', 'cypher'] : i <= 8 ? ['breaking', '1vs1'] : ['breaking', '2vs2'],
    });
  }

  // 5 fotos de 2018 + 2 vídeos de 2018 (total 7)
  for (let i = 1; i <= 5; i += 1) {
    items.push({
      id: `2018-foto-${i}`,
      year: 2018,
      type: 'image',
      tags: i <= 3 ? ['breaking', '1vs1'] : ['free-step'],
    });
  }
  for (let i = 1; i <= 2; i += 1) {
    items.push({
      id: `2018-vid-${i}`,
      year: 2018,
      type: 'video',
      tags: ['breaking', 'kids'],
    });
  }

  // 16 fotos de 2017 (0 vídeos)
  for (let i = 1; i <= 16; i += 1) {
    items.push({
      id: `2017-foto-${i}`,
      year: 2017,
      type: 'image',
      tags: i <= 4 ? ['breaking', 'cypher'] : ['comunidade'],
    });
  }

  return items;
}

function mountArchiveFixture(items: FixtureItem[] = buildRepresentativeItems()) {
  const itemsHtml = items
    .map(
      (item) => `
        <article
          id="${item.id}"
          data-archive-item=""
          data-media-id="${item.id}"
          data-year="${item.year}"
          data-type="${item.type}"
          data-tags="${item.tags.join(',')}"
        >
          <button type="button">${item.id}</button>
        </article>
      `
    )
    .join('');

  document.body.innerHTML = `
    <section data-archive-root="">
      <div data-archive-filters="">
        <div role="group" aria-label="Filtrar por edição">
          <button type="button" data-filter-group="year" data-filter-value="all" aria-pressed="true">Todas</button>
          <button type="button" data-filter-group="year" data-filter-value="2020" aria-pressed="false">2020</button>
          <button type="button" data-filter-group="year" data-filter-value="2019" aria-pressed="false">2019</button>
          <button type="button" data-filter-group="year" data-filter-value="2018" aria-pressed="false">2018</button>
          <button type="button" data-filter-group="year" data-filter-value="2017" aria-pressed="false">2017</button>
        </div>

        <div role="group" aria-label="Filtrar por tipo">
          <button type="button" data-filter-group="type" data-filter-value="all" aria-pressed="true">Tudo</button>
          <button type="button" data-filter-group="type" data-filter-value="image" aria-pressed="false">Fotos</button>
          <button type="button" data-filter-group="type" data-filter-value="video" aria-pressed="false">Vídeos</button>
        </div>

        <div role="group" aria-label="Filtrar por tema">
          <button type="button" data-filter-group="tag" data-filter-value="all" aria-pressed="true">Todos</button>
          <button type="button" data-filter-group="tag" data-filter-value="breaking" aria-pressed="false">Breaking</button>
          <button type="button" data-filter-group="tag" data-filter-value="1vs1" aria-pressed="false">1vs1</button>
          <button type="button" data-filter-group="tag" data-filter-value="2vs2" aria-pressed="false">2vs2</button>
          <button type="button" data-filter-group="tag" data-filter-value="kids" aria-pressed="false">Kids</button>
          <button type="button" data-filter-group="tag" data-filter-value="cypher" aria-pressed="false">Cypher</button>
          <button type="button" data-filter-group="tag" data-filter-value="free-step" aria-pressed="false">Free Step</button>
        </div>
      </div>

      <p data-archive-count="" aria-live="polite" aria-atomic="true">
        Exibindo ${items.length} de ${items.length} registros
      </p>

      <div data-archive-grid="">
        ${itemsHtml}
      </div>

      <div data-archive-empty="" hidden class="hidden flex-col">
        <p>Nenhum registro encontrado para este filtro</p>
        <button type="button" data-archive-reset="">Limpar filtros</button>
      </div>
    </section>
  `;

  return {
    root: document.querySelector<HTMLElement>('[data-archive-root]')!,
    counter: document.querySelector<HTMLElement>('[data-archive-count]')!,
    grid: document.querySelector<HTMLElement>('[data-archive-grid]')!,
    emptyState: document.querySelector<HTMLElement>('[data-archive-empty]')!,
    resetButton: document.querySelector<HTMLButtonElement>('[data-archive-reset]')!,
    getVisibleItems: () =>
      Array.from(document.querySelectorAll<HTMLElement>('[data-archive-item]')).filter(
        (el) => !el.hidden && !el.classList.contains('hidden')
      ),
    getChip: (group: 'year' | 'type' | 'tag', value: string) =>
      document.querySelector<HTMLButtonElement>(
        `[data-filter-group="${group}"][data-filter-value="${value}"]`
      )!,
  };
}

describe('SPEC 06 & SPEC 12 — T1: archive-filter.ts (R1, R3, R4, E1, E2, I1)', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/acervo');
    document.body.innerHTML = '';
  });

  afterEach(() => {
    destroyArchiveFilter(document);
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('SPEC 12 (R1, I1): não importa media-catalog nem astro/zod para manter chunk cliente enxuto (~3 KB)', () => {
    const source = fs.readFileSync(archiveFilterSourcePath, 'utf-8');
    expect(source).toContain('@/lib/media-constants');
    expect(source).not.toContain('media-catalog');
    expect(source).not.toContain('astro/zod');
  });

  it('parseia e serializa parâmetros de query omitindo valores "all" e sanitizando entradas inválidas (R3)', () => {
    expect(parseArchiveFilterSearch('?ano=2019&tipo=video&tema=cypher')).toEqual({
      year: '2019',
      type: 'video',
      tag: 'cypher',
    });

    expect(parseArchiveFilterSearch('?tema=free-step')).toEqual({
      year: 'all',
      type: 'all',
      tag: 'free-step',
    });

    expect(parseArchiveFilterSearch('?ano=1999&tipo=audio&tema=desconhecido')).toEqual({
      year: 'all',
      type: 'all',
      tag: 'all',
    });

    expect(
      serializeArchiveFilterSearch({ year: '2019', type: 'video', tag: 'all' })
    ).toBe('?ano=2019&tipo=video');

    expect(
      serializeArchiveFilterSearch({ year: 'all', type: 'all', tag: 'all' })
    ).toBe('');

    const state: ArchiveFilterState = { year: '2019', type: 'video', tag: 'cypher' };
    expect(
      matchesArchiveFilter(
        { year: '2019', type: 'video', tags: ['breaking', 'cypher'] },
        state
      )
    ).toBe(true);
    expect(
      matchesArchiveFilter(
        { year: '2019', type: 'image', tags: ['breaking', 'cypher'] },
        state
      )
    ).toBe(false);
  });

  it('lê query params iniciais (?ano=2019&tipo=video), exibe exatamente 12 vídeos, marca aria-pressed e atualiza contador aria-live (E1, R3)', () => {
    window.history.replaceState(null, '', '/acervo?ano=2019&tipo=video');
    const { counter, emptyState, getVisibleItems, getChip } = mountArchiveFixture();

    initArchiveFilter(document, window);

    const visible = getVisibleItems();
    expect(visible).toHaveLength(12);
    expect(visible.every((el) => el.dataset.year === '2019' && el.dataset.type === 'video')).toBe(
      true
    );

    expect(getChip('year', '2019').getAttribute('aria-pressed')).toBe('true');
    expect(getChip('year', 'all').getAttribute('aria-pressed')).toBe('false');
    expect(getChip('type', 'video').getAttribute('aria-pressed')).toBe('true');
    expect(getChip('type', 'all').getAttribute('aria-pressed')).toBe('false');
    expect(getChip('tag', 'all').getAttribute('aria-pressed')).toBe('true');

    expect(counter.getAttribute('aria-live')).toBe('polite');
    expect(counter.textContent?.trim()).toBe('Exibindo 12 de 59 registros');
    expect(emptyState.hidden).toBe(true);
    expect(emptyState.classList.contains('flex')).toBe(false);
  });

  it('SPEC 12 (R4, E3): lê ?tema=free-step na URL, marca o chip Free Step como aria-pressed="true" e filtra registros Free Step', () => {
    window.history.replaceState(null, '', '/acervo?tema=free-step#galeria-completa');
    const { counter, getVisibleItems, getChip } = mountArchiveFixture();

    initArchiveFilter(document, window);

    const visible = getVisibleItems();
    expect(visible).toHaveLength(5);
    expect(visible.every((el) => (el.dataset.tags ?? '').includes('free-step'))).toBe(true);
    expect(getChip('tag', 'free-step').getAttribute('aria-pressed')).toBe('true');
    expect(getChip('tag', 'all').getAttribute('aria-pressed')).toBe('false');
    expect(counter.textContent?.trim()).toBe('Exibindo 5 de 59 registros');
  });

  it('combina filtros (ano + tipo + tema) no clique e sincroniza a URL via history.replaceState (R1, R3)', () => {
    const replaceSpy = vi.spyOn(window.history, 'replaceState');
    const { counter, getVisibleItems, getChip } = mountArchiveFixture();

    initArchiveFilter(document, window);
    replaceSpy.mockClear();

    getChip('year', '2019').click();
    expect(getVisibleItems()).toHaveLength(17);
    expect(counter.textContent?.trim()).toBe('Exibindo 17 de 59 registros');
    expect(window.location.search).toBe('?ano=2019');
    expect(replaceSpy).toHaveBeenLastCalledWith(null, '', '/acervo?ano=2019');

    getChip('type', 'video').click();
    expect(getVisibleItems()).toHaveLength(12);
    expect(window.location.search).toBe('?ano=2019&tipo=video');

    getChip('tag', 'cypher').click();
    expect(getVisibleItems()).toHaveLength(3);
    expect(counter.textContent?.trim()).toBe('Exibindo 3 de 59 registros');
    expect(window.location.search).toBe('?ano=2019&tipo=video&tema=cypher');

    // Voltar tema para "all" remove ?tema da URL
    getChip('tag', 'all').click();
    expect(window.location.search).toBe('?ano=2019&tipo=video');
  });

  it('exibe estado vazio com classe flex para combinação sem registros (2017 + video) e restaura todos os 59 itens ao clicar em "Limpar filtros" (E2, R3, R4)', () => {
    const { counter, grid, emptyState, resetButton, getVisibleItems, getChip } =
      mountArchiveFixture();

    initArchiveFilter(document, window);

    getChip('year', '2017').click();
    getChip('type', 'video').click();

    expect(getVisibleItems()).toHaveLength(0);
    expect(counter.textContent?.trim()).toBe('Exibindo 0 de 59 registros');
    expect(emptyState.hidden).toBe(false);
    expect(emptyState.classList.contains('hidden')).toBe(false);
    expect(emptyState.classList.contains('flex')).toBe(true);
    expect(emptyState.textContent).toContain(
      'Nenhum registro encontrado para este filtro'
    );
    expect(grid.hidden).toBe(true);

    resetButton.click();

    expect(getVisibleItems()).toHaveLength(59);
    expect(counter.textContent?.trim()).toBe('Exibindo 59 de 59 registros');
    expect(emptyState.hidden).toBe(true);
    expect(emptyState.classList.contains('hidden')).toBe(true);
    expect(emptyState.classList.contains('flex')).toBe(false);
    expect(grid.hidden).toBe(false);
    expect(window.location.search).toBe('');
    expect(getChip('year', 'all').getAttribute('aria-pressed')).toBe('true');
    expect(getChip('type', 'all').getAttribute('aria-pressed')).toBe('true');
    expect(getChip('tag', 'all').getAttribute('aria-pressed')).toBe('true');
  });

  it('integra de forma idempotente com astro:page-load e limpa listeners em astro:before-swap (R3)', () => {
    registerArchiveFilterLifecycle(document, window);
    registerArchiveFilterLifecycle(document, window);

    const { getVisibleItems, getChip } = mountArchiveFixture();
    const replaceSpy = vi.spyOn(window.history, 'replaceState');

    document.dispatchEvent(new Event('astro:page-load'));
    document.dispatchEvent(new Event('astro:page-load'));
    replaceSpy.mockClear();

    getChip('year', '2018').click();
    expect(getVisibleItems()).toHaveLength(7);
    expect(replaceSpy).toHaveBeenCalledTimes(1);

    document.dispatchEvent(new Event('astro:before-swap'));
    replaceSpy.mockClear();

    getChip('year', '2020').click();
    expect(replaceSpy).not.toHaveBeenCalled();
  });
});
