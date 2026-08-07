import React from 'react';
import { Image } from 'react-native';
import { headerSearchIcon } from '@/src/assets/headerIcons';

/** Magnifying glass — PNG from mockup (Expo Go safe). */
export default function SearchDoubleLineIcon({ size = 32 }) {
  return (
    <Image
      source={headerSearchIcon}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessibilityIgnoresInvertColors
    />
  );
}
