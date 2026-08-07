import React from 'react';
import { Image } from 'react-native';
import { footerPawIcon } from '@/src/assets/headerIcons';

/** Outline paw — PNG from mockup (Expo Go safe). */
export default function ThinPawIcon({ size = 36 }) {
  return (
    <Image
      source={footerPawIcon}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessibilityIgnoresInvertColors
    />
  );
}
