import type { GuestRole } from '@/data/guests';

export type GuestRoleFilter = 'all' | GuestRole;
export type GuestYearFilter = 'all' | '2017' | '2018' | '2019' | '2020';

export interface GuestsFilterState {
  role: GuestRoleFilter;
  year: GuestYearFilter;
}

export interface FilterableGuestItem {
  role: string;
  years: readonly string[];
}

const VALID_ROLES = new Set<string>([
  'jurado',
  'dj',
  'mc',
  'convidado',
  'destaque-acervo',
]);
const VALID_YEARS = new Set<string>(['2017', '2018', '2019', '2020']);

const activeCleanups = new WeakMap<Document, () => void>();
const boundLifecycleTargets = new WeakSet<EventTarget>();

export function matchesGuestFilter(
  item: FilterableGuestItem,
  state: GuestsFilterState
): boolean {
  if (state.role !== 'all' && item.role !== state.role) {
    return false;
  }
  if (state.year !== 'all' && !item.years.includes(state.year)) {
    return false;
  }
  return true;
}

export function destroyGuestsFilter(root: Document = document): void {
  const cleanup = activeCleanups.get(root);
  if (cleanup) {
    cleanup();
    activeCleanups.delete(root);
  }
}

/**
 * Inicializa o filtro leve de Destaques & Participações de forma estritamente idempotente.
 * Atualiza estado `aria-pressed`, contador `aria-live="polite"` e estado vazio sem dependências externas.
 */
export function initGuestsFilter(root: Document = document): () => void {
  destroyGuestsFilter(root);

  const guestsRoot = root.querySelector<HTMLElement>('[data-guests-root]');
  if (!guestsRoot) {
    return () => {};
  }

  const filterButtons = Array.from(
    guestsRoot.querySelectorAll<HTMLButtonElement>('[data-guests-filter-group]')
  );
  const items = Array.from(
    guestsRoot.querySelectorAll<HTMLElement>('[data-guest-item]')
  );

  if (filterButtons.length === 0 || items.length === 0) {
    return () => {};
  }

  const controller = new AbortController();
  const { signal } = controller;

  const counterEl = guestsRoot.querySelector<HTMLElement>('[data-guests-count]');
  const gridEl = guestsRoot.querySelector<HTMLElement>('[data-guests-grid]');
  const emptyEl = guestsRoot.querySelector<HTMLElement>('[data-guests-empty]');
  const resetButtons = Array.from(
    guestsRoot.querySelectorAll<HTMLButtonElement>('[data-guests-reset]')
  );

  const state: GuestsFilterState = {
    role: 'all',
    year: 'all',
  };

  const totalCount = items.length;

  const applyFilter = (): void => {
    let visibleCount = 0;

    for (const item of items) {
      const itemRole = item.dataset.guestRole ?? '';
      const itemYears = (item.dataset.guestYears ?? '')
        .split(',')
        .map((year) => year.trim())
        .filter(Boolean);

      const isMatch = matchesGuestFilter(
        { role: itemRole, years: itemYears },
        state
      );

      item.hidden = !isMatch;
      item.classList.toggle('hidden', !isMatch);
      if (isMatch) {
        visibleCount += 1;
      }
    }

    for (const btn of filterButtons) {
      const group = btn.dataset.guestsFilterGroup;
      const value = btn.dataset.guestsFilterValue ?? 'all';
      const isPressed =
        (group === 'role' && state.role === value) ||
        (group === 'year' && state.year === value);
      btn.setAttribute('aria-pressed', String(isPressed));
    }

    if (counterEl) {
      const noun = totalCount === 1 ? 'participação' : 'participações';
      counterEl.textContent = `Exibindo ${visibleCount} de ${totalCount} ${noun}`;
    }

    const isEmpty = visibleCount === 0;
    if (emptyEl) {
      emptyEl.hidden = !isEmpty;
      emptyEl.classList.toggle('hidden', !isEmpty);
    }
    if (gridEl) {
      gridEl.hidden = isEmpty;
      gridEl.classList.toggle('hidden', isEmpty);
    }
  };

  for (const btn of filterButtons) {
    btn.addEventListener(
      'click',
      () => {
        const group = btn.dataset.guestsFilterGroup;
        const value = btn.dataset.guestsFilterValue?.trim() ?? 'all';

        if (group === 'role') {
          state.role = VALID_ROLES.has(value)
            ? (value as GuestRoleFilter)
            : 'all';
        } else if (group === 'year') {
          state.year = VALID_YEARS.has(value)
            ? (value as GuestYearFilter)
            : 'all';
        } else {
          return;
        }

        applyFilter();
      },
      { signal }
    );
  }

  for (const resetBtn of resetButtons) {
    resetBtn.addEventListener(
      'click',
      () => {
        state.role = 'all';
        state.year = 'all';
        applyFilter();
        filterButtons[0]?.focus();
      },
      { signal }
    );
  }

  applyFilter();

  const cleanup = (): void => {
    controller.abort();
    if (activeCleanups.get(root) === cleanup) {
      activeCleanups.delete(root);
    }
  };

  activeCleanups.set(root, cleanup);
  return cleanup;
}

export function registerGuestsFilterLifecycle(
  target: Document = document
): void {
  if (boundLifecycleTargets.has(target)) {
    return;
  }

  boundLifecycleTargets.add(target);

  target.addEventListener('astro:page-load', () => {
    initGuestsFilter(target);
  });

  target.addEventListener('astro:before-swap', () => {
    destroyGuestsFilter(target);
  });
}
