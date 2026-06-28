/**
 * הודעת שגיאה מקריאות axios לשרת (פורמט { error } וכו').
 * @param {unknown} error
 * @param {boolean} hebrew
 */
export function getApiErrorMessage(error, hebrew) {
  const data = error?.response?.data
  if (data != null && data.error != null && data.error !== '') {
    return String(data.error)
  }
  if (typeof data === 'string' && data.length > 0) {
    return data
  }
  const status = error?.response?.status
  if (status === 400 || status === 401) {
    return hebrew
      ? 'הפרטים לא תקינים. בדקו אימייל וסיסמה או נסו שוב.'
      : 'Invalid details. Check email and password and try again.'
  }
  if (status === 404) {
    return hebrew
      ? 'השרת לא מכיר את הפעולה (404). הפעילי מחדש את השרת: מהשורש של הפרויקט הריצי npm run server.'
      : 'API route not found (404). Restart the backend with npm run server.'
  }
  const msg = error?.message
  if (error?.code === 'ECONNABORTED' || /timeout/i.test(String(msg || ''))) {
    return hebrew
      ? 'השרת לא הגיב בזמן (ניסיון חיבור פג). וודאו שהשרת רץ ושהטלפון באותה רשת Wi‑Fi, או עדכנו את כתובת השרת ב־constants/Network.'
      : 'The server did not respond in time. Check that the backend is running, same Wi‑Fi, or update ServerIP in constants/Network.'
  }
  if (msg === 'Network Error' || error?.code === 'ERR_NETWORK') {
    return hebrew
      ? 'אין חיבור לשרת. וודאו שהשרת רץ והמכשיר באותה רשת.'
      : 'Cannot reach the server. Make sure the backend is running.'
  }
  if (msg) {
    return String(msg)
  }
  return hebrew ? 'אירעה שגיאה לא צפויה.' : 'An unexpected error occurred.'
}
