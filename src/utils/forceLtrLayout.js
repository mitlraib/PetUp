import { I18nManager, Platform } from 'react-native';

/**
 * PetUp handles Hebrew/English in-app (textAlign, row-reverse).
 * Disable system-driven RTL so layout matches on every device regardless
 * of the phone's system language.
 */
if (Platform.OS !== 'web') {
  I18nManager.allowRTL(false);
  I18nManager.forceRTL(false);
}
