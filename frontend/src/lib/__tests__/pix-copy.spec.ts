// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { initPixSupport, registerPixSupportLifecycle } from '@/lib/pix-copy';

describe('SPEC 29 — T2: pix-copy.ts (Botão Pix Copia e Cola R$ 10,00)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('copia o payload Pix R$ 10,00 para navigator.clipboard e anuncia confirmação em aria-live', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock },
    });

    const samplePayload = '00020126420014BR.GOV.BCB.PIX0121viih.torugo@gmail.com520400005303986540510.005802BR';
    document.body.innerHTML = `
      <div data-pix-support="" data-pix-payload="${samplePayload}">
        <button type="button" data-copy-pix-code="">Copiar Pix Copia e Cola (R$ 10,00)</button>
        <p data-pix-feedback="" role="status" aria-live="polite"></p>
      </div>
    `;

    initPixSupport(document);
    initPixSupport(document);

    const button = document.querySelector<HTMLButtonElement>('[data-copy-pix-code]')!;
    const feedback = document.querySelector<HTMLElement>('[data-pix-feedback]')!;

    button.click();
    await Promise.resolve();

    expect(writeTextMock).toHaveBeenCalledTimes(1);
    expect(writeTextMock).toHaveBeenCalledWith(samplePayload);
    expect(feedback.textContent).toBe('Pix Copia e Cola (R$ 10,00) copiado!');
  });

  it('exibe instrução de cópia manual no feedback quando clipboard falha ou está indisponível', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    });

    const samplePayload = '0002015303986540510.006304ABCD';
    document.body.innerHTML = `
      <div data-pix-support="" data-pix-payload="${samplePayload}">
        <button type="button" data-copy-pix-code="">Copiar Pix Copia e Cola (R$ 10,00)</button>
        <p data-pix-feedback="" role="status" aria-live="polite"></p>
      </div>
    `;

    initPixSupport(document);

    const button = document.querySelector<HTMLButtonElement>('[data-copy-pix-code]')!;
    const feedback = document.querySelector<HTMLElement>('[data-pix-feedback]')!;

    button.click();
    await Promise.resolve();

    expect(feedback.textContent).toContain('Copie o código Pix manualmente:');
    expect(feedback.textContent).toContain(samplePayload);
  });

  it('reconecta o botão Pix ao retornar para a Home via evento astro:page-load', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock },
    });

    registerPixSupportLifecycle(document);
    registerPixSupportLifecycle(document);

    const samplePayload = '0002015303986540510.006304EFGH';
    document.body.innerHTML = `
      <div data-pix-support="" data-pix-payload="${samplePayload}">
        <button type="button" data-copy-pix-code="">Copiar Pix Copia e Cola (R$ 10,00)</button>
        <p data-pix-feedback="" role="status" aria-live="polite"></p>
      </div>
    `;

    document.dispatchEvent(new Event('astro:page-load'));

    const button = document.querySelector<HTMLButtonElement>('[data-copy-pix-code]')!;
    const feedback = document.querySelector<HTMLElement>('[data-pix-feedback]')!;

    button.click();
    await Promise.resolve();

    expect(writeTextMock).toHaveBeenCalledTimes(1);
    expect(writeTextMock).toHaveBeenCalledWith(samplePayload);
    expect(feedback.textContent).toBe('Pix Copia e Cola (R$ 10,00) copiado!');
  });
});
