const boundDocuments = new WeakSet<Document>();

/**
 * Conecta o botão de cópia do Pix Copia e Cola (R$ 10,00) com feedback acessível.
 */
export function initPixSupport(rootDoc: Document = document): void {
  const root = rootDoc.querySelector<HTMLElement>('[data-pix-support]');
  if (!root || root.dataset.pixBound === 'true') return;
  root.dataset.pixBound = 'true';

  const pixPayload = root.dataset.pixPayload ?? '';
  const feedback = root.querySelector<HTMLElement>('[data-pix-feedback]');
  const copyCodeBtn = root.querySelector<HTMLButtonElement>('[data-copy-pix-code]');

  copyCodeBtn?.addEventListener('click', async () => {
    if (!pixPayload) return;

    const clipboard = rootDoc.defaultView?.navigator?.clipboard ?? navigator?.clipboard;
    if (!clipboard?.writeText) {
      if (feedback) {
        feedback.textContent = `Copie o código Pix manualmente: ${pixPayload}`;
      }
      return;
    }

    try {
      await clipboard.writeText(pixPayload);
      if (feedback) {
        feedback.textContent = 'Pix Copia e Cola (R$ 10,00) copiado!';
      }
    } catch {
      if (feedback) {
        feedback.textContent = `Copie o código Pix manualmente: ${pixPayload}`;
      }
    }
  });
}

/**
 * Reaplica a ligação do botão Pix após navegações via Astro ClientRouter (astro:page-load).
 */
export function registerPixSupportLifecycle(rootDoc: Document = document): void {
  if (boundDocuments.has(rootDoc)) return;
  boundDocuments.add(rootDoc);

  rootDoc.addEventListener('astro:page-load', () => {
    initPixSupport(rootDoc);
  });
}
