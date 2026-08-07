import React from 'react';
import { Image } from 'react-native';
import { headerFilterIcon } from '@/src/assets/headerIcons';

/** Filter funnel — PNG from mockup (Expo Go safe). */
export default function FilterFunnelIcon({ size = 32 }) {
  return (
    <Image
      source={headerFilterIcon}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessibilityIgnoresInvertColors
    />
  );
}
