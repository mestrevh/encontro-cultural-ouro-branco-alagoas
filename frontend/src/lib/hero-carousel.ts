export interface HeroCarouselState {
  readonly currentIndex: number;
  readonly totalSlides: number;
  readonly userPaused: boolean;
  readonly hoverPaused: boolean;
  readonly focusPaused: boolean;
  readonly docHidden: boolean;
  readonly reducedMotion: boolean;
}

export interface HeroCarouselController {
  goTo: (index: number, source: 'auto' | 'manual') => void;
  next: (source?: 'auto' | 'manual') => void;
  prev: () => void;
  toggleUserPause: () => void;
  isAutoplayActive: () => boolean;
  getState: () => HeroCarouselState;
  destroy: () => void;
}

export const DEFAULT_AUTOPLAY_MS = 4500;
export const SWIPE_MIN_DISTANCE_PX = 40;
export const SWIPE_AXIS_RATIO = 1.2;

const TRANSITION_FALLBACK_MS = 750;
const PAUSE_LABEL = 'Pausar apresentação automática de fotos';

const activeControllers = new WeakMap<HTMLElement, HeroCarouselController>();
const mountedByDocument = new WeakMap<
  Document,
  Array<{ root: HTMLElement; controller: HeroCarouselController }>
>();
const boundLifecycleTargets = new WeakSet<EventTarget>();

