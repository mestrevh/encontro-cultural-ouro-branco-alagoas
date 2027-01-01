// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  destroyHeroCarousels,
  initHeroCarousel,
  mountHeroCarousels,
  registerHeroCarouselLifecycle,
} from '../hero-carousel';

interface CarouselFixture {
  root: HTMLElement;
  controls: HTMLElement;
  slides: HTMLElement[];
  status: HTMLElement;
  counter: HTMLElement;
  caption: HTMLElement;
  toggleBtn: HTMLButtonElement;
  prevBtn: HTMLButtonElement;
  nextBtn: HTMLButtonElement;
  dots: HTMLButtonElement[];
  ctaLink: HTMLAnchorElement;
}

const SLIDE_CAPTIONS = [
  '4ª Edição (2020) • Celebração das Crews na 4ª Edição',
  '3ª Edição (2019) • Premiados & Brasão Encontro Cultural OB',
  '2ª Edição (2018) • Free Step, Breaking & Nova Geração',
  '1ª Edição (2017) • Origem do Movimento na Quadra Coberta',
  '1ª Edição (2017) • Microfone Aberto & Roda no Piso da Quadra',
];

function mockReducedMotion(matches: boolean): {
  triggerChange: (nextMatches: boolean) => void;
} {
  let currentMatches = matches;
  const changeListeners = new Set<(event: MediaQueryListEvent) => void>();

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      get matches() {
        return query.includes('prefers-reduced-motion') ? currentMatches : false;
      },
      media: query,
      onchange: null,
      addEventListener: vi.fn(
        (type: string, listener: (event: MediaQueryListEvent) => void) => {
          if (type === 'change' && query.includes('prefers-reduced-motion')) {
            changeListeners.add(listener);
          }
        }
      ),
      removeEventListener: vi.fn(
        (type: string, listener: (event: MediaQueryListEvent) => void) => {
          if (type === 'change') {
            changeListeners.delete(listener);
          }
        }
      ),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });

  return {
    triggerChange: (nextMatches: boolean) => {
      currentMatches = nextMatches;
      const event = {
        matches: nextMatches,
        media: '(prefers-reduced-motion: reduce)',
      } as MediaQueryListEvent;
      for (const listener of changeListeners) {
        listener(event);
      }
    },
  };
}

function setDocumentVisibility(state: 'visible' | 'hidden'): void {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    value: state,
  });
  document.dispatchEvent(new Event('visibilitychange'));
}

function createPointerLikeEvent(
  type: string,
  init: {
    pointerType?: string;
    pointerId?: number;
    clientX?: number;
    clientY?: number;
    button?: number;
    bubbles?: boolean;
  } = {}
): Event {
  const PointerCtor =
    typeof PointerEvent !== 'undefined' ? PointerEvent : MouseEvent;
  const event = new PointerCtor(type, {
    bubbles: init.bubbles ?? true,
    cancelable: true,
    clientX: init.clientX ?? 0,
    clientY: init.clientY ?? 0,
    button: init.button ?? 0,
  });

  Object.defineProperty(event, 'pointerType', {
    configurable: true,
    value: init.pointerType ?? 'touch',
  });
  Object.defineProperty(event, 'pointerId', {
    configurable: true,
    value: init.pointerId ?? 1,
  });

  return event;
}

