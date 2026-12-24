# Tailwind CSS v4 & UI Rules — "Sertão Encontra a Rua"

1. **Mobile-First Obrigatório (Foco 4G Sertão):**
   - Todo layout deve nascer para viewport mobile (`360px`–`390px`) sem prefixos, escalando progressivamente com `sm:`, `md:`, `lg:` e `xl:`.
   - Alvos táteis interativos (botões, links de navegação, chips de filtro, Bottom Bar) DEVEM ter área mínima de `44px`–`48px` (`min-h-11` / `min-h-12`).
   - Proibido overflow horizontal indesejado (`overflow-x-clip` no container raiz quando houver efeitos decorativos/marquee).

2. **Tailwind CSS v4 com `@theme` (Proibido `tailwind.config.mjs`):**
   - O projeto utiliza **Tailwind CSS v4** via `@tailwindcss/vite` com `@import "tailwindcss";` e bloco `@theme` centralizado em `frontend/src/styles/global.css`.
   - **NUNCA** criar `tailwind.config.mjs` legado ou usar sintaxe v3.

3. **Paleta Semântica HSL "Sertão Encontra a Rua" (Zero Cores Hardcoded):**
   - Utilize estritamente os tokens definidos em `@theme` (`bg-asfalto`, `bg-pedra`, `border-grafite`, `text-algodao`, `text-poeira`, `bg-ouro`, `text-terracota`, `text-mandacaru`, `bg-lambe`, `text-tinta`, `text-barro-escuro`).
   - **Proibido** usar cores genéricas de SaaS (`#3b82f6`, `#0f172a`, `bg-blue-*`, `bg-indigo-*`, `bg-stone-*`, `bg-amber-*`) ou hex hardcoded em componentes `.astro`.
   - Mantenha a estética **100% Dark Street** (`SPEC 08 R6c`): alterne exclusivamente superfícies escuras quentes (`asfalto`/`pedra`) com bordas `grafite` e acentos `ouro`/`terracota`/`mandacaru` (uso de `mandacaru` restrito a `<= 5%` da tela; **zero** seções `bg-lambe` / `surface="lambe"` nas páginas públicas).

4. **Proibido CSS Inline (`style="..."`):**
   - Não utilize o atributo `style` inline (nem para `animation-delay`). Utilize classes utilitárias Tailwind v4 ou tokens definidos em `global.css`.

5. **Acessibilidade, Contraste & Movimento Reduzido:**
   - Garanta contraste mínimo WCAG AA (4.5:1 texto normal, 3:1 texto grande/componentes) em todas as superfícies (`asfalto`, `pedra`, `lambe`, `ouro`).
   - Todo elemento interativo DEVE expor foco visível (`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro`).
   - Toda animação, transição de entrada e marquee CSS DEVE respeitar `@media (prefers-reduced-motion: reduce)` — nenhum elemento pode ficar preso em `opacity-0`.
   - Em fotos de Breaking/Free Step/pessoas, priorize `object-cover object-top` (ou enquadramento seguro) para não decepar cabeças ou movimentos essenciais.
