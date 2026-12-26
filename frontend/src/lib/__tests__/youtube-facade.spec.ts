// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import {
  buildYouTubeEmbedUrl,
  destroyYouTubeFacades,
  initYouTubeFacades,
} from '@/lib/youtube-facade';

function mountFacade(attrs: {
  videoId?: string;
  playlistId?: string;
  title: string;
}): HTMLElement {
  document.body.innerHTML = `
    <div
      data-youtube-facade
      ${attrs.videoId ? `data-youtube-video-id="${attrs.videoId}"` : ''}
      ${attrs.playlistId ? `data-youtube-playlist-id="${attrs.playlistId}"` : ''}
      data-youtube-title="${attrs.title}"
    >
      <div data-youtube-facade-stage>
        <button type="button" data-youtube-facade-trigger>Carregar vídeo</button>
      </div>
    </div>
  `;
  return document.querySelector<HTMLElement>('[data-youtube-facade]')!;
}

describe('youtube-facade (zero iframe inicial e carregamento sob demanda)', () => {
  it('constrói URL youtube-nocookie para vídeo único e playlist', () => {
    expect(buildYouTubeEmbedUrl({ videoId: 'XNHV3nAFTew' })).toBe(
      'https://www.youtube-nocookie.com/embed/XNHV3nAFTew?autoplay=1&rel=0'
    );
    expect(buildYouTubeEmbedUrl({ playlistId: 'PLYfD2v0csARw' })).toBe(
      'https://www.youtube-nocookie.com/embed/videoseries?list=PLYfD2v0csARw&autoplay=1&rel=0'
    );
    expect(buildYouTubeEmbedUrl({})).toBeNull();
  });

  it('injeta iframe apenas após clique no trigger de vídeo único', () => {
    const facade = mountFacade({
      videoId: 'XNHV3nAFTew',
      title: 'Apresentação Oficial 1º ECOB (2017)',
    });

    expect(facade.querySelector('iframe')).toBeNull();

    const cleanup = initYouTubeFacades(document);
    try {
      const trigger = facade.querySelector<HTMLButtonElement>(
        '[data-youtube-facade-trigger]'
      )!;
      trigger.click();

      const iframe = facade.querySelector('iframe');
      expect(iframe).not.toBeNull();
      expect(iframe?.getAttribute('src')).toBe(
        'https://www.youtube-nocookie.com/embed/XNHV3nAFTew?autoplay=1&rel=0'
      );
      expect(iframe?.getAttribute('title')).toBe(
        'Apresentação Oficial 1º ECOB (2017)'
      );
      expect(iframe?.getAttribute('allow')).toContain('autoplay');
      expect(iframe?.hasAttribute('allowfullscreen')).toBe(true);
    } finally {
      cleanup();
    }
  });

  it('injeta iframe de playlist sob demanda e remove em destroyYouTubeFacades (ClientRouter)', () => {
    const facade = mountFacade({
      playlistId: 'PLJKi6-29ROP0',
      title: 'Playlist Meet Up Free Step 2019',
    });

    initYouTubeFacades(document);
    // Chamada dupla deve ser idempotente
    initYouTubeFacades(document);

    expect(facade.querySelector('iframe')).toBeNull();

    facade
      .querySelector<HTMLButtonElement>('[data-youtube-facade-trigger]')!
      .click();

    const iframe = facade.querySelector('iframe');
    expect(iframe).not.toBeNull();
    expect(iframe?.getAttribute('src')).toBe(
      'https://www.youtube-nocookie.com/embed/videoseries?list=PLJKi6-29ROP0&autoplay=1&rel=0'
    );

    destroyYouTubeFacades(document);
    expect(facade.querySelector('iframe')).toBeNull();
    // Placeholder restaurado para permitir novo clique se o DOM persistir
    expect(
      facade.querySelector('[data-youtube-facade-trigger]')
    ).not.toBeNull();
  });
});
