export interface PixPayloadInput {
  readonly key: string;
  readonly merchantName: string;
  readonly merchantCity: string;
  readonly amount?: number;
  readonly txid?: string;
  readonly description?: string;
}

function formatTlv(id: string, value: string): string {
  const length = String(value.length).padStart(2, '0');
  return `${id}${length}${value}`;
}

function sanitizeAscii(text: string, maxLength: number): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Calcula CRC16-CCITT (polinômio 0x1021, valor inicial 0xFFFF) exigido pelo BR Code Pix.
 */
export function computeCrc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i += 1) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Gera payload estático Pix Copia e Cola (padrão EMV BR Code do Banco Central).
 */
export function buildPixPayload(input: PixPayloadInput): string {
  const key = input.key.trim();
  const merchantName = sanitizeAscii(input.merchantName, 25) || 'ENCONTRO CULTURAL';
  const merchantCity = sanitizeAscii(input.merchantCity, 15) || 'OURO BRANCO';
  const txid = sanitizeAscii(input.txid ?? '***', 25) || '***';
  const description = input.description
    ? sanitizeAscii(input.description, 40)
    : '';

  const merchantAccountInfo = [
    formatTlv('00', 'BR.GOV.BCB.PIX'),
    formatTlv('01', key),
    description ? formatTlv('02', description) : '',
  ].join('');

  const amountField =
    typeof input.amount === 'number' && Number.isFinite(input.amount) && input.amount > 0
      ? formatTlv('54', input.amount.toFixed(2))
      : '';

  const additionalDataField = formatTlv('05', txid);

  const body = [
    formatTlv('00', '01'),
    formatTlv('26', merchantAccountInfo),
    formatTlv('52', '0000'),
    formatTlv('53', '986'),
    amountField,
    formatTlv('58', 'BR'),
    formatTlv('59', merchantName),
    formatTlv('60', merchantCity),
    formatTlv('62', additionalDataField),
    '6304',
  ].join('');

  return `${body}${computeCrc16Ccitt(body)}`;
}