function mountCarouselFixture(autoplayMs = 4500): CarouselFixture {
  const slidesHtml = SLIDE_CAPTIONS.map((caption, index) => {
    const isFirst = index === 0;
    return `
      <div
        role="group"
        aria-roledescription="slide"
        aria-label="Foto ${index + 1} de ${SLIDE_CAPTIONS.length}"
        data-carousel-slide="${index}"
        data-active="${isFirst ? 'true' : 'false'}"
        data-slide-caption="${caption}"
        ${isFirst ? '' : 'hidden inert aria-hidden="true"'}
        class="absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none ${isFirst ? 'z-[1] opacity-100' : 'z-0 opacity-0'}"
      >
        <img alt="Slide ${index + 1}" />
      </div>
    `;
  }).join('');

  const dotsHtml = SLIDE_CAPTIONS.map(
    (caption, index) => `
      <button
        type="button"
        data-hero-carousel-control=""
        data-carousel-dot="${index}"
        data-active="${index === 0 ? 'true' : 'false'}"
        ${index === 0 ? 'aria-current="true"' : ''}
        aria-label="Ir para foto ${index + 1} de ${SLIDE_CAPTIONS.length}: ${caption}"
        class="inline-flex min-h-12 min-w-12 items-center justify-center"
      >
        <span data-carousel-dot-bar class="${index === 0 ? 'w-7 bg-ouro' : 'w-2.5 bg-algodao/40'}"></span>
      </button>
    `
  ).join('');

  document.body.innerHTML = `
    <section id="inicio">
      <div
        data-hero-carousel
        data-autoplay-ms="${autoplayMs}"
        role="region"
        aria-roledescription="carousel"
        aria-label="Fotos históricas do Encontro Cultural de Ouro Branco"
        class="touch-pan-y"
      >
        <p data-carousel-status aria-live="polite" aria-atomic="true" class="sr-only"></p>
        <div>${slidesHtml}</div>
        <div>
          <a href="/acervo" data-test-cta>Explorar Arquivo Vivo</a>
        </div>
        <div data-carousel-controls>
          <span data-carousel-counter>01 / 05</span>
          <span data-carousel-caption>${SLIDE_CAPTIONS[0]}</span>
          <div>${dotsHtml}</div>
          <button
            type="button"
            data-hero-carousel-control=""
            data-carousel-toggle
            aria-pressed="false"
            aria-label="Pausar apresentação automática de fotos"
            class="min-h-12 min-w-12"
          >
            <svg data-carousel-icon-pause></svg>
            <svg data-carousel-icon-play class="hidden"></svg>
          </button>
          <button
            type="button"
            data-hero-carousel-control=""
            data-carousel-prev
            aria-label="Foto anterior"
            class="min-h-12 min-w-12"
          >
            Anterior
          </button>
          <button
            type="button"
            data-hero-carousel-control=""
            data-carousel-next
            aria-label="Próxima foto"
            class="min-h-12 min-w-12"
          >
            Próxima
          </button>
        </div>
      </div>
    </section>
  `;

  const root = document.querySelector<HTMLElement>('[data-hero-carousel]')!;
  return {
    root,
    controls: root.querySelector<HTMLElement>('[data-carousel-controls]')!,
    slides: Array.from(root.querySelectorAll<HTMLElement>('[data-carousel-slide]')),
    status: root.querySelector<HTMLElement>('[data-carousel-status]')!,
    counter: root.querySelector<HTMLElement>('[data-carousel-counter]')!,
    caption: root.querySelector<HTMLElement>('[data-carousel-caption]')!,
    toggleBtn: root.querySelector<HTMLButtonElement>('[data-carousel-toggle]')!,
    prevBtn: root.querySelector<HTMLButtonElement>('[data-carousel-prev]')!,
    nextBtn: root.querySelector<HTMLButtonElement>('[data-carousel-next]')!,
    dots: Array.from(root.querySelectorAll<HTMLButtonElement>('[data-carousel-dot]')),
    ctaLink: root.querySelector<HTMLAnchorElement>('[data-test-cta]')!,
  };
}

