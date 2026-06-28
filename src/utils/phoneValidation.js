const MIN_PHONE_DIGITS = 9;
const MAX_PHONE_DIGITS = 13;

export function normalizePhoneDigits(phone) {
  return String(phone || '').replace(/\D/g, '');
}

export function isValidPhoneNumber(phone) {
  const digits = normalizePhoneDigits(phone);
  return digits.length >= MIN_PHONE_DIGITS && digits.length <= MAX_PHONE_DIGITS;
}

export function getPhoneValidationError(phone) {
  const trimmed = String(phone || '').trim();
  if (!trimmed) return 'נא למלא מספר טלפון.';

  const digits = normalizePhoneDigits(trimmed);
  if (digits.length < MIN_PHONE_DIGITS) {
    return `מספר הטלפון קצר מדי (נדרשות לפחות ${MIN_PHONE_DIGITS} ספרות).`;
  }
  if (digits.length > MAX_PHONE_DIGITS) {
    return `מספר הטלפון ארוך מדי (מקסימום ${MAX_PHONE_DIGITS} ספרות).`;
  }
  return null;
}
