import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, '../..');

/**
 * Sincroniza a Astro 7 Content Layer API antes de executar a suíte Vitest.
 * `astro sync` grava `data-store.json` em `node_modules/.astro/`, enquanto o
 * Vite/Vitest em modo `serve` procura o store em `.astro/data-store.json`.
 * Copiar o store recém-sincronizado garante que `getCollection()` e `astro:assets`
 * funcionem em 100% dos testes com `AstroContainer` inclusive em clones limpos.
 */
export default function setup(): void {
  const astroCliPath = path.join(frontendRoot, 'node_modules', 'astro', 'bin', 'astro.mjs');

  execFileSync(process.execPath, [astroCliPath, 'sync'], {
    cwd: frontendRoot,
    env: {
      ...process.env,
      ASTRO_TELEMETRY_DISABLED: '1',
    },
    stdio: 'pipe',
  });

  const cacheStore = path.join(frontendRoot, 'node_modules', '.astro', 'data-store.json');
  const devStore = path.join(frontendRoot, '.astro', 'data-store.json');

  if (fs.existsSync(cacheStore)) {
    fs.mkdirSync(path.dirname(devStore), { recursive: true });
    fs.copyFileSync(cacheStore, devStore);
  }
}
