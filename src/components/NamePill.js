import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';

export default function NamePill({ name, style, textStyle }) {
  if (!name) return null;
  return (
    <View style={[styles.pill, style]}>
      <Text style={[styles.text, textStyle]} numberOfLines={1}>
        {name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'center',
    backgroundColor: colors.darkPurple,
    borderRadius: radii.pill,
    paddingHorizontal: 28,
    paddingVertical: 9,
    maxWidth: '78%',
    zIndex: 5,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  text: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 20,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
});
