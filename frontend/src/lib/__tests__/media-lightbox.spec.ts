// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  destroyMediaLightbox,
  initMediaLightbox,
  registerMediaLightboxLifecycle,
} from '../media-lightbox';

function mountLightboxFixture() {
  document.body.innerHTML = `
    <section data-archive-root="">
      <div data-archive-grid="">
        <article
          id="2020-foto-01"
          data-archive-item=""
          data-media-id="2020-foto-01"
          data-year="2020"
          data-type="image"
          data-tags="breaking,2vs2"
          data-lightbox-src="/_astro/foto-2020.webp"
          data-media-title="Campeões 1º Lugar Breaking 2vs2"
          data-media-alt="Dupla segurando quadro oficial de primeiro lugar"
          data-media-caption="Registro oficial na quadra"
          data-media-credits="Acervo Comunitário ECOB"
          data-media-instagram="https://www.instagram.com/p/ByfY-owB9oY/"
        >
          <button type="button" data-lightbox-trigger="" aria-label="Ampliar foto: Campeões 1º Lugar Breaking 2vs2">
            Foto 2020
          </button>
        </article>

        <article
          id="2019-vid-01"
          data-archive-item=""
          data-media-id="2019-vid-01"
          data-year="2019"
          data-type="video"
          data-tags="breaking,cypher"
          data-lightbox-src="/media/2019/ig_Byp_W6EBn_O_video.mp4"
          data-lightbox-poster="/_astro/poster-2019.webp"
          data-media-title="Cypher de Breaking — 3º Encontro Cultural"
          data-media-alt="Vídeo de cypher de Breaking no centro da quadra"
          data-media-caption="Cypher oficial 2019"
          data-media-credits="Vídeo por Jhonw Oficial"
          data-media-instagram="https://www.instagram.com/p/Byp_W6EBn_O/"
        >
          <button
            type="button"
            data-video-facade=""
            data-media-id="2019-vid-01"
            data-video-src="/media/2019/ig_Byp_W6EBn_O_video.mp4"
            aria-label="Assistir vídeo: Cypher de Breaking — 3º Encontro Cultural"
          >
            Vídeo 2019
          </button>
        </article>

        <article
          id="2018-hidden-item"
          data-archive-item=""
          data-media-id="2018-hidden-item"
          data-year="2018"
          data-type="image"
          data-tags="kids"
          data-lightbox-src="/_astro/hidden-2018.webp"
          data-media-title="Item Oculto por Filtro"
          data-media-alt="Item que deve ser ignorado na navegação quando filtrado"
          hidden
          class="hidden"
          data-filtered-out="true"
        >
          <button type="button" data-lightbox-trigger="">Oculto</button>
        </article>

        <article
          id="2017-foto-01"
          data-archive-item=""
          data-media-id="2017-foto-01"
          data-year="2017"
          data-type="image"
          data-tags="comunidade"
          data-lightbox-src="/_astro/foto-2017.webp"
          data-media-title="Primeira Formação da Turma 2017"
          data-media-alt="Turma reunida na quadra coberta em 2017"
          data-media-caption=""
          data-media-credits=""
          data-media-instagram=""
        >
          <button type="button" data-lightbox-trigger="" aria-label="Ampliar foto: Primeira Formação da Turma 2017">
            Foto 2017
          </button>
        </article>
      </div>
    </section>

    <dialog id="media-lightbox" data-media-lightbox="" aria-modal="true" aria-labelledby="media-lightbox-title">
      <div data-lightbox-surface="">
        <div>
          <span data-lightbox-year=""></span>
          <span data-lightbox-type=""></span>
          <span data-lightbox-counter=""></span>
          <button type="button" data-lightbox-share="">Compartilhar</button>
          <button type="button" data-lightbox-close="" aria-label="Fechar visualizador">Fechar</button>
        </div>

        <div data-lightbox-stage=""></div>

        <div>
          <h2 id="media-lightbox-title" data-lightbox-title="">Registro do Arquivo Vivo</h2>
          <p data-lightbox-caption="" hidden class="hidden"></p>
          <p data-lightbox-credits="" hidden class="hidden"></p>
          <a data-lightbox-instagram="" hidden class="hidden" target="_blank" rel="noopener noreferrer">
            Ver post original no Instagram
          </a>
          <div>
            <button type="button" data-lightbox-prev="" aria-label="Registro anterior">Anterior</button>
            <button type="button" data-lightbox-next="" aria-label="Próximo registro">Próximo</button>
          </div>
        </div>

        <div data-lightbox-toast="" role="status" aria-live="polite" aria-atomic="true" hidden class="hidden"></div>
      </div>
    </dialog>
  `;

  return {
    dialog: document.querySelector<HTMLDialogElement>('[data-media-lightbox]')!,
    stage: document.querySelector<HTMLElement>('[data-lightbox-stage]')!,
    title: document.querySelector<HTMLElement>('[data-lightbox-title]')!,
    year: document.querySelector<HTMLElement>('[data-lightbox-year]')!,
    caption: document.querySelector<HTMLElement>('[data-lightbox-caption]')!,
    credits: document.querySelector<HTMLElement>('[data-lightbox-credits]')!,
    instagram: document.querySelector<HTMLAnchorElement>('[data-lightbox-instagram]')!,
    counter: document.querySelector<HTMLElement>('[data-lightbox-counter]')!,
    prevBtn: document.querySelector<HTMLButtonElement>('[data-lightbox-prev]')!,
    nextBtn: document.querySelector<HTMLButtonElement>('[data-lightbox-next]')!,
    closeBtn: document.querySelector<HTMLButtonElement>('[data-lightbox-close]')!,
    shareBtn: document.querySelector<HTMLButtonElement>('[data-lightbox-share]')!,
    toast: document.querySelector<HTMLElement>('[data-lightbox-toast]')!,
    photoTrigger: document.querySelector<HTMLButtonElement>(
      '[data-media-id="2020-foto-01"] button'
    )!,
    videoTrigger: document.querySelector<HTMLButtonElement>(
      '[data-media-id="2019-vid-01"] button'
    )!,
    photo2017Trigger: document.querySelector<HTMLButtonElement>(
      '[data-media-id="2017-foto-01"] button'
    )!,
  };
}

