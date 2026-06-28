function isValidDate(date) {
  return date instanceof Date && !Number.isNaN(date.getTime());
}

/**
 * Parse common date formats: YYYY-MM-DD, DD/MM/YYYY, DD.MM.YYYY, DD-MM-YYYY
 */
export function parseDateInput(input) {
  const trimmed = String(input || '').trim();
  if (!trimmed) return null;

  const iso = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) {
    const date = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
    return isValidDate(date) ? date : null;
  }

  const dmy = trimmed.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  if (dmy) {
    const date = new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]));
    return isValidDate(date) ? date : null;
  }

  const parsed = new Date(trimmed);
  return isValidDate(parsed) ? parsed : null;
}

export function formatDisplayDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (!isValidDate(date) || date.getTime() === 0) return '—';
  return date.toLocaleDateString('he-IL');
}
