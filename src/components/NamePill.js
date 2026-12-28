import React from 'react';
import { View } from 'react-native';
import { StyleSheet, Text } from '@/src/i18n/ui';
import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';

export default function NamePill({ name, style, textStyle, fitWidth = false }) {
  if (!name) return null;
  return (
    <View style={[styles.pill, fitWidth && styles.pillFit, style]}>
      <Text style={[styles.text, textStyle]} numberOfLines={1}>
        {name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'center',
    backgroundColor: colors.namePill,
    borderRadius: radii.pill,
    paddingHorizontal: 28,
    paddingVertical: 9,
    maxWidth: '78%',
    zIndex: 5,
  },
  pillFit: {
    paddingHorizontal: 14,
    maxWidth: '92%',
  },
  text: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 20,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
});
