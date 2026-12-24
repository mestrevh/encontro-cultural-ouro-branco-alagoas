const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const BACKGROUND_INERT_SELECTOR =
  'main, footer, nav[aria-label="Navegação rápida mobile"]';

const activeCleanups = new WeakMap<Document, () => void>();
const boundLifecycleTargets = new WeakSet<EventTarget>();

export function destroyMobileDrawer(root: Document = document): void {
  const cleanup = activeCleanups.get(root);
  if (cleanup) {
    cleanup();
    activeCleanups.delete(root);
  }
}

/**
 * Inicializa o Drawer mobile de forma estritamente idempotente.
 * Chamadas repetidas descartam listeners anteriores via AbortController
 * para garantir compatibilidade com transições do ClientRouter.
 */
export function initMobileDrawer(root: Document = document): () => void {
  destroyMobileDrawer(root);

  const trigger = root.querySelector<HTMLButtonElement>(
    '[data-mobile-menu-trigger]'
  );
  const drawer = root.querySelector<HTMLElement>('[data-mobile-menu-drawer]');

  if (!trigger || !drawer) {
    return () => {};
  }

  const controller = new AbortController();
  const { signal } = controller;
  const closeButton = drawer.querySelector<HTMLButtonElement>(
    '[data-mobile-menu-close]'
  );
  const inertedElements = new Set<HTMLElement>();

  const isOpen = (): boolean =>
    trigger.getAttribute('aria-expanded') === 'true';

  const getDrawerFocusables = (): HTMLElement[] =>
    Array.from(drawer.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
      (el) =>
        !el.hasAttribute('hidden') &&
        el.getAttribute('aria-hidden') !== 'true' &&
        !el.closest('[hidden], [inert]')
    );

  const setBackgroundInert = (shouldInert: boolean): void => {
    if (shouldInert) {
      const targets = Array.from(
        root.querySelectorAll<HTMLElement>(BACKGROUND_INERT_SELECTOR)
      ).filter((el) => !drawer.contains(el) && !el.contains(drawer));

      for (const el of targets) {
        if (!el.inert && !el.hasAttribute('inert')) {
          el.inert = true;
          el.setAttribute('inert', '');
          inertedElements.add(el);
        }
      }
      return;
    }

    for (const el of inertedElements) {
      el.inert = false;
      el.removeAttribute('inert');
    }
    inertedElements.clear();
  };

  const setOpen = (nextOpen: boolean, restoreFocus: boolean): void => {
    trigger.setAttribute('aria-expanded', String(nextOpen));
    trigger.setAttribute('aria-label', nextOpen ? 'Fechar menu' : 'Abrir menu');
    drawer.setAttribute('aria-hidden', String(!nextOpen));

    if (nextOpen) {
      drawer.classList.remove('hidden');
      drawer.removeAttribute('hidden');
      root.body?.classList.add('overflow-hidden');
      setBackgroundInert(true);

      const firstFocusable = getDrawerFocusables()[0];
      firstFocusable?.focus();
    } else {
      drawer.classList.add('hidden');
      drawer.setAttribute('hidden', '');
      root.body?.classList.remove('overflow-hidden');
      setBackgroundInert(false);

      if (restoreFocus) {
        trigger.focus();
      }
    }
  };

  // Estado inicial consistente
  setOpen(false, false);

  trigger.addEventListener(
    'click',
    () => {
      setOpen(!isOpen(), false);
    },
    { signal }
  );

  closeButton?.addEventListener(
    'click',
    () => {
      setOpen(false, true);
    },
    { signal }
  );

  drawer.addEventListener(
    'click',
    (event) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('a[href]')) {
        setOpen(false, false);
      }
    },
    { signal }
  );

  root.addEventListener(
    'keydown',
    (event: KeyboardEvent) => {
      if (!isOpen()) {
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false, true);
        return;
      }

      if (event.key === 'Tab') {
        const trapFocusables = [trigger, ...getDrawerFocusables()];
        if (trapFocusables.length === 0) {
          return;
        }

        const first = trapFocusables[0];
        const last = trapFocusables[trapFocusables.length - 1];
        const active = root.activeElement as HTMLElement | null;
        const activeIndex = active ? trapFocusables.indexOf(active) : -1;

        if (event.shiftKey) {
          if (activeIndex <= 0) {
            event.preventDefault();
            last.focus();
          }
        } else if (
          activeIndex === -1 ||
          activeIndex === trapFocusables.length - 1
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    },
    { signal }
  );

  const cleanup = (): void => {
    setOpen(false, false);
    controller.abort();
    if (activeCleanups.get(root) === cleanup) {
      activeCleanups.delete(root);
    }
  };

  activeCleanups.set(root, cleanup);
  return cleanup;
}

/**
 * Conecta o Drawer mobile ao ciclo de vida do ClientRouter (astro:transitions).
 * Idempotente por EventTarget: evita registros duplicados em múltiplas navegações.
 */
export function registerMobileDrawerLifecycle(
  target: Document = document
): void {
  if (boundLifecycleTargets.has(target)) {
    return;
  }

  boundLifecycleTargets.add(target);

  target.addEventListener('astro:page-load', () => {
    initMobileDrawer(target);
  });

  target.addEventListener('astro:before-swap', () => {
    destroyMobileDrawer(target);
  });
}