describe('SPEC 09 — T3: Controlador Vanilla TS hero-carousel.ts (R4, R5, E2, E3, E4, E5)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = '';
    mockReducedMotion(false);
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'visible',
    });
  });

  afterEach(() => {
    destroyHeroCarousels(document);
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('avança automaticamente a cada 4500ms em loop circular mantendo aria-live="polite" sem escrever texto no auto e atualizando contador/legenda/atributos (R3, R4, R5, SPEC 12 R5)', () => {
    const fixture = mountCarouselFixture(4500);
    const controller = initHeroCarousel(fixture.root);

    expect(controller.isAutoplayActive()).toBe(true);
    expect(fixture.status.getAttribute('aria-live')).toBe('polite');
    expect(fixture.status.textContent).toBe('');
    expect(fixture.counter.textContent?.trim()).toBe('01 / 05');

    // Avanço automático 0 -> 1
    vi.advanceTimersByTime(4500);
    expect(fixture.slides[1].getAttribute('data-active')).toBe('true');
    expect(fixture.slides[1].hasAttribute('hidden')).toBe(false);
    expect(fixture.slides[1].hasAttribute('inert')).toBe(false);
    expect(fixture.slides[1].classList.contains('opacity-100')).toBe(true);

    expect(fixture.slides[0].getAttribute('data-active')).toBe('false');
    expect(fixture.slides[0].getAttribute('aria-hidden')).toBe('true');
    expect(fixture.slides[0].hasAttribute('inert')).toBe(true);
    expect(fixture.slides[0].classList.contains('opacity-0')).toBe(true);

    // Após fallback de transição, slide anterior recebe hidden
    vi.advanceTimersByTime(800);
    expect(fixture.slides[0].hasAttribute('hidden')).toBe(true);

    // Counter, caption, dots atualizados; live region permanece polite mas NÃO escreve texto durante auto
    expect(fixture.counter.textContent?.trim()).toBe('02 / 05');
    expect(fixture.caption.textContent?.trim()).toBe(SLIDE_CAPTIONS[1]);
    expect(fixture.dots[1].getAttribute('aria-current')).toBe('true');
    expect(fixture.dots[0].hasAttribute('aria-current')).toBe(false);
    expect(fixture.status.getAttribute('aria-live')).toBe('polite');
    expect(fixture.status.textContent).toBe('');

    // Loop circular completo: 1 -> 2 -> 3 -> 4 -> 0
    vi.advanceTimersByTime(4500 * 4);
    expect(fixture.slides[0].getAttribute('data-active')).toBe('true');
    expect(fixture.slides[0].hasAttribute('hidden')).toBe(false);
    expect(fixture.counter.textContent?.trim()).toBe('01 / 05');
    expect(fixture.status.getAttribute('aria-live')).toBe('polite');
    expect(fixture.status.textContent).toBe('');
  });

  it('navega manualmente via botões Próxima/Anterior, dots e teclado (ArrowLeft/ArrowRight) anunciando em aria-live="polite" (R4, E2)', () => {
    const fixture = mountCarouselFixture(6000);
    initHeroCarousel(fixture.root);

    // Clique em Próxima foto
    fixture.nextBtn.click();
    expect(fixture.slides[1].getAttribute('data-active')).toBe('true');
    expect(fixture.counter.textContent?.trim()).toBe('02 / 05');
    expect(fixture.caption.textContent?.trim()).toBe(SLIDE_CAPTIONS[1]);
    expect(fixture.status.getAttribute('aria-live')).toBe('polite');
    expect(fixture.status.textContent).toContain('Foto 2 de 5');
    expect(fixture.status.textContent).toContain(SLIDE_CAPTIONS[1]);

    // Clique em dot 4 (índice 3)
    fixture.dots[3].click();
    expect(fixture.slides[3].getAttribute('data-active')).toBe('true');
    expect(fixture.counter.textContent?.trim()).toBe('04 / 05');
    expect(fixture.dots[3].getAttribute('aria-current')).toBe('true');
    expect(fixture.status.getAttribute('aria-live')).toBe('polite');
    expect(fixture.status.textContent).toContain('Foto 4 de 5');

    // Clique em Anterior (3 -> 2)
    fixture.prevBtn.click();
    expect(fixture.slides[2].getAttribute('data-active')).toBe('true');
    expect(fixture.counter.textContent?.trim()).toBe('03 / 05');

    // Teclado ArrowLeft nos controles (2 -> 1)
    fixture.nextBtn.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true })
    );
    expect(fixture.slides[1].getAttribute('data-active')).toBe('true');

    // Teclado ArrowRight nos controles (1 -> 2)
    fixture.prevBtn.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })
    );
    expect(fixture.slides[2].getAttribute('data-active')).toBe('true');

    // Loop reverso a partir do índice 0 vai para o último slide (4)
    fixture.dots[0].click();
    fixture.prevBtn.click();
    expect(fixture.slides[4].getAttribute('data-active')).toBe('true');
    expect(fixture.counter.textContent?.trim()).toBe('05 / 05');
  });

  it('mantém pausa manual (userPaused) prevalecendo sobre pointerleave, focusout e visibilitychange, e retoma imediatamente ao clicar Reproduzir mesmo sob hover/foco (R5, E3)', () => {
    const fixture = mountCarouselFixture(4500);
    const controller = initHeroCarousel(fixture.root);

    // Usuário clica em pausar — aria-label permanece fixo coerente com aria-pressed="true" (SPEC 12 R5)
    fixture.toggleBtn.click();
    expect(controller.isAutoplayActive()).toBe(false);
    expect(fixture.toggleBtn.getAttribute('aria-pressed')).toBe('true');
    expect(fixture.toggleBtn.getAttribute('aria-label')).toBe(
      'Pausar apresentação automática de fotos'
    );

    // Hover mouse entra e sai nos controles
    fixture.controls.dispatchEvent(
      createPointerLikeEvent('pointerenter', { pointerType: 'mouse' })
    );
    fixture.controls.dispatchEvent(
      createPointerLikeEvent('pointerleave', { pointerType: 'mouse' })
    );

    // Foco por teclado entra e sai
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    fixture.nextBtn.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    fixture.nextBtn.dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body })
    );

    // Aba oculta e volta visível
    setDocumentVisibility('hidden');
    setDocumentVisibility('visible');

    // Continua estritamente pausado
    expect(controller.isAutoplayActive()).toBe(false);
    vi.advanceTimersByTime(18000);
    expect(fixture.slides[0].getAttribute('data-active')).toBe('true');

    // Mesmo com mouse sobre os controles, clicar em Reproduzir retoma imediatamente
    fixture.controls.dispatchEvent(
      createPointerLikeEvent('pointerenter', { pointerType: 'mouse' })
    );
    fixture.toggleBtn.dispatchEvent(
      createPointerLikeEvent('pointerdown', { pointerType: 'mouse' })
    );
    fixture.toggleBtn.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    fixture.toggleBtn.click();
    expect(controller.isAutoplayActive()).toBe(true);
    expect(fixture.toggleBtn.getAttribute('aria-pressed')).toBe('false');
    expect(fixture.toggleBtn.getAttribute('aria-label')).toBe(
      'Pausar apresentação automática de fotos'
    );
    vi.advanceTimersByTime(4500);
    expect(fixture.slides[1].getAttribute('data-active')).toBe('true');
  });

  it('NÃO congela autoplay quando o mouse repousa sobre a foto do Hero nem ao clicar botões com mouse, mas pausa ao passar o mouse nos controles, ao navegar por teclado (Tab) ou ocultar aba (R5)', () => {
    const fixture = mountCarouselFixture(4500);
    const controller = initHeroCarousel(fixture.root);

    // Mouse sobre a área da foto/hero (root fora de [data-carousel-controls]) NÃO congela autoplay!
    fixture.root.dispatchEvent(
      createPointerLikeEvent('pointerenter', { pointerType: 'mouse' })
    );
    expect(controller.isAutoplayActive()).toBe(true);
    vi.advanceTimersByTime(4500);
    expect(fixture.slides[1].getAttribute('data-active')).toBe('true');

    // Clique de mouse em Próxima foto (pointerdown + focusin + click) NÃO congela autoplay!
    fixture.nextBtn.dispatchEvent(
      createPointerLikeEvent('pointerdown', { pointerType: 'mouse' })
    );
    fixture.nextBtn.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    fixture.nextBtn.click();
    expect(fixture.slides[2].getAttribute('data-active')).toBe('true');
    expect(controller.isAutoplayActive()).toBe(true);
    vi.advanceTimersByTime(4500);
    expect(fixture.slides[3].getAttribute('data-active')).toBe('true');

    // Touch pointerenter nos controles NÃO pausa autoplay
    fixture.controls.dispatchEvent(
      createPointerLikeEvent('pointerenter', { pointerType: 'touch' })
    );
    expect(controller.isAutoplayActive()).toBe(true);

    // Mouse pointerenter nos controles pausa e pointerleave retoma
    fixture.controls.dispatchEvent(
      createPointerLikeEvent('pointerenter', { pointerType: 'mouse' })
    );
    expect(controller.isAutoplayActive()).toBe(false);
    fixture.controls.dispatchEvent(
      createPointerLikeEvent('pointerleave', { pointerType: 'mouse' })
    );
    expect(controller.isAutoplayActive()).toBe(true);

    // Foco por teclado (Tab -> focusin) pausa e focusout externo retoma
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    fixture.prevBtn.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(controller.isAutoplayActive()).toBe(false);
    fixture.prevBtn.dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body })
    );
    expect(controller.isAutoplayActive()).toBe(true);

    // Aba oculta pausa e visível retoma
    setDocumentVisibility('hidden');
    expect(controller.isAutoplayActive()).toBe(false);
    setDocumentVisibility('visible');
    expect(controller.isAutoplayActive()).toBe(true);
  });

  it('inicia pausado quando prefers-reduced-motion: reduce está ativo, permite opt-in manual pelo botão toggle e acompanha mudanças dinâmicas da preferência (R5, E4, SPEC 12 R5)', () => {
    const mediaControl = mockReducedMotion(true);
    const fixture = mountCarouselFixture(6000);
    const controller = initHeroCarousel(fixture.root);

    expect(controller.isAutoplayActive()).toBe(false);
    expect(controller.getState().userPaused).toBe(true);
    expect(controller.getState().reducedMotion).toBe(true);
    expect(fixture.toggleBtn.getAttribute('aria-pressed')).toBe('true');
    expect(fixture.toggleBtn.getAttribute('aria-label')).toBe(
      'Pausar apresentação automática de fotos'
    );

    // Tempo passa e nada muda automaticamente
    vi.advanceTimersByTime(18000);
    expect(fixture.slides[0].getAttribute('data-active')).toBe('true');

    // Navegação manual continua funcionando e aplica hidden imediatamente sem esperar transitionend
    fixture.nextBtn.click();
    expect(fixture.slides[1].getAttribute('data-active')).toBe('true');
    expect(fixture.slides[1].hasAttribute('hidden')).toBe(false);
    expect(fixture.slides[0].hasAttribute('hidden')).toBe(true);
    expect(fixture.counter.textContent?.trim()).toBe('02 / 05');

    // Opt-in manual no botão toggle ativa reprodução mesmo sob prefers-reduced-motion: reduce
    fixture.toggleBtn.click();
    expect(controller.getState().userPaused).toBe(false);
    expect(controller.isAutoplayActive()).toBe(true);
    expect(fixture.toggleBtn.getAttribute('aria-pressed')).toBe('false');

    vi.advanceTimersByTime(6000);
    expect(fixture.slides[2].getAttribute('data-active')).toBe('true');

    // Mudança dinâmica do SO para reduced-motion pausa novamente
    mediaControl.triggerChange(true);
    expect(controller.getState().reducedMotion).toBe(true);
    expect(controller.getState().userPaused).toBe(true);
    expect(controller.isAutoplayActive()).toBe(false);
    expect(fixture.toggleBtn.getAttribute('aria-pressed')).toBe('true');

    // Quando SO desativa reduced-motion, userPaused acompanha para false
    mediaControl.triggerChange(false);
    expect(controller.getState().reducedMotion).toBe(false);
    expect(controller.getState().userPaused).toBe(false);
    expect(controller.isAutoplayActive()).toBe(true);
  });

  it('reconhece swipe horizontal via Pointer Events, ignora scroll vertical e ignora cliques em links/botões (R4, E2)', () => {
    const fixture = mountCarouselFixture(6000);
    initHeroCarousel(fixture.root);

    // Swipe esquerda (dx = -80, dy = 10) -> avança para slide 1
    fixture.root.dispatchEvent(
      createPointerLikeEvent('pointerdown', { pointerId: 10, clientX: 240, clientY: 200 })
    );
    fixture.root.dispatchEvent(
      createPointerLikeEvent('pointerup', { pointerId: 10, clientX: 160, clientY: 210 })
    );
    expect(fixture.slides[1].getAttribute('data-active')).toBe('true');
    expect(fixture.status.getAttribute('aria-live')).toBe('polite');

    // Swipe direita (dx = +90, dy = 5) -> volta para slide 0
    fixture.root.dispatchEvent(
      createPointerLikeEvent('pointerdown', { pointerId: 11, clientX: 100, clientY: 200 })
    );
    fixture.root.dispatchEvent(
      createPointerLikeEvent('pointerup', { pointerId: 11, clientX: 190, clientY: 205 })
    );
    expect(fixture.slides[0].getAttribute('data-active')).toBe('true');

    // Gesto predominantemente vertical (dx = -50, dy = 120) -> ignorado
    fixture.root.dispatchEvent(
      createPointerLikeEvent('pointerdown', { pointerId: 12, clientX: 200, clientY: 100 })
    );
    fixture.root.dispatchEvent(
      createPointerLikeEvent('pointerup', { pointerId: 12, clientX: 150, clientY: 220 })
    );
    expect(fixture.slides[0].getAttribute('data-active')).toBe('true');

    // Movimento curto (< 40px) -> ignorado
    fixture.root.dispatchEvent(
      createPointerLikeEvent('pointerdown', { pointerId: 13, clientX: 200, clientY: 100 })
    );
    fixture.root.dispatchEvent(
      createPointerLikeEvent('pointerup', { pointerId: 13, clientX: 170, clientY: 100 })
    );
    expect(fixture.slides[0].getAttribute('data-active')).toBe('true');

    // Swipe iniciado sobre um <a> (CTA) -> ignorado
    fixture.ctaLink.dispatchEvent(
      createPointerLikeEvent('pointerdown', { pointerId: 14, clientX: 240, clientY: 200 })
    );
    fixture.root.dispatchEvent(
      createPointerLikeEvent('pointerup', { pointerId: 14, clientX: 100, clientY: 200 })
    );
    expect(fixture.slides[0].getAttribute('data-active')).toBe('true');
  });

  it('é idempotente, preserva timer ativo em astro:page-load subsequente no mesmo DOM e limpa integralmente no astro:before-swap do ClientRouter (R5, E5)', () => {
    registerHeroCarouselLifecycle(document);
    registerHeroCarouselLifecycle(document);

    const fixture = mountCarouselFixture(4500);

    // Montagem inicial + astro:page-load no mesmo DOM conectado NÃO reseta o timer em andamento
    mountHeroCarousels(document);
    vi.advanceTimersByTime(2500);
    document.dispatchEvent(new Event('astro:page-load'));
    vi.advanceTimersByTime(2000);
    // 2500 + 2000 = 4500ms -> já deve ter avançado para slide 1 sem reiniciar do zero!
    expect(fixture.slides[1].getAttribute('data-active')).toBe('true');

    fixture.nextBtn.click();
    // Se houvesse listeners duplicados, teria avançado 2 vezes
    expect(fixture.slides[2].getAttribute('data-active')).toBe('true');

    // astro:before-swap destrói timer e listeners
    document.dispatchEvent(new Event('astro:before-swap'));

    vi.advanceTimersByTime(18000);
    expect(fixture.slides[2].getAttribute('data-active')).toBe('true');

    fixture.nextBtn.click();
    expect(fixture.slides[2].getAttribute('data-active')).toBe('true');

    // Novo mountHeroCarousels() reativa normalmente
    const mounted = mountHeroCarousels(document);
    expect(mounted).toHaveLength(1);
    fixture.nextBtn.click();
    expect(fixture.slides[3].getAttribute('data-active')).toBe('true');
  });

  it('aplica hidden via transitionend, cancela ocultação em troca rápida e mantém aria-live="polite" sem sobrescrever texto durante autoplay (R3, R4, SPEC 12 R5)', () => {
    const fixture = mountCarouselFixture(6000);
    initHeroCarousel(fixture.root);

    // Avança manualmente 0 -> 1 (escreve na live region fixa aria-live="polite")
    fixture.nextBtn.click();
    expect(fixture.status.getAttribute('aria-live')).toBe('polite');
    expect(fixture.status.textContent).toContain('Foto 2 de 5');
    expect(fixture.slides[0].hasAttribute('hidden')).toBe(false);

    // transitionend imediato oculta slide anterior sem aguardar fallback
    fixture.slides[0].dispatchEvent(new Event('transitionend'));
    expect(fixture.slides[0].hasAttribute('hidden')).toBe(true);

    // Troca rápida 1 -> 2 -> 1 antes do fallback (slide 1 NÃO pode ficar hidden após 800ms)
    fixture.nextBtn.click();
    expect(fixture.slides[2].getAttribute('data-active')).toBe('true');
    fixture.prevBtn.click();
    expect(fixture.slides[1].getAttribute('data-active')).toBe('true');
    const lastManualAnnouncement = fixture.status.textContent;
    expect(lastManualAnnouncement).toContain('Foto 2 de 5');
    vi.advanceTimersByTime(800);
    expect(fixture.slides[1].hasAttribute('hidden')).toBe(false);
    expect(fixture.slides[2].hasAttribute('hidden')).toBe(true);

    // Autoplay subsequente mantém aria-live="polite" e NÃO altera o texto da live region
    vi.advanceTimersByTime(6000);
    expect(fixture.slides[2].getAttribute('data-active')).toBe('true');
    expect(fixture.status.getAttribute('aria-live')).toBe('polite');
    expect(fixture.status.textContent).toBe(lastManualAnnouncement);
  });

  it('funciona em modo minimalista sem controles, sem botões, sem contador e sem dots, avançando automaticamente a cada 4500ms (SPEC 24 R8)', () => {
    const slidesHtml = SLIDE_CAPTIONS.map((caption, index) => {
      const isFirst = index === 0;
      return `
        <div
          role="group"
          aria-roledescription="slide"
          aria-label="Foto ${index + 1} de ${SLIDE_CAPTIONS.length}"
          data-carousel-slide="${index}"
          data-active="${isFirst ? 'true' : 'false'}"
          data-slide-caption="${caption}"
          ${isFirst ? '' : 'hidden inert aria-hidden="true"'}
          class="absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none ${isFirst ? 'z-[1] opacity-100' : 'z-0 opacity-0'}"
        >
          <img alt="Slide ${index + 1}" />
        </div>
      `;
    }).join('');

    document.body.innerHTML = `
      <div
        data-hero-carousel
        data-autoplay-ms="4500"
        role="region"
        aria-roledescription="carousel"
        aria-label="Fotos históricas do Encontro Cultural de Ouro Branco"
      >
        <p data-carousel-status aria-live="polite" aria-atomic="true" class="sr-only"></p>
        <div>${slidesHtml}</div>
      </div>
    `;

    const root = document.querySelector<HTMLElement>('[data-hero-carousel]')!;
    const slides = Array.from(root.querySelectorAll<HTMLElement>('[data-carousel-slide]'));
    const controller = initHeroCarousel(root);

    expect(controller.isAutoplayActive()).toBe(true);
    expect(slides[0].getAttribute('data-active')).toBe('true');

    vi.advanceTimersByTime(4500);
    expect(slides[1].getAttribute('data-active')).toBe('true');
    expect(slides[0].getAttribute('data-active')).toBe('false');

    vi.advanceTimersByTime(4500);
    expect(slides[2].getAttribute('data-active')).toBe('true');
    expect(slides[1].getAttribute('data-active')).toBe('false');
  });
});
