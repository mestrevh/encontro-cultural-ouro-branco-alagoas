// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  destroyMobileDrawer,
  initMobileDrawer,
  registerMobileDrawerLifecycle,
} from '../mobile-drawer';

function mountDrawerFixture(): {
  brandLink: HTMLAnchorElement;
  trigger: HTMLButtonElement;
  drawer: HTMLElement;
  closeButton: HTMLButtonElement;
  firstNavLink: HTMLAnchorElement;
  navLink: HTMLAnchorElement;
  main: HTMLElement;
  footer: HTMLElement;
  bottomNav: HTMLElement;
} {
  document.body.innerHTML = `
    <header>
      <a href="/" data-brand-link>ECOB</a>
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
        role="dialog"
        aria-modal="true"
        aria-label="Menu de navegação"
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
    <main id="conteudo-principal"><a href="/modalidades">Modalidades</a></main>
    <footer><a href="/sobre">Sobre</a></footer>
    <nav aria-label="Navegação rápida mobile"><a href="/">Início</a></nav>
  `;

  return {
    brandLink: document.querySelector<HTMLAnchorElement>('[data-brand-link]')!,
    trigger: document.querySelector<HTMLButtonElement>('[data-mobile-menu-trigger]')!,
    drawer: document.querySelector<HTMLElement>('[data-mobile-menu-drawer]')!,
    closeButton: document.querySelector<HTMLButtonElement>('[data-mobile-menu-close]')!,
    firstNavLink: document.querySelector<HTMLAnchorElement>('[data-mobile-menu-drawer] a[href="/"]')!,
    navLink: document.querySelector<HTMLAnchorElement>('[data-mobile-menu-drawer] a[href="/acervo"]')!,
    main: document.querySelector<HTMLElement>('main')!,
    footer: document.querySelector<HTMLElement>('footer')!,
    bottomNav: document.querySelector<HTMLElement>('nav[aria-label="Navegação rápida mobile"]')!,
  };
}

describe('SPEC 03 — T3: mobile-drawer.ts (R4, E3, I3)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.body.className = '';
  });

  afterEach(() => {
    destroyMobileDrawer(document);
    document.body.innerHTML = '';
    document.body.className = '';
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

  it('SPEC 12 (R5, E4): aplica scroll lock, inert em main/footer/BottomNav, foco inicial no drawer, focus trap Tab/Shift+Tab e restaura tudo no fechamento e cleanup', () => {
    const {
      brandLink,
      trigger,
      closeButton,
      navLink,
      main,
      footer,
      bottomNav,
    } = mountDrawerFixture();
    const cleanup = initMobileDrawer(document);

    // Estado inicial limpo
    expect(document.body.classList.contains('overflow-hidden')).toBe(false);
    expect(main.inert).toBe(false);
    expect(footer.inert).toBe(false);
    expect(bottomNav.inert).toBe(false);

    // Ao abrir: scroll lock, fundo inert e foco inicial no primeiro focável do drawer
    trigger.click();
    expect(document.body.classList.contains('overflow-hidden')).toBe(true);
    expect(main.inert).toBe(true);
    expect(main.hasAttribute('inert')).toBe(true);
    expect(footer.inert).toBe(true);
    expect(footer.hasAttribute('inert')).toBe(true);
    expect(bottomNav.inert).toBe(true);
    expect(bottomNav.hasAttribute('inert')).toBe(true);
    expect(document.activeElement).toBe(closeButton);

    // Focus trap: Tab no último elemento do drawer volta ao trigger
    navLink.focus();
    expect(document.activeElement).toBe(navLink);
    const tabForward = new KeyboardEvent('keydown', {
      key: 'Tab',
      bubbles: true,
      cancelable: true,
    });
    document.dispatchEvent(tabForward);
    expect(tabForward.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(trigger);

    // Focus trap: Shift+Tab no trigger volta ao último elemento do drawer
    const tabBackward = new KeyboardEvent('keydown', {
      key: 'Tab',
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    });
    document.dispatchEvent(tabBackward);
    expect(tabBackward.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(navLink);

    // Focus trap: se foco escapar para elemento fora do trap (ex.: brandLink), Tab retorna para o trap
    brandLink.focus();
    const escapedTab = new KeyboardEvent('keydown', {
      key: 'Tab',
      bubbles: true,
      cancelable: true,
    });
    document.dispatchEvent(escapedTab);
    expect(escapedTab.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(trigger);

    // Ao fechar via Escape: desbloqueia scroll, remove inert e restaura foco no trigger
    document.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      })
    );
    expect(document.body.classList.contains('overflow-hidden')).toBe(false);
    expect(main.inert).toBe(false);
    expect(main.hasAttribute('inert')).toBe(false);
    expect(footer.inert).toBe(false);
    expect(footer.hasAttribute('inert')).toBe(false);
    expect(bottomNav.inert).toBe(false);
    expect(bottomNav.hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(trigger);

    // Ao chamar cleanup() (astro:before-swap) com drawer aberto: limpa scroll lock e inert
    trigger.click();
    expect(document.body.classList.contains('overflow-hidden')).toBe(true);
    expect(main.inert).toBe(true);

    cleanup();
    expect(document.body.classList.contains('overflow-hidden')).toBe(false);
    expect(main.inert).toBe(false);
    expect(footer.inert).toBe(false);
    expect(bottomNav.inert).toBe(false);
  });
});