describe('SPEC 06 — T2: media-lightbox.ts (R5, R6, E3, I2)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    destroyMediaLightbox(document);
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('abre foto no <dialog aria-modal="true"> com imagem, título, ano, legenda, créditos e link Instagram seguro (R5)', () => {
    const { dialog, stage, title, year, caption, credits, instagram, counter, photoTrigger } =
      mountLightboxFixture();

    initMediaLightbox(document, window);

    expect(dialog.querySelector('video')).toBeNull();
    expect(dialog.hasAttribute('open')).toBe(false);

    photoTrigger.click();

    expect(dialog.hasAttribute('open')).toBe(true);
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-labelledby')).toBe('media-lightbox-title');

    const img = stage.querySelector<HTMLImageElement>('img');
    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toBe('/_astro/foto-2020.webp');
    expect(img?.getAttribute('alt')).toBe('Dupla segurando quadro oficial de primeiro lugar');
    expect(stage.querySelector('video')).toBeNull();

    expect(title.textContent).toBe('Campeões 1º Lugar Breaking 2vs2');
    expect(year.textContent).toContain('2020');
    expect(counter.textContent).toBe('1 / 3');
    expect(caption.hidden).toBe(false);
    expect(caption.textContent).toBe('Registro oficial na quadra');
    expect(credits.hidden).toBe(false);
    expect(credits.textContent).toBe('Acervo Comunitário ECOB');
    expect(instagram.hidden).toBe(false);
    expect(instagram.getAttribute('href')).toBe('https://www.instagram.com/p/ByfY-owB9oY/');
    expect(instagram.getAttribute('target')).toBe('_blank');
    expect(instagram.getAttribute('rel')).toContain('noopener');
    expect(instagram.getAttribute('rel')).toContain('noreferrer');
  });

  it('cria <video controls playsinline preload="metadata"> com src MP4 SOMENTE ao abrir vídeo (R5, E3, I1)', () => {
    const { dialog, stage, title, videoTrigger } = mountLightboxFixture();

    initMediaLightbox(document, window);

    // Zero <video> antes de abrir
    expect(document.querySelectorAll('video')).toHaveLength(0);

    videoTrigger.click();

    expect(dialog.hasAttribute('open')).toBe(true);
    expect(title.textContent).toBe('Cypher de Breaking — 3º Encontro Cultural');

    const video = stage.querySelector<HTMLVideoElement>('video');
    expect(video).not.toBeNull();
    expect(video?.hasAttribute('controls')).toBe(true);
    expect(video?.hasAttribute('playsinline')).toBe(true);
    expect(video?.getAttribute('preload')).toBe('metadata');
    expect(video?.getAttribute('poster')).toBe('/_astro/poster-2019.webp');
    expect(video?.getAttribute('src')).toBe('/media/2019/ig_Byp_W6EBn_O_video.mp4');
  });

  it('navega com ArrowRight/ArrowLeft pulando itens filtrados e libera memória do vídeo ao trocar de item (R5, R6, I2)', () => {
    const { stage, title, counter, videoTrigger } = mountLightboxFixture();

    initMediaLightbox(document, window);

    videoTrigger.click();
    expect(counter.textContent).toBe('2 / 3');

    const video = stage.querySelector<HTMLVideoElement>('video')!;
    const pauseSpy = vi.spyOn(video, 'pause').mockImplementation(() => {});
    const removeAttrSpy = vi.spyOn(video, 'removeAttribute');
    const loadSpy = vi.spyOn(video, 'load').mockImplementation(() => {});

    // ArrowRight vai do item 2 (2019 vídeo) direto para o item 3 (2017 foto), pulando o item oculto de 2018!
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));

    expect(pauseSpy).toHaveBeenCalledTimes(1);
    expect(removeAttrSpy).toHaveBeenCalledWith('src');
    expect(loadSpy).toHaveBeenCalledTimes(1);
    expect(video.hasAttribute('src')).toBe(false);
    expect(stage.querySelector('video')).toBeNull();

    expect(title.textContent).toBe('Primeira Formação da Turma 2017');
    expect(counter.textContent).toBe('3 / 3');

    // ArrowLeft volta para o vídeo de 2019
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(title.textContent).toBe('Cypher de Breaking — 3º Encontro Cultural');
    expect(stage.querySelector('video')?.getAttribute('src')).toBe(
      '/media/2019/ig_Byp_W6EBn_O_video.mp4'
    );
  });

  it('fecha com Escape, executa pause() + removeAttribute("src") + load() no vídeo e restaura foco ao gatilho original (R5, R6, E3, I2)', () => {
    const { dialog, stage, videoTrigger } = mountLightboxFixture();

    initMediaLightbox(document, window);

    videoTrigger.focus();
    videoTrigger.click();

    const video = stage.querySelector<HTMLVideoElement>('video')!;
    const pauseSpy = vi.spyOn(video, 'pause').mockImplementation(() => {});
    const removeAttrSpy = vi.spyOn(video, 'removeAttribute');
    const loadSpy = vi.spyOn(video, 'load').mockImplementation(() => {});

    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    );

    expect(pauseSpy).toHaveBeenCalledTimes(1);
    expect(removeAttrSpy).toHaveBeenCalledWith('src');
    expect(loadSpy).toHaveBeenCalledTimes(1);
    expect(video.hasAttribute('src')).toBe(false);
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(document.activeElement).toBe(videoTrigger);
  });

  it('suporta swipe horizontal em telas touch e fechamento ao clicar no backdrop (R5)', () => {
    const { dialog, stage, title, photoTrigger } = mountLightboxFixture();

    initMediaLightbox(document, window);
    photoTrigger.click();
    expect(title.textContent).toBe('Campeões 1º Lugar Breaking 2vs2');

    // Swipe para a esquerda (próximo item)
    const touchStart = new Event('touchstart', { bubbles: true }) as unknown as TouchEvent;
    Object.defineProperty(touchStart, 'changedTouches', {
      value: [{ clientX: 260, clientY: 200 }],
    });
    const touchEnd = new Event('touchend', { bubbles: true }) as unknown as TouchEvent;
    Object.defineProperty(touchEnd, 'changedTouches', {
      value: [{ clientX: 120, clientY: 205 }],
    });

    stage.dispatchEvent(touchStart);
    stage.dispatchEvent(touchEnd);
    expect(title.textContent).toBe('Cypher de Breaking — 3º Encontro Cultural');

    // Clique direto no backdrop (<dialog>) fecha o modal
    dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(dialog.hasAttribute('open')).toBe(false);
  });

  it('para vídeo e limpa src/listeners em astro:before-swap sem vazar memória (R6, I2)', () => {
    registerMediaLightboxLifecycle(document, window);
    registerMediaLightboxLifecycle(document, window);

    const { dialog, stage, videoTrigger } = mountLightboxFixture();
    document.dispatchEvent(new Event('astro:page-load'));

    videoTrigger.click();
    const video = stage.querySelector<HTMLVideoElement>('video')!;
    const pauseSpy = vi.spyOn(video, 'pause').mockImplementation(() => {});
    const removeAttrSpy = vi.spyOn(video, 'removeAttribute');
    const loadSpy = vi.spyOn(video, 'load').mockImplementation(() => {});

    document.dispatchEvent(new Event('astro:before-swap'));

    expect(pauseSpy).toHaveBeenCalledTimes(1);
    expect(removeAttrSpy).toHaveBeenCalledWith('src');
    expect(loadSpy).toHaveBeenCalledTimes(1);
    expect(video.hasAttribute('src')).toBe(false);
    expect(dialog.hasAttribute('open')).toBe(false);
  });

  it('aciona botão Compartilhar no Lightbox usando fallback clipboard + toast role="status" e invoca showModal() quando disponível (R5, R7, E4)', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: undefined,
    });
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock },
    });

    const { dialog, shareBtn, toast, photoTrigger } = mountLightboxFixture();
    const showModalMock = vi.fn(() => {
      dialog.setAttribute('open', '');
    });
    dialog.showModal = showModalMock;

    initMediaLightbox(document, window);

    photoTrigger.click();
    expect(showModalMock).toHaveBeenCalledTimes(1);

    shareBtn.click();
    await Promise.resolve();

    expect(writeTextMock).toHaveBeenCalledWith(expect.stringContaining('#2020-foto-01'));
    expect(toast.getAttribute('role')).toBe('status');
    expect(toast.textContent).toBe('Link copiado!');
    expect(toast.hidden).toBe(false);
  });
});
