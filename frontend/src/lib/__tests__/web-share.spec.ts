// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  destroyShareTriggers,
  initShareTriggers,
  registerShareTriggersLifecycle,
  shareContent,
} from '../web-share';

describe('SPEC 06 — T3: web-share.ts (R7, E4)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = '';
  });

  afterEach(() => {
    destroyShareTriggers(document);
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('invoca navigator.share quando disponível e retorna { method: "native", success: true } (R7)', async () => {
    const shareMock = vi.fn().mockResolvedValue(undefined);
    const fakeNav = { share: shareMock } as unknown as Navigator;

    const result = await shareContent(
      {
        title: 'ECOB 2019 — Arquivo Vivo',
        text: 'Confira os registros do 3º Encontro Cultural de Ouro Branco',
        url: 'https://encontroculturalob.com.br/acervo/2019',
      },
      { navigatorObj: fakeNav }
    );

    expect(shareMock).toHaveBeenCalledWith({
      title: 'ECOB 2019 — Arquivo Vivo',
      text: 'Confira os registros do 3º Encontro Cultural de Ouro Branco',
      url: 'https://encontroculturalob.com.br/acervo/2019',
    });
    expect(result).toEqual({ method: 'native', success: true });
  });

  it('trata AbortError de navigator.share silenciosamente sem acionar fallback de clipboard (R7)', async () => {
    const abortError = new DOMException('Share cancelled', 'AbortError');
    const shareMock = vi.fn().mockRejectedValue(abortError);
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    const fakeNav = {
      share: shareMock,
      clipboard: { writeText: writeTextMock },
    } as unknown as Navigator;

    const statusEl = document.createElement('div');
    statusEl.setAttribute('role', 'status');
    statusEl.hidden = true;
    document.body.appendChild(statusEl);

    const result = await shareContent(
      {
        title: 'ECOB 2019',
        url: 'https://encontroculturalob.com.br/acervo/2019',
      },
      { navigatorObj: fakeNav, statusElement: statusEl }
    );

    expect(result).toEqual({ method: 'native', success: false });
    expect(writeTextMock).not.toHaveBeenCalled();
    expect(statusEl.textContent).toBe('');
    expect(statusEl.hidden).toBe(true);
  });

  it('faz fallback para navigator.clipboard.writeText em desktop sem navigator.share e anuncia "Link copiado!" em role="status" sem display:none (R7, E4, SPEC 12 R5)', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    const fakeNav = {
      clipboard: { writeText: writeTextMock },
    } as unknown as Navigator;

    const statusEl = document.createElement('div');
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('aria-live', 'polite');
    statusEl.classList.add('opacity-0', 'pointer-events-none', 'sr-only');
    document.body.appendChild(statusEl);

    const result = await shareContent(
      {
        title: 'ECOB 2019',
        url: 'https://encontroculturalob.com.br/acervo?ano=2019&tipo=video',
      },
      { navigatorObj: fakeNav, statusElement: statusEl, hideDelayMs: 3000 }
    );

    expect(writeTextMock).toHaveBeenCalledWith(
      'https://encontroculturalob.com.br/acervo?ano=2019&tipo=video'
    );
    expect(result).toEqual({ method: 'clipboard', success: true });
    expect(statusEl.hidden).toBe(false);
    expect(statusEl.classList.contains('hidden')).toBe(false);
    expect(statusEl.classList.contains('opacity-100')).toBe(true);
    expect(statusEl.classList.contains('opacity-0')).toBe(false);
    expect(statusEl.classList.contains('sr-only')).toBe(false);
    expect(statusEl.textContent).toBe('Link copiado!');

    vi.advanceTimersByTime(3100);
    // SPEC 12 (R5): nunca oculta live region com hidden/display:none
    expect(statusEl.hidden).toBe(false);
    expect(statusEl.classList.contains('hidden')).toBe(false);
    expect(statusEl.classList.contains('opacity-0')).toBe(true);
    expect(statusEl.classList.contains('pointer-events-none')).toBe(true);
    expect(statusEl.textContent).toBe('');
  });

  it('SPEC 12 (R5): retorna { method: "unsupported", success: false } e anuncia mensagem amigável quando share e clipboard estão ausentes', async () => {
    const statusEl = document.createElement('div');
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('aria-live', 'polite');
    statusEl.classList.add('opacity-0', 'pointer-events-none', 'sr-only');
    document.body.appendChild(statusEl);

    const result = await shareContent(
      {
        title: 'ECOB',
        url: 'https://encontroculturalob.com.br/acervo',
      },
      { navigatorObj: {} as Navigator, statusElement: statusEl, hideDelayMs: 3000 }
    );

    expect(result).toEqual({ method: 'unsupported', success: false });
    expect(statusEl.textContent).toBe('Copie o link na barra de endereço.');
    expect(statusEl.hidden).toBe(false);
    expect(statusEl.classList.contains('opacity-100')).toBe(true);
  });

  it('conecta botões declarativos [data-share-trigger] de forma idempotente e limpa listeners e setTimeout pendentes em astro:before-swap (R7, SPEC 12 R5)', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: undefined,
    });
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock },
    });

    document.body.innerHTML = `
      <div>
        <button
          type="button"
          data-share-trigger=""
          data-share-title="3º Encontro Cultural de Ouro Branco (2019)"
          data-share-text="Confira os registros de 2019"
          data-share-url="/acervo/2019"
        >
          Compartilhar
        </button>
        <span data-share-status="" role="status" aria-live="polite" class="sr-only pointer-events-none opacity-0"></span>
      </div>
    `;

    registerShareTriggersLifecycle(document, window);
    registerShareTriggersLifecycle(document, window);
    initShareTriggers(document, window);
    initShareTriggers(document, window);

    const btn = document.querySelector<HTMLButtonElement>('[data-share-trigger]')!;
    const statusEl = document.querySelector<HTMLElement>('[data-share-status]')!;

    btn.click();
    await Promise.resolve();

    expect(writeTextMock).toHaveBeenCalledTimes(1);
    expect(writeTextMock).toHaveBeenCalledWith(expect.stringContaining('/acervo/2019'));
    expect(statusEl.textContent).toBe('Link copiado!');
    expect(statusEl.hidden).toBe(false);
    expect(statusEl.classList.contains('opacity-100')).toBe(true);

    // Verifica que destroyShareTriggers limpa setTimeout pendentes sem disparar callback depois do swap
    const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout');
    document.dispatchEvent(new Event('astro:before-swap'));
    expect(clearTimeoutSpy).toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);

    writeTextMock.mockClear();

    btn.click();
    await Promise.resolve();
    expect(writeTextMock).not.toHaveBeenCalled();
  });
});
