import { isHebrew } from '@/src/i18n';

/**
 * הודעת שגיאה מקריאות axios לשרת (פורמט { error } וכו').
 * @param {unknown} error
 * @param {boolean} hebrew
 */
export function isEmailAlreadyExistsError(error) {
  const data = error?.response?.data
  const err = data?.error
  if (err === 'email_already_exists') return true
  const msg = String(err || error?.message || '')
  return (/duplicate key/i.test(msg) || /E11000/.test(msg)) && /email/i.test(msg)
}

export function getRegistrationAlert(error, hebrew = isHebrew()) {
  if (isEmailAlreadyExistsError(error)) {
    return {
      title: hebrew ? 'מייל כבר קיים במערכת' : 'Email already registered',
      message: hebrew
        ? 'אפשר להתחבר עם המייל הזה, או להירשם עם מייל אחר.'
        : 'Sign in with this email, or register with a different one.',
    }
  }
  return {
    title: hebrew ? 'הרשמה נכשלה' : 'Registration failed',
    message: getApiErrorMessage(error, hebrew),
  }
}

export function getPasswordResetErrorMessage(error, hebrew = isHebrew()) {
  const code = error?.response?.data?.error
  const friendlyEmailFailure = hebrew
    ? 'אופס, משהו פה לא עובד כרגע. נסו שוב בעוד כמה דקות, או פנו אלינו דרך "צור קשר" באפליקציה.'
    : 'Oops, something isn\'t working right now. Try again in a few minutes, or contact us via "Contact us" in the app.'

  const map = {
    invalid_email: hebrew ? 'נא להזין אימייל תקין.' : 'Please enter a valid email.',
    reset_code_rate_limited: hebrew
      ? 'כבר נשלח קוד לפני פחות מדקה. נסו שוב בעוד רגע.'
      : 'A code was already sent less than a minute ago. Try again shortly.',
    email_not_configured: friendlyEmailFailure,
    email_send_failed: friendlyEmailFailure,
    invalid_reset_code: hebrew ? 'קוד האימות שגוי.' : 'The verification code is incorrect.',
    invalid_password: hebrew
      ? 'הסיסמה חייבת להיות בין 7 ל-30 תווים.'
      : 'Password must be between 7 and 30 characters.',
    reset_code_expired: hebrew
      ? 'פג תוקף הקוד. בקשו קוד חדש.'
      : 'The code has expired. Request a new one.',
  }
  if (code && map[code]) return map[code]
  const status = error?.response?.status
  if (status === 503) return friendlyEmailFailure
  if (status === 404) {
    return hebrew
      ? 'אופס, משהו פה לא עובד כרגע. נסו שוב מאוחר יותר.'
      : 'Oops, something isn\'t working right now. Please try again later.'
  }
  const msg = error?.message
  if (error?.code === 'ECONNABORTED' || /timeout/i.test(String(msg || '')) || msg === 'Network Error' || error?.code === 'ERR_NETWORK') {
    return friendlyEmailFailure
  }
  return getApiErrorMessage(error, hebrew)
}

export function getPasswordResetAlert(error, hebrew = isHebrew()) {
  const code = error?.response?.data?.error
  const status = error?.response?.status
  const isEmailFailure =
    code === 'email_not_configured' ||
    code === 'email_send_failed' ||
    status === 503 ||
    error?.code === 'ECONNABORTED' ||
    /timeout/i.test(String(error?.message || '')) ||
    error?.message === 'Network Error' ||
    error?.code === 'ERR_NETWORK'

  if (isEmailFailure) {
    return {
      title: hebrew ? 'אופס…' : 'Oops…',
      message: getPasswordResetErrorMessage(error, hebrew),
    }
  }

  return {
    title: hebrew ? 'לא הצלחנו' : 'Something went wrong',
    message: getPasswordResetErrorMessage(error, hebrew),
  }
}

export function getApiErrorMessage(error, hebrew = isHebrew()) {
  const data = error?.response?.data
  if (data != null && data.error != null && data.error !== '') {
    const code = String(data.error)
    const loginMap = {
      email_already_exists: hebrew
        ? 'מייל כבר קיים במערכת. אפשר להתחבר או להשתמש במייל אחר.'
        : 'This email is already registered. Sign in or use a different email.',
      'User not found': hebrew
        ? 'המייל לא נמצא במערכת. בדקו שהקלדתם נכון, או הירשמו אם עדיין אין חשבון.'
        : 'This email was not found. Check the spelling, or register if you do not have an account yet.',
      user_not_found: hebrew
        ? 'המייל לא נמצא במערכת. בדקו שהקלדתם נכון, או הירשמו אם עדיין אין חשבון.'
        : 'This email was not found. Check the spelling, or register if you do not have an account yet.',
      'Email or password incorrect': hebrew
        ? 'הסיסמה שגויה, נסו שוב.'
        : 'Incorrect password. Please try again.',
      email_or_password_incorrect: hebrew
        ? 'הסיסמה שגויה, נסו שוב.'
        : 'Incorrect password. Please try again.',
    }
    if (loginMap[code]) return loginMap[code]
    if (/user not found/i.test(code)) {
      return hebrew
        ? 'המייל לא נמצא במערכת. בדקו שהקלדתם נכון, או הירשמו אם עדיין אין חשבון.'
        : 'This email was not found. Check the spelling, or register if you do not have an account yet.'
    }
    return code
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
