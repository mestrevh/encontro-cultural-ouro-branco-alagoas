import { clearShareStatus, shareContent } from '@/lib/web-share';

export interface LightboxPayload {
  id: string;
  type: 'image' | 'video';
  src: string;
  srcset?: string;
  posterSrc?: string;
  title: string;
  alt: string;
  year: number;
  caption?: string;
  credits?: string;
  instagramUrl?: string;
}

const TRIGGER_SELECTOR =
  'button[data-lightbox-trigger], button[data-video-facade]';
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"]), video[controls]';
const SWIPE_THRESHOLD_PX = 48;

const activeCleanups = new WeakMap<Document, () => void>();
const boundLifecycleTargets = new WeakSet<EventTarget>();

function isElementHidden(element: HTMLElement): boolean {
  return (
    element.hidden ||
    element.classList.contains('hidden') ||
    element.hasAttribute('data-filtered-out')
  );
}

function extractPayloadFromTrigger(
  trigger: HTMLButtonElement
): LightboxPayload | null {
  const card = trigger.closest<HTMLElement>(
    '[data-archive-item], [data-story-media]'
  );
  const tData = trigger.dataset;
  const cData = card?.dataset;

  const id = (tData.mediaId ?? cData?.mediaId ?? '').trim();
  const rawType = (
    tData.mediaType ??
    (trigger.hasAttribute('data-video-facade') ? 'video' : undefined) ??
    cData?.type ??
    'image'
  ).trim();
  const type: 'image' | 'video' = rawType === 'video' ? 'video' : 'image';

  const src = (
    tData.lightboxSrc ??
    tData.videoSrc ??
    cData?.lightboxSrc ??
    ''
  ).trim();

  if (!id || !src) {
    return null;
  }

  const srcset =
    (tData.lightboxSrcset ?? cData?.lightboxSrcset ?? '').trim() || undefined;
  const posterSrc =
    (tData.lightboxPoster ?? cData?.lightboxPoster ?? '').trim() || undefined;
  const title =
    (tData.mediaTitle ?? cData?.mediaTitle ?? trigger.textContent ?? '').trim() ||
    'Registro do Arquivo Vivo';
  const alt = (tData.mediaAlt ?? cData?.mediaAlt ?? title).trim();
  const parsedYear = Number(tData.mediaYear ?? cData?.year ?? '0');
  const year = Number.isFinite(parsedYear) ? parsedYear : 0;
  const caption =
    (tData.mediaCaption ?? cData?.mediaCaption ?? '').trim() || undefined;
  const credits =
    (tData.mediaCredits ?? cData?.mediaCredits ?? '').trim() || undefined;
  const instagramUrl =
    (tData.mediaInstagram ?? cData?.mediaInstagram ?? '').trim() || undefined;

  return {
    id,
    type,
    src,
    srcset,
    posterSrc,
    title,
    alt,
    year,
    caption,
    credits,
    instagramUrl,
  };
}

/**
 * Libera imediatamente o buffer de vídeo em dispositivos móveis Android/iOS
 * (pause -> removeAttribute('src') -> load()).
 */
export function releaseVideoMemory(video: HTMLVideoElement | null): void {
  if (!video) {
    return;
  }

  try {
    video.pause();
  } catch {
    // Ambientes sem playback real podem lançar ao chamar pause()
  }

  video.removeAttribute('src');
  video.removeAttribute('poster');

  const sources = video.querySelectorAll('source');
  for (const source of sources) {
    source.remove();
  }

  try {
    video.load();
  } catch {
    // Fallback seguro em ambientes headless sem media engine
  }
}

export function destroyMediaLightbox(root: Document = document): void {
  const cleanup = activeCleanups.get(root);
  if (cleanup) {
    cleanup();
    activeCleanups.delete(root);
  }
}

/**
 * Inicializa o Lightbox acessível (`<dialog aria-modal="true">`) de forma idempotente.
 * Carrega `<video>` sob demanda apenas na abertura, suporta teclado, swipe touch,
 * Web Share API e libera memória ao fechar/trocar ou em `astro:before-swap`.
 */
