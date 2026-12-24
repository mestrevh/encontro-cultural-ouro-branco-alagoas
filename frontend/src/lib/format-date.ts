const PT_BR_DATE_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/**
 * Formata uma data ISO (YYYY-MM-DD ou ISO completo) em português do Brasil
 * preservando o dia civil em UTC para evitar deslocamentos por fuso horário.
 */
export function formatEventDatePtBr(isoDate: string): string {
  const datePart = isoDate.split('T')[0] ?? isoDate;
  const parsed = new Date(`${datePart}T12:00:00Z`);

  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }

  return PT_BR_DATE_FORMATTER.format(parsed);
}
