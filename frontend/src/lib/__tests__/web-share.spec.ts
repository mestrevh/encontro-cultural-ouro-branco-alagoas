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

  it('faz fallback para navigator.clipboard.writeText em desktop sem navigator.share e anuncia "Link copiado!" em role="status" (R7, E4)', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    const fakeNav = {
      clipboard: { writeText: writeTextMock },
    } as unknown as Navigator;

    const statusEl = document.createElement('div');
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('aria-live', 'polite');
    statusEl.hidden = true;
    statusEl.classList.add('hidden');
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
    expect(statusEl.textContent).toBe('Link copiado!');

    vi.advanceTimersByTime(3100);
    expect(statusEl.hidden).toBe(true);
  });

  it('retorna { method: "unsupported", success: false } quando share e clipboard estão ausentes', async () => {
    const result = await shareContent(
      {
        title: 'ECOB',
        url: 'https://encontroculturalob.com.br/acervo',
      },
      { navigatorObj: {} as Navigator }
    );

    expect(result).toEqual({ method: 'unsupported', success: false });
  });

  it('conecta botões declarativos [data-share-trigger] de forma idempotente e limpa em astro:before-swap (R7)', async () => {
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
        <span data-share-status="" role="status" aria-live="polite" hidden class="hidden"></span>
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

    document.dispatchEvent(new Event('astro:before-swap'));
    writeTextMock.mockClear();

    btn.click();
    await Promise.resolve();
    expect(writeTextMock).not.toHaveBeenCalled();
  });
});