function formatCounter(index: number, total: number): string {
  return `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
}

export function initHeroCarousel(root: HTMLElement): HeroCarouselController {
  const existing = activeControllers.get(root);
  if (existing) {
    existing.destroy();
  }

  const doc = root.ownerDocument ?? document;
  const win = doc.defaultView ?? (typeof window !== 'undefined' ? window : undefined);
  const slides = Array.from(
    root.querySelectorAll<HTMLElement>('[data-carousel-slide]')
  );
  const totalSlides = slides.length;

  const initialIndex = Math.max(
    0,
    slides.findIndex((slide) => slide.getAttribute('data-active') === 'true')
  );

  if (totalSlides <= 1) {
    const noopState: HeroCarouselState = {
      currentIndex: 0,
      totalSlides,
      userPaused: true,
      hoverPaused: false,
      focusPaused: false,
      docHidden: false,
      reducedMotion: false,
    };

    const noopController: HeroCarouselController = {
      goTo: () => {},
      next: () => {},
      prev: () => {},
      toggleUserPause: () => {},
      isAutoplayActive: () => false,
      getState: () => noopState,
      destroy: () => {
        if (activeControllers.get(root) === noopController) {
          activeControllers.delete(root);
        }
      },
    };

    activeControllers.set(root, noopController);
    return noopController;
  }

  const rawMs = Number(root.getAttribute('data-autoplay-ms'));
  const autoplayMs =
    Number.isFinite(rawMs) && rawMs > 0 ? rawMs : DEFAULT_AUTOPLAY_MS;

  const controlsEl = root.querySelector<HTMLElement>('[data-carousel-controls]');
  const statusEl = root.querySelector<HTMLElement>('[data-carousel-status]');
  const counterEl = root.querySelector<HTMLElement>('[data-carousel-counter]');
  const captionEl = root.querySelector<HTMLElement>('[data-carousel-caption]');
  const toggleBtn = root.querySelector<HTMLButtonElement>('[data-carousel-toggle]');
  const pauseIcon = root.querySelector<HTMLElement | SVGElement>(
    '[data-carousel-icon-pause]'
  );
  const playIcon = root.querySelector<HTMLElement | SVGElement>(
    '[data-carousel-icon-play]'
  );
  const prevBtn = root.querySelector<HTMLButtonElement>('[data-carousel-prev]');
  const nextBtn = root.querySelector<HTMLButtonElement>('[data-carousel-next]');
  const dots = Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-carousel-dot]')
  );

  const reducedMotionQuery =
    typeof win?.matchMedia === 'function'
      ? win.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

  const initialReducedMotion = Boolean(reducedMotionQuery?.matches);

  const state = {
    currentIndex: initialIndex,
    totalSlides,
    userPaused: initialReducedMotion,
    hoverPaused: false,
    focusPaused: false,
    docHidden: doc.visibilityState === 'hidden',
    reducedMotion: initialReducedMotion,
  };

  const abortController = new AbortController();
  const { signal } = abortController;
  const pendingHideCleanups = new Map<HTMLElement, () => void>();

  let intervalId: ReturnType<typeof setInterval> | null = null;
  let destroyed = false;
  let lastInteractionWasPointer = false;
  let activePointerId: number | null = null;
  let pointerStartX = 0;
  let pointerStartY = 0;

  const isAutoplayActive = (): boolean =>
    !destroyed &&
    !state.userPaused &&
    !state.hoverPaused &&
    !state.focusPaused &&
    !state.docHidden &&
    state.totalSlides > 1;

  const clearAutoplayTimer = (): void => {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  };

  const syncAutoplayTimer = (): void => {
    if (isAutoplayActive()) {
      if (intervalId === null) {
        intervalId = setInterval(() => {
          next('auto');
        }, autoplayMs);
      }
    } else {
      clearAutoplayTimer();
    }
  };

  const resetAutoplayTimer = (): void => {
    clearAutoplayTimer();
    syncAutoplayTimer();
  };

  const syncToggleButton = (): void => {
    if (!toggleBtn) return;
    const paused = state.userPaused;
    toggleBtn.setAttribute('aria-pressed', String(paused));
    toggleBtn.setAttribute('aria-label', PAUSE_LABEL);
    pauseIcon?.classList.toggle('hidden', paused);
    playIcon?.classList.toggle('hidden', !paused);
  };

  const syncMetadataAndDots = (
    activeIndex: number,
    source: 'auto' | 'manual'
  ): void => {
    const activeSlide = slides[activeIndex];
    const slideCaption =
      activeSlide?.getAttribute('data-slide-caption')?.trim() ??
      activeSlide?.getAttribute('aria-label')?.trim() ??
      `Foto ${activeIndex + 1} de ${state.totalSlides}`;

    if (counterEl) {
      counterEl.textContent = formatCounter(activeIndex, state.totalSlides);
    }

    if (captionEl) {
      captionEl.textContent = slideCaption;
    }

    dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === activeIndex;
      dot.setAttribute('data-active', String(isActive));
      if (isActive) {
        dot.setAttribute('aria-current', 'true');
      } else {
        dot.removeAttribute('aria-current');
      }

      const bar = dot.querySelector<HTMLElement>('[data-carousel-dot-bar]');
      if (bar) {
        bar.classList.toggle('w-7', isActive);
        bar.classList.toggle('bg-ouro', isActive);
        bar.classList.toggle('w-2.5', !isActive);
        bar.classList.toggle('bg-algodao/40', !isActive);
      }
    });

    if (statusEl && source === 'manual') {
      statusEl.textContent = `Foto ${activeIndex + 1} de ${state.totalSlides}: ${slideCaption}`;
    }
  };

  const cancelPendingHide = (slide: HTMLElement): void => {
    const cancel = pendingHideCleanups.get(slide);
    if (cancel) {
      cancel();
      pendingHideCleanups.delete(slide);
    }
  };

  const finalizeSlideHidden = (slide: HTMLElement): void => {
    if (slide.getAttribute('data-active') === 'true') {
      return;
    }
    slide.setAttribute('hidden', '');
    slide.hidden = true;
    slide.classList.remove('z-[2]');
    slide.classList.add('z-0');
  };

  const scheduleSlideHidden = (slide: HTMLElement): void => {
    cancelPendingHide(slide);

    if (state.reducedMotion) {
      finalizeSlideHidden(slide);
      return;
    }

    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const cleanupPending = (): void => {
      slide.removeEventListener('transitionend', onTransitionEnd);
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      pendingHideCleanups.delete(slide);
    };

    const onTransitionEnd = (event: TransitionEvent): void => {
      if (event.target !== slide) return;
      cleanupPending();
      finalizeSlideHidden(slide);
    };

    slide.addEventListener('transitionend', onTransitionEnd);
    timeoutId = setTimeout(() => {
      cleanupPending();
      finalizeSlideHidden(slide);
    }, TRANSITION_FALLBACK_MS);

    pendingHideCleanups.set(slide, cleanupPending);
  };

  const goTo = (index: number, source: 'auto' | 'manual'): void => {
    if (destroyed) return;

    const normalizedIndex =
      ((index % state.totalSlides) + state.totalSlides) % state.totalSlides;

    if (normalizedIndex === state.currentIndex) {
      if (source === 'manual') {
        syncMetadataAndDots(normalizedIndex, 'manual');
      }
      return;
    }

    const prevSlide = slides[state.currentIndex];
    const nextSlide = slides[normalizedIndex];

    // Revela slide alvo imediatamente sob o slide anterior em fade-out
    cancelPendingHide(nextSlide);
    const nextImg = nextSlide.querySelector<HTMLImageElement>('img');
    if (nextImg && nextImg.loading === 'lazy') {
      nextImg.loading = 'eager';
    }
    nextSlide.hidden = false;
    nextSlide.removeAttribute('hidden');
    nextSlide.inert = false;
    nextSlide.removeAttribute('inert');
    nextSlide.removeAttribute('aria-hidden');
    nextSlide.setAttribute('data-active', 'true');
    nextSlide.classList.remove('opacity-0', 'z-0', 'z-[2]');
    nextSlide.classList.add('opacity-100', 'z-[1]');

    // Desativa slide anterior com crossfade limpo via classes Tailwind
    prevSlide.setAttribute('data-active', 'false');
    prevSlide.setAttribute('aria-hidden', 'true');
    prevSlide.setAttribute('inert', '');
    prevSlide.inert = true;
    prevSlide.classList.remove('opacity-100', 'z-[1]');
    prevSlide.classList.add('opacity-0', 'z-[2]');
    scheduleSlideHidden(prevSlide);

    state.currentIndex = normalizedIndex;
    syncMetadataAndDots(normalizedIndex, source);

    if (source === 'manual') {
      resetAutoplayTimer();
    }
  };

  const next = (source: 'auto' | 'manual' = 'manual'): void => {
    goTo(state.currentIndex + 1, source);
  };

  const prev = (): void => {
    goTo(state.currentIndex - 1, 'manual');
  };

  const toggleUserPause = (): void => {
    if (destroyed) return;
    state.userPaused = !state.userPaused;
    if (!state.userPaused) {
      state.hoverPaused = false;
      state.focusPaused = false;
    }
    syncToggleButton();
    syncAutoplayTimer();
  };

  // Listeners dos botões de controle
  prevBtn?.addEventListener('click', () => prev(), { signal });
  nextBtn?.addEventListener('click', () => next('manual'), { signal });
  toggleBtn?.addEventListener('click', () => toggleUserPause(), { signal });

  dots.forEach((dot, fallbackIndex) => {
    dot.addEventListener(
      'click',
      () => {
        const rawIndex = Number(dot.getAttribute('data-carousel-dot'));
        const targetIndex = Number.isInteger(rawIndex) ? rawIndex : fallbackIndex;
        goTo(targetIndex, 'manual');
      },
      { signal }
    );
  });

  // Teclado ArrowLeft / ArrowRight nos controles do carrossel
  root.addEventListener(
    'keydown',
    (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        !target?.closest('[data-hero-carousel-control], [data-carousel-controls]')
      ) {
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        prev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        next('manual');
      }
    },
    { signal }
  );

  // Diferencia foco por teclado (WCAG APG) de clique/toque por ponteiro
  doc.addEventListener(
    'pointerdown',
    () => {
      lastInteractionWasPointer = true;
    },
    { capture: true, signal }
  );

  doc.addEventListener(
    'keydown',
    () => {
      lastInteractionWasPointer = false;
    },
    { capture: true, signal }
  );

  // Pausa contextual no hover apenas sobre a barra de controles (nunca na foto full-viewport)
  controlsEl?.addEventListener(
    'pointerenter',
    (event: PointerEvent) => {
      if (event.pointerType === 'mouse') {
        state.hoverPaused = true;
        syncAutoplayTimer();
      }
    },
    { signal }
  );

  controlsEl?.addEventListener(
    'pointerleave',
    (event: PointerEvent) => {
      if (event.pointerType === 'mouse') {
        state.hoverPaused = false;
        syncAutoplayTimer();
      }
    },
    { signal }
  );

  // Pausa contextual apenas no foco de teclado (não congela após cliques de mouse/toque)
  root.addEventListener(
    'focusin',
    () => {
      if (!lastInteractionWasPointer) {
        state.focusPaused = true;
        syncAutoplayTimer();
      }
    },
    { signal }
  );

  root.addEventListener(
    'focusout',
    (event: FocusEvent) => {
      const nextTarget = event.relatedTarget as Node | null;
      if (!nextTarget || !root.contains(nextTarget)) {
        state.focusPaused = false;
        syncAutoplayTimer();
      }
    },
    { signal }
  );

  // Pausa quando a aba fica oculta
  doc.addEventListener(
    'visibilitychange',
    () => {
      state.docHidden = doc.visibilityState === 'hidden';
      syncAutoplayTimer();
    },
    { signal }
  );

  // Mudança dinâmica de prefers-reduced-motion
  if (
    reducedMotionQuery &&
    typeof reducedMotionQuery.addEventListener === 'function'
  ) {
    reducedMotionQuery.addEventListener(
      'change',
      (event: MediaQueryListEvent) => {
        state.reducedMotion = event.matches;
        state.userPaused = event.matches;
        syncToggleButton();
        syncAutoplayTimer();
      },
      { signal }
    );
  }

  // Swipe horizontal via Pointer Events (preservando scroll vertical touch-pan-y)
  root.addEventListener(
    'pointerdown',
    (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (target?.closest('a, button')) {
        activePointerId = null;
        return;
      }

      activePointerId = event.pointerId;
      pointerStartX = event.clientX;
      pointerStartY = event.clientY;
    },
    { signal }
  );

  root.addEventListener(
    'pointerup',
    (event: PointerEvent) => {
      if (activePointerId === null || event.pointerId !== activePointerId) {
        return;
      }
      activePointerId = null;

      const dx = event.clientX - pointerStartX;
      const dy = event.clientY - pointerStartY;

      if (
        Math.abs(dx) >= SWIPE_MIN_DISTANCE_PX &&
        Math.abs(dx) > Math.abs(dy) * SWIPE_AXIS_RATIO
      ) {
        if (dx < 0) {
          next('manual');
        } else {
          prev();
        }
      }
    },
    { signal }
  );

  root.addEventListener(
    'pointercancel',
    () => {
      activePointerId = null;
    },
    { signal }
  );

  const destroy = (): void => {
    if (destroyed) return;
    destroyed = true;
    clearAutoplayTimer();
    for (const cancel of pendingHideCleanups.values()) {
      cancel();
    }
    pendingHideCleanups.clear();
    abortController.abort();

    if (activeControllers.get(root) === controller) {
      activeControllers.delete(root);
    }
  };

  const controller: HeroCarouselController = {
    goTo,
    next,
    prev,
    toggleUserPause,
    isAutoplayActive,
    getState: () => ({ ...state }),
    destroy,
  };

  // Estado inicial sincronizado
  syncToggleButton();
  syncAutoplayTimer();

  activeControllers.set(root, controller);
  return controller;
}

export function destroyHeroCarousels(doc: Document = document): void {
  const entries = mountedByDocument.get(doc);
  if (entries) {
    for (const { controller } of entries) {
      controller.destroy();
    }
    mountedByDocument.delete(doc);
  }
}

export function mountHeroCarousels(
  doc: Document = document
): HeroCarouselController[] {
  const roots = Array.from(
    doc.querySelectorAll<HTMLElement>('[data-hero-carousel]')
  );
  const currentRoots = new Set(roots);
  const existingEntries = mountedByDocument.get(doc) ?? [];

  for (const { root, controller } of existingEntries) {
    if (!currentRoots.has(root) || !root.isConnected) {
      controller.destroy();
    }
  }

  const nextEntries = roots.map((root) => {
    const existing = activeControllers.get(root);
    const controller = existing ?? initHeroCarousel(root);
    return { root, controller };
  });

  mountedByDocument.set(doc, nextEntries);
  return nextEntries.map((entry) => entry.controller);
}

export function registerHeroCarouselLifecycle(
  target: Document = document
): void {
  if (boundLifecycleTargets.has(target)) {
    return;
  }

  boundLifecycleTargets.add(target);

  target.addEventListener('astro:page-load', () => {
    mountHeroCarousels(target);
  });

  target.addEventListener('astro:before-swap', () => {
    destroyHeroCarousels(target);
  });
}
