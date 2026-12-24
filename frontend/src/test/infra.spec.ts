import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const frontendRoot = path.resolve(__dirname, '../..');

function stripJsoncComments(input: string): string {
  let result = '';
  let inString = false;
  let isEscaped = false;
  let i = 0;

  while (i < input.length) {
    const ch = input[i];
    const next = input[i + 1];

    if (inString) {
      result += ch;
      if (isEscaped) {
        isEscaped = false;
      } else if (ch === '\\') {
        isEscaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      i += 1;
      continue;
    }

    if (ch === '"') {
      inString = true;
      result += ch;
      i += 1;
      continue;
    }

    if (ch === '/' && next === '/') {
      i += 2;
      while (i < input.length && input[i] !== '\n') {
        i += 1;
      }
      continue;
    }

    if (ch === '/' && next === '*') {
      i += 2;
      while (i < input.length && !(input[i] === '*' && input[i + 1] === '/')) {
        i += 1;
      }
      i += 2;
      continue;
    }

    result += ch;
    i += 1;
  }

  return result.replace(/,\s*([}\]])/g, '$1');
}

function readJsonc(filePath: string): Record<string, unknown> {
  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(stripJsoncComments(raw)) as Record<string, unknown>;
}

describe('SPEC 01 — Infraestrutura, Build Astro 7/Vite 8 & Deploy Cloudflare SSG', () => {
  describe('T1 (R1, R2, R3, I3): Contrato de package.json, wrangler.jsonc e astro.config.mjs', () => {
    it('remove overrides.vite e @astrojs/cloudflare e declara dependências de sitemap e testes semânticos', () => {
      const pkgPath = path.join(frontendRoot, 'package.json');
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8')) as {
        overrides?: Record<string, string>;
        dependencies?: Record<string, string>;
        devDependencies?: Record<string, string>;
      };

      expect(pkg.overrides?.vite).toBeUndefined();
      expect(pkg.dependencies?.['@astrojs/cloudflare']).toBeUndefined();
      expect(pkg.devDependencies?.['@astrojs/cloudflare']).toBeUndefined();

      expect(pkg.dependencies?.astro).toBeDefined();
      expect(pkg.dependencies?.['@astrojs/sitemap']).toBeDefined();
      expect(pkg.devDependencies?.['happy-dom']).toBeDefined();
      expect(pkg.devDependencies?.['@testing-library/dom']).toBeDefined();

      const installedVitePkgPath = path.join(
        frontendRoot,
        'node_modules',
        'vite',
        'package.json'
      );
      const installedVitePkg = JSON.parse(
        fs.readFileSync(installedVitePkgPath, 'utf-8')
      ) as { version: string };
      const majorVersion = Number(installedVitePkg.version.split('.')[0]);
      expect(majorVersion).toBeGreaterThanOrEqual(8);
    });

    it('configura wrangler.jsonc para Cloudflare Workers Static Assets puro sem main SSR nem SESSION KV', () => {
      const wranglerPath = path.join(frontendRoot, 'wrangler.jsonc');
      const rawWrangler = fs.readFileSync(wranglerPath, 'utf-8');
      const wrangler = readJsonc(wranglerPath) as {
        name?: string;
        compatibility_date?: string;
        main?: string;
        kv_namespaces?: unknown[];
        assets?: {
          directory?: string;
          html_handling?: string;
          not_found_handling?: string;
          binding?: string;
        };
      };

      expect(rawWrangler).not.toContain('@astrojs/cloudflare/entrypoints/server');
      expect(rawWrangler).not.toContain('SESSION');
      expect(wrangler.main).toBeUndefined();
      expect(wrangler.kv_namespaces).toBeUndefined();

      expect(wrangler.name).toBeTruthy();
      expect(wrangler.compatibility_date).toBeTruthy();
      expect(wrangler.assets?.directory).toBe('./dist');
      expect(wrangler.assets?.html_handling).toBe('auto-trailing-slash');
      expect(wrangler.assets?.not_found_handling).toBe('404-page');
    });

    it('configura astro.config.mjs com output static, site HTTPS e integração @astrojs/sitemap', () => {
      const astroConfigPath = path.join(frontendRoot, 'astro.config.mjs');
      const astroConfigRaw = fs.readFileSync(astroConfigPath, 'utf-8');

      expect(astroConfigRaw).toContain("output: 'static'");
      expect(astroConfigRaw).toContain('@astrojs/sitemap');
      expect(astroConfigRaw).toMatch(/site\s*:/);
      expect(astroConfigRaw).toMatch(/https:\/\//);
      expect(astroConfigRaw).toMatch(/integrations\s*:\s*\[[\s\S]*sitemap\(/);
    });

    it('SPEC 08 — T4 (R5, I4): desativa devToolbar e configura prefetch sob toque (tap / prefetchAll: false) em astro.config.mjs', () => {
      const astroConfigPath = path.join(frontendRoot, 'astro.config.mjs');
      const astroConfigRaw = fs.readFileSync(astroConfigPath, 'utf-8');

      expect(astroConfigRaw).toMatch(/devToolbar\s*:\s*\{[\s\S]*enabled\s*:\s*false/);
      expect(astroConfigRaw).toMatch(/prefetch\s*:\s*\{[\s\S]*prefetchAll\s*:\s*false/);
      expect(astroConfigRaw).toMatch(/prefetch\s*:\s*\{[\s\S]*defaultStrategy\s*:\s*['"]tap['"]/);
    });
  });

  describe('T2 (R4, I4): Configuração TypeScript strict e resolução do alias @/*', () => {
    it('configura tsconfig.json estendendo astro/tsconfigs/strict com @/* -> src/* e sem worker-configuration.d.ts órfão', () => {
      const tsconfigPath = path.join(frontendRoot, 'tsconfig.json');
      const tsconfig = readJsonc(tsconfigPath) as {
        extends?: string;
        include?: string[];
        compilerOptions?: {
          baseUrl?: string;
          paths?: Record<string, string[]>;
        };
      };

      expect(tsconfig.extends).toBe('astro/tsconfigs/strict');
      expect(tsconfig.compilerOptions?.baseUrl).toBe('.');
      expect(tsconfig.compilerOptions?.paths?.['@/*']).toEqual(['src/*']);

      const workerTypesPath = path.join(frontendRoot, 'worker-configuration.d.ts');
      if (!fs.existsSync(workerTypesPath)) {
        expect(tsconfig.include ?? []).not.toContain('./worker-configuration.d.ts');
      }
    });

    it('resolve import real via alias @/ no Vitest', async () => {
      const edicoesModule = await import('@/data/edicoes');
      expect(typeof edicoesModule.getAllEdicoes).toBe('function');
      expect(edicoesModule.getAllEdicoes().length).toBeGreaterThan(0);
    });
  });

  describe('T3 (R5): Headers HTTP de cache imutável e segurança em public/_headers', () => {
    it('define cache imutável para /_astro/* e headers mínimos de segurança para /*', () => {
      const headersPath = path.join(frontendRoot, 'public', '_headers');
      expect(fs.existsSync(headersPath)).toBe(true);

      const content = fs.readFileSync(headersPath, 'utf-8');

      expect(content).toMatch(
        /^\/_astro\/\*\r?\n(?:[ \t]+.+\r?\n)*?[ \t]+Cache-Control:\s*public,\s*max-age=31536000,\s*immutable/m
      );

      const globalSectionMatch = content.match(
        /^\/\*\r?\n((?:[ \t]+.+\r?\n?)+)/m
      );
      expect(globalSectionMatch).not.toBeNull();
      const globalHeaders = globalSectionMatch?.[1] ?? '';

      expect(globalHeaders).toMatch(/X-Content-Type-Options:\s*nosniff/i);
      expect(globalHeaders).toMatch(
        /Referrer-Policy:\s*strict-origin-when-cross-origin/i
      );
      expect(globalHeaders).toMatch(/X-Frame-Options:\s*DENY/i);
      expect(globalHeaders).toMatch(/Permissions-Policy:\s*.+/i);
    });
  });

  describe('T4 (R7, R8): Helper renderAstro suporta fragmentos de componentes Astro com queries semânticas', () => {
    it('renderiza componente isolado via alias @/ e expõe queries do @testing-library/dom', async () => {
      const { renderAstro } = await import('@/test/render-astro');
      const { default: Button } = await import('@/components/ui/Button.astro');

      const { getByRole, getByText, cleanup } = await renderAstro(Button, {
        props: { variant: 'primary', type: 'button' },
        slots: { default: 'Explorar Acervo' },
      });

      try {
        const button = getByRole('button', { name: 'Explorar Acervo' });
        expect(button.getAttribute('type')).toBe('button');
        expect(getByText('Explorar Acervo')).toBe(button);
      } finally {
        await cleanup();
      }
    });
  });
});
