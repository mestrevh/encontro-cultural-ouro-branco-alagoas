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
  const backdrop = root.querySelector<HTMLElement>(
    '[data-mobile-menu-backdrop]'
  );

  const isOpen = (): boolean =>
    trigger.getAttribute('aria-expanded') === 'true';

  const setOpen = (nextOpen: boolean, restoreFocus: boolean): void => {
    trigger.setAttribute('aria-expanded', String(nextOpen));
    trigger.setAttribute('aria-label', nextOpen ? 'Fechar menu' : 'Abrir menu');
    drawer.setAttribute('aria-hidden', String(!nextOpen));

    if (nextOpen) {
      drawer.classList.remove('hidden');
      drawer.removeAttribute('hidden');
      backdrop?.classList.remove('hidden');
      backdrop?.removeAttribute('hidden');
    } else {
      drawer.classList.add('hidden');
      drawer.setAttribute('hidden', '');
      backdrop?.classList.add('hidden');
      backdrop?.setAttribute('hidden', '');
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

  backdrop?.addEventListener(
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
      if (event.key === 'Escape' && isOpen()) {
        event.preventDefault();
        setOpen(false, true);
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
