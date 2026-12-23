// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  destroyMobileDrawer,
  initMobileDrawer,
  registerMobileDrawerLifecycle,
} from '../mobile-drawer';

function mountDrawerFixture(): {
  trigger: HTMLButtonElement;
  drawer: HTMLElement;
  closeButton: HTMLButtonElement;
  navLink: HTMLAnchorElement;
} {
  document.body.innerHTML = `
    <header>
      <button
        type="button"
        id="mobile-menu-btn"
        data-mobile-menu-trigger
        aria-controls="mobile-menu"
        aria-expanded="false"
        aria-label="Abrir menu"
      >
        Menu
      </button>
      <div
        id="mobile-menu"
        data-mobile-menu-drawer
        hidden
        aria-hidden="true"
        class="hidden"
      >
        <button
          type="button"
          data-mobile-menu-close
          aria-label="Fechar menu"
        >
          Fechar
        </button>
        <nav aria-label="Menu mobile">
          <a href="/">Início</a>
          <a href="/acervo">Acervo</a>
        </nav>
      </div>
    </header>
  `;

  return {
    trigger: document.querySelector<HTMLButtonElement>('[data-mobile-menu-trigger]')!,
    drawer: document.querySelector<HTMLElement>('[data-mobile-menu-drawer]')!,
    closeButton: document.querySelector<HTMLButtonElement>('[data-mobile-menu-close]')!,
    navLink: document.querySelector<HTMLAnchorElement>('[data-mobile-menu-drawer] a[href="/acervo"]')!,
  };
}

describe('SPEC 03 — T3: mobile-drawer.ts (R4, E3, I3)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    destroyMobileDrawer(document);
    document.body.innerHTML = '';
  });

  it('abre e fecha o drawer ao clicar no botão gatilho atualizando aria-expanded e hidden (R4)', () => {
    const { trigger, drawer } = mountDrawerFixture();
    initMobileDrawer(document);

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(drawer.hasAttribute('hidden')).toBe(true);
    expect(drawer.getAttribute('aria-hidden')).toBe('true');

    trigger.click();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-label')).toBe('Fechar menu');
    expect(drawer.hasAttribute('hidden')).toBe(false);
    expect(drawer.getAttribute('aria-hidden')).toBe('false');
    expect(drawer.classList.contains('hidden')).toBe(false);

    trigger.click();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-label')).toBe('Abrir menu');
    expect(drawer.hasAttribute('hidden')).toBe(true);
    expect(drawer.getAttribute('aria-hidden')).toBe('true');
    expect(drawer.classList.contains('hidden')).toBe(true);
  });

  it('fecha ao pressionar Escape, atualiza aria-expanded para false e restaura foco ao botão gatilho (R4, E3)', () => {
    const { trigger, drawer, navLink } = mountDrawerFixture();
    initMobileDrawer(document);

    trigger.click();
    navLink.focus();
    expect(document.activeElement).toBe(navLink);

    const escapeEvent = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });
    document.dispatchEvent(escapeEvent);

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(drawer.hasAttribute('hidden')).toBe(true);
    expect(document.activeElement).toBe(trigger);
  });

  it('fecha ao clicar em um link de navegação interno ou no botão de fechar (R4)', () => {
    const { trigger, drawer, closeButton, navLink } = mountDrawerFixture();
    initMobileDrawer(document);

    // Clique em link fecha drawer
    trigger.click();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    navLink.addEventListener('click', (event) => event.preventDefault());
    navLink.click();

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(drawer.hasAttribute('hidden')).toBe(true);

    // Clique no botão de fechar restaura foco ao gatilho
    trigger.click();
    closeButton.focus();
    closeButton.click();

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(drawer.hasAttribute('hidden')).toBe(true);
    expect(document.activeElement).toBe(trigger);
  });

  it('é estritamente idempotente: múltiplas chamadas a initMobileDrawer() nunca duplicam listeners (I3)', () => {
    const { trigger, drawer } = mountDrawerFixture();

    initMobileDrawer(document);
    initMobileDrawer(document);
    initMobileDrawer(document);

    // Se houvesse listeners duplicados (ex: 2 ou 3), um clique alternaria múltiplas vezes
    trigger.click();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(drawer.hasAttribute('hidden')).toBe(false);

    trigger.click();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(drawer.hasAttribute('hidden')).toBe(true);
  });

  it('integra com ciclo de vida ClientRouter (astro:page-load e astro:before-swap) sem vazar listeners (R4, I3)', () => {
    registerMobileDrawerLifecycle(document);
    registerMobileDrawerLifecycle(document);

    const { trigger, drawer } = mountDrawerFixture();

    // Simula múltiplas navegações astro:page-load
    document.dispatchEvent(new Event('astro:page-load'));
    document.dispatchEvent(new Event('astro:page-load'));

    trigger.click();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(drawer.hasAttribute('hidden')).toBe(false);

    // astro:before-swap deve fechar e limpar listeners
    document.dispatchEvent(new Event('astro:before-swap'));
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(drawer.hasAttribute('hidden')).toBe(true);

    // Após before-swap (sem novo page-load), clique não dispara listener antigo
    trigger.click();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });
});
