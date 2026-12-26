import { GALLERY_TAGS, VALID_EDITION_YEARS } from '@/lib/media-constants';

export type ArchiveYearFilter = 'all' | '2017' | '2018' | '2019' | '2020';
export type ArchiveTypeFilter = 'all' | 'image' | 'video';
export type ArchiveTagFilter = 'all' | string;

export interface ArchiveFilterState {
  year: ArchiveYearFilter;
  type: ArchiveTypeFilter;
  tag: ArchiveTagFilter;
}

export interface FilterableArchiveItem {
  year: string;
  type: string;
  tags: readonly string[];
}

const VALID_YEAR_STRINGS = new Set<string>(VALID_EDITION_YEARS.map(String));
const VALID_TYPE_STRINGS = new Set<string>(['image', 'video']);
const DEFAULT_VALID_TAGS = new Set<string>(GALLERY_TAGS);

const activeCleanups = new WeakMap<Document, () => void>();
const boundLifecycleTargets = new WeakSet<EventTarget>();

export function parseArchiveFilterSearch(
  search: string,
  allowedTags: ReadonlySet<string> = DEFAULT_VALID_TAGS
): ArchiveFilterState {
  const params = new URLSearchParams(search);

  const rawYear = params.get('ano')?.trim() ?? '';
  const year: ArchiveYearFilter = VALID_YEAR_STRINGS.has(rawYear)
    ? (rawYear as ArchiveYearFilter)
    : 'all';

  const rawType = params.get('tipo')?.trim().toLowerCase() ?? '';
  const type: ArchiveTypeFilter = VALID_TYPE_STRINGS.has(rawType)
    ? (rawType as ArchiveTypeFilter)
    : 'all';

  const rawTag = params.get('tema')?.trim().toLowerCase() ?? '';
  const tag: ArchiveTagFilter =
    rawTag && allowedTags.has(rawTag) ? rawTag : 'all';

  return { year, type, tag };
}

export function serializeArchiveFilterSearch(
  state: ArchiveFilterState
): string {
  const params = new URLSearchParams();

  if (state.year !== 'all' && VALID_YEAR_STRINGS.has(state.year)) {
    params.set('ano', state.year);
  }
  if (state.type !== 'all' && VALID_TYPE_STRINGS.has(state.type)) {
    params.set('tipo', state.type);
  }
  if (state.tag !== 'all' && state.tag.trim().length > 0) {
    params.set('tema', state.tag.trim().toLowerCase());
  }

  const serialized = params.toString();
  return serialized ? `?${serialized}` : '';
}

export function matchesArchiveFilter(
  item: FilterableArchiveItem,
  state: ArchiveFilterState
): boolean {
  if (state.year !== 'all' && item.year !== state.year) {
    return false;
  }
  if (state.type !== 'all' && item.type !== state.type) {
    return false;
  }
  if (state.tag !== 'all' && !item.tags.includes(state.tag)) {
    return false;
  }
  return true;
}

export function destroyArchiveFilter(root: Document = document): void {
  const cleanup = activeCleanups.get(root);
  if (cleanup) {
    cleanup();
    activeCleanups.delete(root);
  }
}

/**
 * Inicializa os filtros interativos do Arquivo Vivo de forma estritamente idempotente.
 * Lê query params iniciais (`?ano=2019&tipo=video&tema=cypher`), sincroniza URL via
 * `history.replaceState`, atualiza contador `aria-live="polite"` e controla o estado vazio.
 */