export function initMediaLightbox(
  root: Document = document,
  win?: Window
): () => void {
  destroyMediaLightbox(root);

  const dialog = root.querySelector<HTMLDialogElement>('[data-media-lightbox]');
  if (!dialog) {
    return () => {};
  }

  const stage = dialog.querySelector<HTMLElement>('[data-lightbox-stage]');
  if (!stage) {
    return () => {};
  }

  const view = win ?? root.defaultView ?? window;
  const controller = new AbortController();
  const { signal } = controller;

  const titleEl = dialog.querySelector<HTMLElement>('[data-lightbox-title]');
  const yearEl = dialog.querySelector<HTMLElement>('[data-lightbox-year]');
  const typeEl = dialog.querySelector<HTMLElement>('[data-lightbox-type]');
  const counterEl = dialog.querySelector<HTMLElement>(
    '[data-lightbox-counter]'
  );
  const captionEl = dialog.querySelector<HTMLElement>(
    '[data-lightbox-caption]'
  );
  const creditsEl = dialog.querySelector<HTMLElement>(
    '[data-lightbox-credits]'
  );
  const instagramEl = dialog.querySelector<HTMLAnchorElement>(
    '[data-lightbox-instagram]'
  );
  const prevBtn = dialog.querySelector<HTMLButtonElement>(
    '[data-lightbox-prev]'
  );
  const nextBtn = dialog.querySelector<HTMLButtonElement>(
    '[data-lightbox-next]'
  );
  const closeBtn = dialog.querySelector<HTMLButtonElement>(
    '[data-lightbox-close]'
  );
  const shareBtn = dialog.querySelector<HTMLButtonElement>(
    '[data-lightbox-share]'
  );
  const liveEl = dialog.querySelector<HTMLElement>('[data-lightbox-live]');
  const toastEl = dialog.querySelector<HTMLElement>('[data-lightbox-toast]');

  let isOpen = false;
  let visibleTriggers: HTMLButtonElement[] = [];
  let currentIndex = -1;
  let currentPayload: LightboxPayload | null = null;
  let lastTrigger: HTMLButtonElement | null = null;
  let touchStartX: number | null = null;
  let touchStartY: number | null = null;

  const getVisibleTriggers = (): HTMLButtonElement[] =>
    Array.from(root.querySelectorAll<HTMLButtonElement>(TRIGGER_SELECTOR)).filter(
      (btn) => {
        const card = btn.closest<HTMLElement>(
          '[data-archive-item], [data-story-media]'
        );
        if (card && isElementHidden(card)) {
          return false;
        }
        return !isElementHidden(btn);
      }
    );

  const clearStage = (): void => {
    const videos = Array.from(
      dialog.querySelectorAll<HTMLVideoElement>('video')
    );
    for (const video of videos) {
      releaseVideoMemory(video);
    }
    stage.replaceChildren();
  };

  const renderItem = (index: number): void => {
    const trigger = visibleTriggers[index];
    if (!trigger) {
      return;
    }

    const payload = extractPayloadFromTrigger(trigger);
    if (!payload) {
      return;
    }

    clearStage();
    currentIndex = index;
    currentPayload = payload;

    if (payload.type === 'video') {
      const video = root.createElement('video');
      video.setAttribute('data-lightbox-video', '');
      video.setAttribute('controls', '');
      video.setAttribute('playsinline', '');
      video.setAttribute('preload', 'metadata');
      video.controls = true;
      video.playsInline = true;
      video.className =
        'max-h-[60dvh] w-full max-w-full rounded-lg bg-asfalto object-contain';
      if (payload.posterSrc) {
        video.setAttribute('poster', payload.posterSrc);
      }
      video.setAttribute('src', payload.src);
      stage.appendChild(video);
    } else {
      const img = root.createElement('img');
      img.setAttribute('data-lightbox-image', '');
      img.setAttribute('src', payload.src);
      if (payload.srcset) {
        img.setAttribute('srcset', payload.srcset);
        img.setAttribute('sizes', '(max-width: 1024px) 96vw, 960px');
      }
      img.setAttribute('alt', payload.alt);
      img.setAttribute('decoding', 'async');
      img.className =
        'max-h-[60dvh] w-auto max-w-full rounded-lg object-contain';
      stage.appendChild(img);
    }

    if (titleEl) {
      titleEl.textContent = payload.title;
    }
    if (yearEl) {
      yearEl.textContent = payload.year > 0 ? String(payload.year) : '';
    }
    if (typeEl) {
      typeEl.textContent = payload.type === 'video' ? 'VÍDEO' : 'FOTO';
    }
    if (counterEl) {
      counterEl.textContent = `${index + 1} / ${visibleTriggers.length}`;
    }

    if (captionEl) {
      if (payload.caption) {
        captionEl.textContent = payload.caption;
        captionEl.hidden = false;
        captionEl.classList.remove('hidden');
      } else {
        captionEl.textContent = '';
        captionEl.hidden = true;
        captionEl.classList.add('hidden');
      }
    }

    if (creditsEl) {
      if (payload.credits) {
        creditsEl.textContent = payload.credits;
        creditsEl.hidden = false;
        creditsEl.classList.remove('hidden');
      } else {
        creditsEl.textContent = '';
        creditsEl.hidden = true;
        creditsEl.classList.add('hidden');
      }
    }

    if (instagramEl) {
      const hasUrl = Boolean(payload.instagramUrl);
      if (hasUrl && payload.instagramUrl) {
        instagramEl.setAttribute('href', payload.instagramUrl);
        instagramEl.setAttribute('target', '_blank');
        instagramEl.setAttribute('rel', 'noopener noreferrer');
      } else {
        instagramEl.removeAttribute('href');
      }
      instagramEl.hidden = !hasUrl;
      instagramEl.classList.toggle('hidden', !hasUrl);
      instagramEl.classList.toggle('inline-flex', hasUrl);
    }

    const disableNav = visibleTriggers.length <= 1;
    if (prevBtn) {
      prevBtn.disabled = disableNav;
    }
    if (nextBtn) {
      nextBtn.disabled = disableNav;
    }
  };

  const openModal = (): void => {
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) {
        try {
          dialog.showModal();
        } catch {
          dialog.setAttribute('open', '');
        }
      }
    } else {
      dialog.setAttribute('open', '');
    }

    // Garantia adicional caso o polyfill/ambiente headless não reflita o atributo open
    if (!dialog.hasAttribute('open')) {
      dialog.setAttribute('open', '');
    }
  };

  const closeLightbox = (restoreFocus: boolean): void => {
    isOpen = false;
    currentIndex = -1;
    currentPayload = null;
    clearStage();

    if (typeof dialog.close === 'function' && dialog.open) {
      try {
        dialog.close();
      } catch {
        dialog.removeAttribute('open');
      }
    }

    if (dialog.hasAttribute('open')) {
      dialog.removeAttribute('open');
    }

    clearShareStatus(toastEl);
    if (liveEl) {
      liveEl.textContent = '';
    }

    const triggerToRestore = lastTrigger;
    lastTrigger = null;

    if (restoreFocus && triggerToRestore && root.contains(triggerToRestore)) {
      triggerToRestore.focus();
    }
  };

  const openFromTrigger = (trigger: HTMLButtonElement): void => {
    visibleTriggers = getVisibleTriggers();
    const index = visibleTriggers.indexOf(trigger);
    if (index < 0) {
      return;
    }

    lastTrigger = trigger;
    renderItem(index);
    openModal();
    isOpen = true;
    closeBtn?.focus();
  };

  const navigate = (delta: 1 | -1): void => {
    if (!isOpen || visibleTriggers.length <= 1) {
      return;
    }

    const nextIndex =
      (currentIndex + delta + visibleTriggers.length) % visibleTriggers.length;
    renderItem(nextIndex);

    if (liveEl && currentPayload) {
      const typeLabel = currentPayload.type === 'video' ? 'Vídeo' : 'Foto';
      const yearSuffix = currentPayload.year ? ` (${currentPayload.year})` : '';
      liveEl.textContent = `${typeLabel} ${nextIndex + 1} de ${visibleTriggers.length}: ${currentPayload.title}${yearSuffix}`;
    }
  };

  const trapFocus = (event: KeyboardEvent): void => {
    const focusables = Array.from(
      dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
    ).filter((el) => !isElementHidden(el));

    if (focusables.length === 0) {
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = root.activeElement as HTMLElement | null;

    if (event.shiftKey) {
      if (!active || active === first || !dialog.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !dialog.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  };

  root.addEventListener(
    'click',
    (event) => {
      const target = event.target as HTMLElement | null;
      const trigger = target?.closest<HTMLButtonElement>(TRIGGER_SELECTOR);
      if (!trigger || dialog.contains(trigger)) {
        return;
      }
      openFromTrigger(trigger);
    },
    { signal }
  );

  closeBtn?.addEventListener(
    'click',
    () => {
      closeLightbox(true);
    },
    { signal }
  );

  prevBtn?.addEventListener(
    'click',
    () => {
      navigate(-1);
    },
    { signal }
  );

  nextBtn?.addEventListener(
    'click',
    () => {
      navigate(1);
    },
    { signal }
  );

  shareBtn?.addEventListener(
    'click',
    () => {
      if (!currentPayload) {
        return;
      }

      const shareUrl = `${view.location.origin}${view.location.pathname}${view.location.search}#${currentPayload.id}`;
      void shareContent(
        {
          title: `${currentPayload.title} — Encontro Cultural de Ouro Branco - Alagoas (${currentPayload.year})`,
          text: currentPayload.caption ?? currentPayload.title,
          url: shareUrl,
        },
        {
          statusElement: toastEl,
          navigatorObj: view.navigator,
        }
      );
    },
    { signal }
  );

  // Clique direto no backdrop (<dialog>) fecha o modal
  dialog.addEventListener(
    'click',
    (event) => {
      if (event.target === dialog && isOpen) {
        closeLightbox(true);
      }
    },
    { signal }
  );

  // Intercepta Escape nativo do <dialog showModal()> para garantir limpeza de memória + foco
  dialog.addEventListener(
    'cancel',
    (event) => {
      event.preventDefault();
      if (isOpen) {
        closeLightbox(true);
      }
    },
    { signal }
  );

  dialog.addEventListener(
    'close',
    () => {
      if (isOpen) {
        closeLightbox(true);
      }
    },
    { signal }
  );

  root.addEventListener(
    'keydown',
    (event: KeyboardEvent) => {
      if (!isOpen) {
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox(true);
      } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        const targetEl =
          event.target &&
          typeof (event.target as Partial<HTMLElement>).closest === 'function'
            ? (event.target as HTMLElement)
            : null;
        if (targetEl?.closest('video, audio, input, textarea, select')) {
          return;
        }
        event.preventDefault();
        navigate(event.key === 'ArrowRight' ? 1 : -1);
      } else if (event.key === 'Tab') {
        trapFocus(event);
      }
    },
    { signal }
  );

  stage.addEventListener(
    'touchstart',
    (event: TouchEvent) => {
      const touch = event.changedTouches?.[0];
      if (!touch) {
        return;
      }
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
    },
    { passive: true, signal }
  );

  stage.addEventListener(
    'touchend',
    (event: TouchEvent) => {
      if (touchStartX === null || touchStartY === null) {
        return;
      }
      const touch = event.changedTouches?.[0];
      if (!touch) {
        touchStartX = null;
        touchStartY = null;
        return;
      }

      const deltaX = touch.clientX - touchStartX;
      const deltaY = touch.clientY - touchStartY;
      touchStartX = null;
      touchStartY = null;

      if (
        Math.abs(deltaX) >= SWIPE_THRESHOLD_PX &&
        Math.abs(deltaX) > Math.abs(deltaY) * 1.2
      ) {
        if (deltaX < 0) {
          navigate(1);
        } else {
          navigate(-1);
        }
      }
    },
    { passive: true, signal }
  );

  const cleanup = (): void => {
    closeLightbox(false);
    controller.abort();
    if (activeCleanups.get(root) === cleanup) {
      activeCleanups.delete(root);
    }
  };

  activeCleanups.set(root, cleanup);

  // Deep-link via hash (#<id>): abre automaticamente se o item estiver visível (sem autoplay em vídeo)
  const rawHash = view.location.hash;
  if (rawHash && rawHash.length > 1) {
    let targetId = rawHash.slice(1);
    try {
      targetId = decodeURIComponent(targetId);
    } catch {
      // Mantém identificador bruto caso o hash tenha sequência inválida
    }
    const hashItem = root.getElementById(targetId);
    if (
      hashItem &&
      (hashItem.hasAttribute('data-archive-item') ||
        hashItem.hasAttribute('data-story-media')) &&
      !isElementHidden(hashItem)
    ) {
      const hashTrigger =
        hashItem.querySelector<HTMLButtonElement>(TRIGGER_SELECTOR);
      if (hashTrigger && !isElementHidden(hashTrigger)) {
        openFromTrigger(hashTrigger);
      }
    }
  }

  return cleanup;
}

export function registerMediaLightboxLifecycle(
  target: Document = document,
  win?: Window
): void {
  if (boundLifecycleTargets.has(target)) {
    return;
  }

  boundLifecycleTargets.add(target);

  target.addEventListener('astro:page-load', () => {
    initMediaLightbox(target, win);
  });

  target.addEventListener('astro:before-swap', () => {
    destroyMediaLightbox(target);
  });
}
