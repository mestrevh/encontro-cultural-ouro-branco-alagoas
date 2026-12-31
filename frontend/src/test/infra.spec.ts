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

    it('SPEC 12 — R1 & R2 (I2, I4): configura trailingSlash: never, build.format: file e vite.build.assetsInlineLimit sem fontes Base64', () => {
      const astroConfigPath = path.join(frontendRoot, 'astro.config.mjs');
      const astroConfigRaw = fs.readFileSync(astroConfigPath, 'utf-8');

      expect(astroConfigRaw).toMatch(/trailingSlash\s*:\s*['"]never['"]/);
      expect(astroConfigRaw).toMatch(/build\s*:\s*\{[\s\S]*format\s*:\s*['"]file['"]/);
      expect(astroConfigRaw).toMatch(/assetsInlineLimit\s*:/);
      expect(astroConfigRaw).toMatch(/woff2\?/);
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

    it('resolve import real via alias @/ no Vitest usando @/lib/media-catalog re-exportando ./media-constants (SPEC 12 R1/R3)', async () => {
      const mediaCatalog = await import('@/lib/media-catalog');
      const mediaConstants = await import('@/lib/media-constants');
      expect(mediaCatalog.VALID_EDITION_YEARS).toBe(
        mediaConstants.VALID_EDITION_YEARS
      );
      expect(mediaCatalog.GALLERY_TAGS).toBe(mediaConstants.GALLERY_TAGS);
      expect(mediaCatalog.EDITION_STORY_STATUSES).toBe(
        mediaConstants.EDITION_STORY_STATUSES
      );
      expect(typeof mediaCatalog.countMediaByType).toBe('function');
      expect(typeof mediaCatalog.sortEditionsDesc).toBe('function');
    });

    it('SPEC 12 — R3: confirma remoção permanente de arquivos legados órfãos', () => {
      const removedLegacyFiles = [
        path.join(frontendRoot, 'src', 'layouts', 'Layout.astro'),
        path.join(frontendRoot, 'src', 'layouts', '__tests__', 'Layout.spec.ts'),
        path.join(frontendRoot, 'src', 'assets', 'astro.svg'),
        path.join(frontendRoot, 'src', 'assets', 'background.svg'),
        path.join(frontendRoot, 'src', 'data', 'edicoes_manifest.json'),
        path.join(frontendRoot, 'src', 'data', 'edicoes.ts'),
        path.join(frontendRoot, 'src', 'data', 'edicoes.test.ts'),
      ];

      for (const filePath of removedLegacyFiles) {
        expect(fs.existsSync(filePath), `Legado ainda presente: ${filePath}`).toBe(
          false
        );
      }
    });
  });

  describe('T3 (R5, SPEC 12 R1/R2): Headers HTTP, robots.txt e favicon.svg autoral ECOB', () => {
    it('define cache imutável para /_astro/*, cache 30d para /media/* e headers de segurança + HSTS para /*', () => {
      const headersPath = path.join(frontendRoot, 'public', '_headers');
      expect(fs.existsSync(headersPath)).toBe(true);

      const content = fs.readFileSync(headersPath, 'utf-8');

      expect(content).toMatch(
        /^\/_astro\/\*\r?\n(?:[ \t]+.+\r?\n)*?[ \t]+Cache-Control:\s*public,\s*max-age=31536000,\s*immutable/m
      );

      expect(content).toMatch(
        /^\/media\/\*\r?\n(?:[ \t]+.+\r?\n)*?[ \t]+Cache-Control:\s*public,\s*max-age=2592000,\s*stale-while-revalidate=86400/m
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
      expect(globalHeaders).toMatch(
        /Strict-Transport-Security:\s*max-age=31536000;\s*includeSubDomains/i
      );
    });

    it('SPEC 12 — R2 (I3): declara public/robots.txt com Allow: / e Sitemap absoluto', () => {
      const robotsPath = path.join(frontendRoot, 'public', 'robots.txt');
      expect(fs.existsSync(robotsPath)).toBe(true);

      const content = fs.readFileSync(robotsPath, 'utf-8');
      expect(content).toMatch(/^User-agent:\s*\*/m);
      expect(content).toMatch(/^Allow:\s*\//m);
      expect(content).toMatch(
        /^Sitemap:\s*https:\/\/encontroculturalob\.com\.br\/sitemap-index\.xml$/m
      );
    });

    it('SPEC 12 — R2: substitui foguete padrão do Astro pelo selo circular autoral ECOB em public/favicon.svg', () => {
      const faviconPath = path.join(frontendRoot, 'public', 'favicon.svg');
      expect(fs.existsSync(faviconPath)).toBe(true);

      const content = fs.readFileSync(faviconPath, 'utf-8');
      expect(content).not.toContain('M50.4 78.5');
      expect(content).toContain('<title>ECOB</title>');
      expect(content.toUpperCase()).toContain('#0F0E0C');
      expect(content.toUpperCase()).toContain('#F5B82E');
    });

    it('SPEC 12 — R2 (I3): Home index.astro gera ogImage JPEG raster otimizada via getImage (nunca favicon.svg)', () => {
      const indexPath = path.join(frontendRoot, 'src', 'pages', 'index.astro');
      const content = fs.readFileSync(indexPath, 'utf-8');
      expect(content).toContain("from 'astro:assets'");
      expect(content).toMatch(/getImage\s*\(\s*\{[\s\S]*format:\s*['"]jpeg['"]/);
      expect(content).toContain('ogImage={optimizedOg.src}');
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
