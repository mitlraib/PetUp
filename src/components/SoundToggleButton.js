import React from 'react';
import { Pressable, Platform } from 'react-native';
import { StyleSheet } from '@/src/i18n/ui';
import Icon from 'react-native-vector-icons/Entypo';

import colors from '@/src/utils/colors';
import { useBackgroundMusic } from '@/src/context/BackgroundMusicContext';
import { t } from '@/src/i18n';

export default function SoundToggleButton({ style }) {
  const { muted, toggleMute } = useBackgroundMusic();

  if (Platform.OS === 'web') return null;

  return (
    <Pressable
      onPress={toggleMute}
      style={[styles.btn, style]}
      accessibilityRole="button"
      accessibilityLabel={t(muted ? 'הפעלת מוזיקה' : 'השתקת מוזיקה')}
      hitSlop={10}
    >
      <Icon
        name={muted ? 'sound-mute' : 'sound'}
        size={26}
        color={colors.darkPurple}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
