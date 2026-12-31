export interface YouTubeEmbedParams {
  videoId?: string;
  playlistId?: string;
}

const activeCleanups = new WeakMap<Document, () => void>();
const boundLifecycleTargets = new WeakSet<EventTarget>();

export function buildYouTubeEmbedUrl({
  videoId,
  playlistId,
}: YouTubeEmbedParams): string | null {
  const cleanPlaylist = playlistId?.trim();
  if (cleanPlaylist) {
    return `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(cleanPlaylist)}&autoplay=1&rel=0`;
  }

  const cleanVideo = videoId?.trim();
  if (cleanVideo) {
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(cleanVideo)}?autoplay=1&rel=0`;
  }

  return null;
}

export function destroyYouTubeFacades(root: Document = document): void {
  const cleanup = activeCleanups.get(root);
  if (cleanup) {
    cleanup();
    activeCleanups.delete(root);
  }
}

/**
 * Inicializa fachadas do YouTube de forma idempotente.
 * Mantém ZERO <iframe> no HTML inicial e carrega youtube-nocookie.com apenas após clique.
 */
export function initYouTubeFacades(root: Document = document): () => void {
  destroyYouTubeFacades(root);

  const controller = new AbortController();
  const { signal } = controller;
  const restoredSnapshots: Array<{ stage: HTMLElement; nodes: Node[] }> = [];

  root.addEventListener(
    'click',
    (event) => {
      const target = event.target as HTMLElement | null;
      const trigger = target?.closest<HTMLButtonElement>(
        '[data-youtube-facade-trigger]'
      );
      if (!trigger) {
        return;
      }

      const facade = trigger.closest<HTMLElement>('[data-youtube-facade]');
      if (!facade) {
        return;
      }

      const stage = facade.querySelector<HTMLElement>(
        '[data-youtube-facade-stage]'
      );
      if (!stage || stage.querySelector('iframe')) {
        return;
      }

      const embedUrl = buildYouTubeEmbedUrl({
        videoId: facade.dataset.youtubeVideoId,
        playlistId: facade.dataset.youtubePlaylistId,
      });
      if (!embedUrl) {
        return;
      }

      const title =
        facade.dataset.youtubeTitle?.trim() ||
        'Vídeo do YouTube — Encontro Cultural de Ouro Branco - Alagoas';

      const snapshot = Array.from(stage.childNodes).map((node) =>
        node.cloneNode(true)
      );
      restoredSnapshots.push({ stage, nodes: snapshot });

      const iframe = root.createElement('iframe');
      iframe.setAttribute('src', embedUrl);
      iframe.setAttribute('title', title);
      iframe.setAttribute(
        'allow',
        'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
      );
      iframe.setAttribute('allowfullscreen', '');
      iframe.setAttribute('loading', 'lazy');
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      iframe.className = 'h-full w-full border-0';

      stage.replaceChildren(iframe);
      iframe.focus();
    },
    { signal }
  );

  const cleanup = (): void => {
    for (const { stage, nodes } of restoredSnapshots) {
      for (const iframe of Array.from(stage.querySelectorAll('iframe'))) {
        iframe.removeAttribute('src');
      }
      if (root.contains(stage)) {
        stage.replaceChildren(...nodes);
      } else {
        stage.replaceChildren();
      }
    }
    restoredSnapshots.length = 0;
    controller.abort();
    if (activeCleanups.get(root) === cleanup) {
      activeCleanups.delete(root);
    }
  };

  activeCleanups.set(root, cleanup);
  return cleanup;
}

export function registerYouTubeFacadeLifecycle(
  target: Document = document
): void {
  if (boundLifecycleTargets.has(target)) {
    return;
  }

  boundLifecycleTargets.add(target);

  target.addEventListener('astro:page-load', () => {
    initYouTubeFacades(target);
  });

  target.addEventListener('astro:before-swap', () => {
    destroyYouTubeFacades(target);
  });
}
