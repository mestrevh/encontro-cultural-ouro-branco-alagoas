import { describe, expect, it } from 'vitest';
import { buildPixPayload, computeCrc16Ccitt } from '@/lib/pix';

describe('SPEC 28 — T1: buildPixPayload (Pix Copia e Cola EMV BR Code)', () => {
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

  it('inclui campo 54 formatado com duas casas decimais quando amount > 0', () => {
    const payload = buildPixPayload({
      key: 'viih.torugo@gmail.com',
      merchantName: 'ENCONTRO CULTURAL OB',
      merchantCity: 'OURO BRANCO',
      amount: 20,
    });

    expect(payload).toContain('5303986540520.00');
    const withoutCrc = payload.slice(0, -4);
    expect(payload.slice(-4)).toBe(computeCrc16Ccitt(withoutCrc));
  });
});
