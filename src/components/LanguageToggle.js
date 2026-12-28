import React from 'react';
import { Pressable, Text } from 'react-native';
import colors from '@/src/utils/colors';
import { useLanguage } from '@/src/i18n';

export default function LanguageToggle({ style }) {
  const { language, setLanguage } = useLanguage();
  const next = language === 'he' ? 'en' : 'he';

  return (
    <Pressable
      onPress={() => setLanguage(next)}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel={next === 'en' ? 'Switch to English' : 'מעבר לעברית'}
      style={[
        { borderWidth: 1, borderColor: colors.darkPurple, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 4 },
        style,
      ]}
    >
      <Text style={{ color: colors.darkPurple, fontSize: 15, fontWeight: '600' }}>
        {next === 'en' ? 'English' : 'עברית'}
      </Text>
    </Pressable>
  );
}
