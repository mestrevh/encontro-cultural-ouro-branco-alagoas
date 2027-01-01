import { describe, expect, it } from 'vitest';
import { PIX_CONFIG } from '@/data/sponsors';
import { buildPixPayload, buildPixQrSvg, computeCrc16Ccitt } from '@/lib/pix';

function assertFinderPattern(
  modules: readonly (readonly boolean[])[],
  topRow: number,
  leftCol: number
) {
  for (let r = 0; r < 7; r += 1) {
    for (let c = 0; c < 7; c += 1) {
      const isOuterBorder = r === 0 || r === 6 || c === 0 || c === 6;
      const isInnerSquare = r >= 2 && r <= 4 && c >= 2 && c <= 4;
      const expected = isOuterBorder || isInnerSquare;
      expect(modules[topRow + r]?.[leftCol + c]).toBe(expected);
    }
  }
}

describe('SPEC 28 & SPEC 29 — T1: buildPixPayload e buildPixQrSvg (Pix R$ 10,00 + QR Code)', () => {
  it('gera payload EMV válido para valor livre com a chave viih.torugo@gmail.com e CRC16-CCITT', () => {
    const payload = buildPixPayload({
      key: 'viih.torugo@gmail.com',
      merchantName: 'ENCONTRO CULTURAL OB',
      merchantCity: 'OURO BRANCO',
    });

    expect(payload.startsWith('000201')).toBe(true);
    expect(payload).toContain('BR.GOV.BCB.PIX');
    expect(payload).toContain('viih.torugo@gmail.com');
    expect(payload).toContain('5303986');
    expect(payload).toContain('5802BR');
    // Sem valor fixo: não inclui campo 54
    expect(payload).not.toMatch(/530398654\d{2}/);

    const withoutCrc = payload.slice(0, -4);
    const crc = payload.slice(-4);
    expect(withoutCrc.endsWith('6304')).toBe(true);
    expect(crc).toMatch(/^[0-9A-F]{4}$/);
    expect(crc).toBe(computeCrc16Ccitt(withoutCrc));
  });

  it('gera payload EMV fixo de R$ 10,00 a partir de PIX_CONFIG com campo 540510.00 e CRC16-CCITT válido', () => {
    const payload = buildPixPayload({
      key: PIX_CONFIG.key,
      merchantName: PIX_CONFIG.merchantName,
      merchantCity: PIX_CONFIG.merchantCity,
      description: PIX_CONFIG.description,
      amount: PIX_CONFIG.fixedAmount,
    });

    expect(PIX_CONFIG.fixedAmount).toBe(10);
    expect(payload).toContain('viih.torugo@gmail.com');
    expect(payload).toContain('5303986540510.00');
    const withoutCrc = payload.slice(0, -4);
    expect(payload.slice(-4)).toBe(computeCrc16Ccitt(withoutCrc));
  });

  it('gera matriz e SVG vetorial válidos para o QR Code Pix de R$ 10,00 com quiet zone e 3 finder patterns', () => {
    const payload = buildPixPayload({
      key: PIX_CONFIG.key,
      merchantName: PIX_CONFIG.merchantName,
      merchantCity: PIX_CONFIG.merchantCity,
      description: PIX_CONFIG.description,
      amount: 10,
    });

    const qr = buildPixQrSvg(payload);

    expect(qr.size).toBeGreaterThanOrEqual(21);
    expect(qr.modules).toHaveLength(qr.size);
    expect(qr.modules[0]).toHaveLength(qr.size);
    expect(qr.viewBox).toBe(`0 0 ${qr.size + 8} ${qr.size + 8}`);
    expect(qr.path.startsWith('M')).toBe(true);
    expect(qr.path.endsWith('z')).toBe(true);

    // Garante os 3 padrões localizadores (7x7) exigidos pela ISO/IEC 18004
    assertFinderPattern(qr.modules, 0, 0);
    assertFinderPattern(qr.modules, 0, qr.size - 7);
    assertFinderPattern(qr.modules, qr.size - 7, 0);
  });
});