export function initArchiveFilter(
  root: Document = document,
  win?: Window
): () => void {
  destroyArchiveFilter(root);

  const archiveRoot = root.querySelector<HTMLElement>('[data-archive-root]');
  if (!archiveRoot) {
    return () => {};
  }

  const filterButtons = Array.from(
    archiveRoot.querySelectorAll<HTMLButtonElement>('[data-filter-group]')
  );
  const items = Array.from(
    archiveRoot.querySelectorAll<HTMLElement>('[data-archive-item]')
  );

  if (filterButtons.length === 0 || items.length === 0) {
    return () => {};
  }

  const view = win ?? root.defaultView ?? window;
  const controller = new AbortController();
  const { signal } = controller;

  const counterEl = archiveRoot.querySelector<HTMLElement>(
    '[data-archive-count]'
  );
  const gridEl = archiveRoot.querySelector<HTMLElement>('[data-archive-grid]');
  const emptyEl = archiveRoot.querySelector<HTMLElement>(
    '[data-archive-empty]'
  );
  const resetButtons = Array.from(
    archiveRoot.querySelectorAll<HTMLButtonElement>('[data-archive-reset]')
  );

  const hasYearGroup = filterButtons.some(
    (btn) => btn.dataset.filterGroup === 'year'
  );
  const hasTypeGroup = filterButtons.some(
    (btn) => btn.dataset.filterGroup === 'type'
  );
  const hasTagGroup = filterButtons.some(
    (btn) => btn.dataset.filterGroup === 'tag'
  );

  const allowedTags = new Set<string>(DEFAULT_VALID_TAGS);
  for (const btn of filterButtons) {
    if (btn.dataset.filterGroup === 'tag' && btn.dataset.filterValue) {
      const val = btn.dataset.filterValue.trim().toLowerCase();
      if (val !== 'all') {
        allowedTags.add(val);
      }
    }
  }

  const initialParsed = parseArchiveFilterSearch(
    view.location.search,
    allowedTags
  );
  const state: ArchiveFilterState = {
    year: hasYearGroup ? initialParsed.year : 'all',
    type: hasTypeGroup ? initialParsed.type : 'all',
    tag: hasTagGroup ? initialParsed.tag : 'all',
  };

  const totalCount = items.length;

  const applyFilter = (shouldSyncUrl: boolean): void => {
    let visibleCount = 0;

    for (const item of items) {
      const itemYear = item.dataset.year ?? '';
      const itemType = item.dataset.type ?? '';
      const itemTags = (item.dataset.tags ?? '')
        .split(',')
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean);

      const isMatch = matchesArchiveFilter(
        { year: itemYear, type: itemType, tags: itemTags },
        state
      );

      item.hidden = !isMatch;
      item.classList.toggle('hidden', !isMatch);
      if (isMatch) {
        item.removeAttribute('data-filtered-out');
        visibleCount += 1;
      } else {
        item.setAttribute('data-filtered-out', 'true');
      }
    }

    for (const btn of filterButtons) {
      const group = btn.dataset.filterGroup;
      const value = btn.dataset.filterValue ?? 'all';
      const isPressed =
        (group === 'year' && state.year === value) ||
        (group === 'type' && state.type === value) ||
        (group === 'tag' && state.tag === value);
      btn.setAttribute('aria-pressed', String(isPressed));
    }

    if (counterEl) {
      const noun = totalCount === 1 ? 'registro' : 'registros';
      counterEl.textContent = `Exibindo ${visibleCount} de ${totalCount} ${noun}`;
    }

    const isEmpty = visibleCount === 0;
    if (emptyEl) {
      emptyEl.hidden = !isEmpty;
      emptyEl.classList.toggle('hidden', !isEmpty);
      emptyEl.classList.toggle('flex', isEmpty);
    }
    if (gridEl) {
      gridEl.hidden = isEmpty;
      gridEl.classList.toggle('hidden', isEmpty);
    }

    if (shouldSyncUrl) {
      const nextSearch = serializeArchiveFilterSearch(state);
      const nextUrl = `${view.location.pathname}${nextSearch}${view.location.hash}`;
      view.history.replaceState(view.history.state, '', nextUrl);
    }
  };

  for (const btn of filterButtons) {
    btn.addEventListener(
      'click',
      () => {
        const group = btn.dataset.filterGroup;
        const value = btn.dataset.filterValue?.trim() ?? 'all';

        if (group === 'year') {
          state.year = VALID_YEAR_STRINGS.has(value)
            ? (value as ArchiveYearFilter)
            : 'all';
        } else if (group === 'type') {
          state.type = VALID_TYPE_STRINGS.has(value)
            ? (value as ArchiveTypeFilter)
            : 'all';
        } else if (group === 'tag') {
          const normalizedTag = value.toLowerCase();
          state.tag =
            normalizedTag === 'all' || !allowedTags.has(normalizedTag)
              ? 'all'
              : normalizedTag;
        } else {
          return;
        }

        applyFilter(true);
      },
      { signal }
    );
  }

  for (const resetBtn of resetButtons) {
    resetBtn.addEventListener(
      'click',
      () => {
        state.year = 'all';
        state.type = 'all';
        state.tag = 'all';
        applyFilter(true);
        filterButtons[0]?.focus();
      },
      { signal }
    );
  }

  // Aplica estado lido da URL inicial sem poluir history.replaceState desnecessariamente
  applyFilter(false);

  const cleanup = (): void => {
    controller.abort();
    if (activeCleanups.get(root) === cleanup) {
      activeCleanups.delete(root);
    }
  };

  activeCleanups.set(root, cleanup);
  return cleanup;
}

export function registerArchiveFilterLifecycle(
  target: Document = document,
  win?: Window
): void {
  if (boundLifecycleTargets.has(target)) {
    return;
  }

  boundLifecycleTargets.add(target);

  target.addEventListener('astro:page-load', () => {
    initArchiveFilter(target, win);
  });

  target.addEventListener('astro:before-swap', () => {
    destroyArchiveFilter(target);
  });
}
