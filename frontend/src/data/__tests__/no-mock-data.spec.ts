import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const srcDir = path.resolve(__dirname, '../..');
const selfFilePath = path.resolve(__dirname, 'no-mock-data.spec.ts');

const FORBIDDEN_PRODUCTION_PATTERNS: ReadonlyArray<{ label: string; regex: RegExp }> = [
  { label: 'mock data import/file', regex: new RegExp(['data/mo', 'ck|mo', 'ck\\.ts'].join(''), 'i') },
  { label: 'unsplash external url', regex: new RegExp(['un', 'splash\\.com'].join(''), 'i') },
  { label: 'fictional genre', regex: new RegExp(['forr[oó]\\s+p[eé]\\s+de\\s+serra'].join(''), 'i') },
  { label: 'fictional artist 1', regex: new RegExp(['jo[aã]o\\s+', 'das\\s+neves'].join(''), 'i') },
  { label: 'fictional artist 2', regex: new RegExp(['trio\\s+', 'nordestino'].join(''), 'i') },
  { label: 'fictional edition count', regex: new RegExp(['15ª\\s+', 'edi[cç][aã]o'].join(''), 'i') },
];

const FORBIDDEN_TEST_PATTERNS: ReadonlyArray<{ label: string; regex: RegExp }> = [
  { label: 'mock data import/file', regex: new RegExp(['data/mo', 'ck|mo', 'ck\\.ts'].join(''), 'i') },
  { label: 'unsplash external url', regex: new RegExp(['un', 'splash\\.com'].join(''), 'i') },
  { label: 'fictional genre', regex: new RegExp(['forr[oó]\\s+p[eé]\\s+de\\s+serra'].join(''), 'i') },
  { label: 'fictional artist 1', regex: new RegExp(['jo[aã]o\\s+', 'das\\s+neves'].join(''), 'i') },
  { label: 'fictional artist 2', regex: new RegExp(['trio\\s+', 'nordestino'].join(''), 'i') },
];

const SCANNABLE_EXTENSIONS = new Set([
  '.astro',
  '.ts',
  '.tsx',
  '.js',
  '.mjs',
  '.cjs',
  '.json',
  '.css',
  '.md',
  '.mdx',
]);

function walkFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else if (SCANNABLE_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      results.push(fullPath);
    }
  }
  return results;
}

function isTestFile(filePath: string): boolean {
  return /\.(spec|test)\.[a-z]+$/i.test(filePath);
}

describe('SPEC 04 — T1: Erradicação de dados fictícios (R1, E2, I4)', () => {
  it('remove permanentemente o arquivo legado de dados fictícios em src/data/', () => {
    const legacyMockPath = path.join(srcDir, 'data', ['mo', 'ck.ts'].join(''));
    expect(fs.existsSync(legacyMockPath)).toBe(false);
  });

  it('garante zero ocorrências de dados fictícios ou URLs de banco de imagem em todo código de produção de frontend/src/', () => {
    const files = walkFiles(srcDir).filter((filePath) => !isTestFile(filePath));
    expect(files.length).toBeGreaterThan(0);

    const violations: string[] = [];

    for (const filePath of files) {
      const content = fs.readFileSync(filePath, 'utf-8');
      const relativePath = path.relative(srcDir, filePath).replace(/\\/g, '/');

      for (const { label, regex } of FORBIDDEN_PRODUCTION_PATTERNS) {
        if (regex.test(content)) {
          violations.push(`${relativePath} -> ${label}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('garante que nenhum outro arquivo de teste em frontend/src/ referencia o arquivo legado ou atrações fictícias', () => {
    const testFiles = walkFiles(srcDir).filter(
      (filePath) => isTestFile(filePath) && path.resolve(filePath) !== selfFilePath
    );

    const violations: string[] = [];

    for (const filePath of testFiles) {
      const content = fs.readFileSync(filePath, 'utf-8');
      const relativePath = path.relative(srcDir, filePath).replace(/\\/g, '/');

      for (const { label, regex } of FORBIDDEN_TEST_PATTERNS) {
        if (regex.test(content)) {
          violations.push(`${relativePath} -> ${label}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
