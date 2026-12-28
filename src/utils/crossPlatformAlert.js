import { Alert as NativeAlert, Platform } from 'react-native';
import { t } from '@/src/i18n';

/**
 * react-native-web's Alert.alert() is a no-op stub (does nothing visible in the
 * browser), so every Alert.alert(...) call in this app was silently swallowed on
 * web — errors, confirmations, everything. This wraps native Alert but falls back
 * to window.alert/confirm on web, keeping the same call signature everywhere else.
 */
function alert(rawTitle, rawMessage, rawButtons) {
  const title = t(rawTitle);
  const message = t(rawMessage);
  const buttons = rawButtons?.map((button) => ({ ...button, text: t(button.text) }));

  if (Platform.OS !== 'web') {
    NativeAlert.alert(title, message, buttons);
    return;
  }

  const text = [title, message].filter(Boolean).join('\n\n');

  if (!buttons || buttons.length <= 1) {
    window.alert(text);
    buttons?.[0]?.onPress?.();
    return;
  }

  const cancelButton = buttons.find((b) => b.style === 'cancel');
  const actionButtons = buttons.filter((b) => b !== cancelButton);
  const confirmed = window.confirm(text);
  if (confirmed) {
    (actionButtons[actionButtons.length - 1] ?? buttons[buttons.length - 1])?.onPress?.();
  } else {
    cancelButton?.onPress?.();
  }
}

export const Alert = { alert };
export default Alert;
