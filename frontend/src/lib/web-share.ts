export interface SharePayload {
  title: string;
  text?: string;
  url: string;
}

export interface ShareResult {
  method: 'native' | 'clipboard' | 'unsupported';
  success: boolean;
}

export interface ShareOptions {
  statusElement?: HTMLElement | null;
  fallbackMessage?: string;
  unsupportedMessage?: string;
  hideDelayMs?: number;
  navigatorObj?: Navigator;
}

export const UNSUPPORTED_SHARE_MESSAGE =
  'Copie o link na barra de endereço.';

const activeCleanups = new WeakMap<Document, () => void>();
const boundLifecycleTargets = new WeakSet<EventTarget>();
const activeStatusTimers = new Map<HTMLElement, ReturnType<typeof setTimeout>>();

function isAbortError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }
  const errName = (error as { name?: unknown }).name;
  return errName === 'AbortError';
}

export function clearShareStatus(
  statusElement: HTMLElement | null | undefined
): void {
  if (!statusElement) {
    return;
  }

  const previousTimer = activeStatusTimers.get(statusElement);
  if (previousTimer !== undefined) {
    clearTimeout(previousTimer);
    activeStatusTimers.delete(statusElement);
  }

  statusElement.hidden = false;
  statusElement.classList.remove('hidden', 'opacity-100');
  statusElement.classList.add('opacity-0', 'pointer-events-none', 'sr-only');
  statusElement.removeAttribute('data-visible');
  statusElement.textContent = '';
}

export function announceShareStatus(
  statusElement: HTMLElement | null | undefined,
  message: string,
  hideDelayMs = 3500
): void {
  if (!statusElement) {
    return;
  }

  const previousTimer = activeStatusTimers.get(statusElement);
  if (previousTimer !== undefined) {
    clearTimeout(previousTimer);
    activeStatusTimers.delete(statusElement);
  }

  statusElement.hidden = false;
  statusElement.classList.remove(
    'hidden',
    'opacity-0',
    'pointer-events-none',
    'sr-only'
  );
  statusElement.classList.add('opacity-100');
  statusElement.setAttribute('data-visible', 'true');
  statusElement.textContent = message;

  if (hideDelayMs > 0) {
    const timer = setTimeout(() => {
      clearShareStatus(statusElement);
    }, hideDelayMs);
    activeStatusTimers.set(statusElement, timer);
  }
}

/**
 * Compartilha um conteúdo via Web Share API nativa (`navigator.share`)
 * com fallback acessível para área de transferência (`navigator.clipboard.writeText`).
 * Trata `AbortError` silenciosamente quando o usuário cancela a folha de compartilhamento.
 */
export async function shareContent(
  payload: SharePayload,
  options: ShareOptions = {}
): Promise<ShareResult> {
  const nav =
    options.navigatorObj ??
    (typeof navigator !== 'undefined' ? navigator : undefined);

  if (nav && typeof nav.share === 'function') {
    try {
      await nav.share({
        title: payload.title,
        text: payload.text,
        url: payload.url,
      });
      return { method: 'native', success: true };
    } catch (error) {
      if (isAbortError(error)) {
        return { method: 'native', success: false };
      }
    }
  }

  if (nav?.clipboard && typeof nav.clipboard.writeText === 'function') {
    try {
      await nav.clipboard.writeText(payload.url);
      announceShareStatus(
        options.statusElement,
        options.fallbackMessage ?? 'Link copiado!',
        options.hideDelayMs
      );
      return { method: 'clipboard', success: true };
    } catch {
      announceShareStatus(
        options.statusElement,
        options.unsupportedMessage ?? UNSUPPORTED_SHARE_MESSAGE,
        options.hideDelayMs
      );
      return { method: 'unsupported', success: false };
    }
  }

  announceShareStatus(
    options.statusElement,
    options.unsupportedMessage ?? UNSUPPORTED_SHARE_MESSAGE,
    options.hideDelayMs
  );
  return { method: 'unsupported', success: false };
}

export function destroyShareTriggers(root: Document = document): void {
  const cleanup = activeCleanups.get(root);
  if (cleanup) {
    cleanup();
    activeCleanups.delete(root);
  }

  for (const [statusEl, timer] of Array.from(activeStatusTimers.entries())) {
    if (statusEl.ownerDocument === root || root.contains(statusEl)) {
      clearTimeout(timer);
      activeStatusTimers.delete(statusEl);
      clearShareStatus(statusEl);
    }
  }
}

/**
 * Inicializa botões declarativos `[data-share-trigger]` de forma idempotente.
 */
export function initShareTriggers(
  root: Document = document,
  win?: Window
): () => void {
  destroyShareTriggers(root);

  const triggers = Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-share-trigger]')
  );

  if (triggers.length === 0) {
    return () => {};
  }

  const view = win ?? root.defaultView ?? window;
  const controller = new AbortController();
  const { signal } = controller;

  for (const trigger of triggers) {
    trigger.addEventListener(
      'click',
      () => {
        const title =
          trigger.dataset.shareTitle?.trim() ||
          root.title ||
          'ECOB — Encontro Cultural de Ouro Branco - AL';
        const text = trigger.dataset.shareText?.trim() || undefined;
        const rawUrl = trigger.dataset.shareUrl?.trim();
        const resolvedUrl = rawUrl
          ? new URL(rawUrl, view.location.href).toString()
          : view.location.href;

        const targetSelector = trigger.dataset.shareStatusTarget?.trim();
        const statusElement =
          (targetSelector
            ? root.querySelector<HTMLElement>(targetSelector)
            : null) ??
          trigger.parentElement?.querySelector<HTMLElement>(
            '[data-share-status]'
          ) ??
          root.querySelector<HTMLElement>('[data-share-status]');

        void shareContent(
          { title, text, url: resolvedUrl },
          {
            statusElement,
            navigatorObj: view.navigator,
          }
        );
      },
      { signal }
    );
  }

  const cleanup = (): void => {
    controller.abort();
    if (activeCleanups.get(root) === cleanup) {
      activeCleanups.delete(root);
    }
  };

  activeCleanups.set(root, cleanup);
  return cleanup;
}

export function registerShareTriggersLifecycle(
  target: Document = document,
  win?: Window
): void {
  if (boundLifecycleTargets.has(target)) {
    return;
  }

  boundLifecycleTargets.add(target);

  target.addEventListener('astro:page-load', () => {
    initShareTriggers(target, win);
  });

  target.addEventListener('astro:before-swap', () => {
    destroyShareTriggers(target);
  });
}
